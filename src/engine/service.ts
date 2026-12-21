import { buildComplianceAttestation, type InTotoComplianceAttestation } from './attestation';
import { evaluatePermitReadiness, validateCitedSheets } from './closureGate';
import { evaluateDeclarativePolicy, type DeclarativeRuleOutcome } from './declarativeRules';
import { buildDossierRevisionDiff } from './dossierDiff';
import { composeResubmittalDossier, type ResubmittalDossier } from './resubmittalComposer';
import {
  appendAuditEvent,
  inspectUntrustedText,
  verifyAuditChain,
} from './security';
import { createPlacentiaProject } from './seedPlacentia';
import type {
  CorrectionStatus,
  PermitProject,
  PermitReadinessReport,
} from './types';

export interface PermitStorePort {
  getProject(projectId: string): Promise<PermitProject | null>;
  saveProject(project: PermitProject): Promise<void>;
  listProjects(): Promise<PermitProject[]>;
}

export class InMemoryPermitStore implements PermitStorePort {
  private readonly records = new Map<string, PermitProject>();

  async getProject(projectId: string): Promise<PermitProject | null> {
    const found = this.records.get(projectId);
    return found ? structuredClone(found) : null;
  }

  async saveProject(project: PermitProject): Promise<void> {
    this.records.set(project.projectId, structuredClone(project));
  }

  async listProjects(): Promise<PermitProject[]> {
    return Array.from(this.records.values(), (p) => structuredClone(p));
  }
}

export class PermitDomainError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'PermitDomainError';
    this.code = code;
  }
}

export class PermitService {
  constructor(private readonly store: PermitStorePort) {}

  async seedSample(
    mode: 'blocked' | 'reconciled' = 'blocked',
    actor = 'PermitFlow Seeder',
    jiraIssueKey?: string,
  ): Promise<{ project: PermitProject; readiness: PermitReadinessReport }> {
    const project = createPlacentiaProject(mode, jiraIssueKey);
    if (actor !== 'PermitFlow Seeder') {
      project.auditChain = appendAuditEvent(project.auditChain, {
        actor,
        action: 'PROJECT_ACTIVATED',
        detail: `Opened ${project.permitNumber} (${mode}) for ${jiraIssueKey ?? 'Workspace View'}.`,
      });
    }
    await this.store.saveProject(project);
    return {
      project,
      readiness: evaluatePermitReadiness(project),
    };
  }

  async getOrSeedDefault(
    projectId = 'placentia-j25-434',
    jiraIssueKey?: string,
  ): Promise<{ project: PermitProject; readiness: PermitReadinessReport }> {
    let existing = await this.store.getProject(projectId);
    if (!existing) {
      return this.seedSample('blocked', 'Auto Seeder', jiraIssueKey);
    }
    if (jiraIssueKey && existing.jiraIssueKey !== jiraIssueKey) {
      existing = { ...existing, jiraIssueKey };
      await this.store.saveProject(existing);
    }
    return {
      project: existing,
      readiness: evaluatePermitReadiness(existing),
    };
  }

  /**
   * Resolves or updates a specific plan-check correction item while strictly
   * enforcing prompt-injection filtering and valid plan-sheet citations.
   */
  async updateCorrectionItem(params: {
    projectId: string;
    itemNumber: string;
    status: CorrectionStatus;
    resolutionNotes: string;
    citedSheets: string[];
    actor: string;
  }): Promise<{ project: PermitProject; readiness: PermitReadinessReport }> {
    const project = await this.store.getProject(params.projectId);
    if (!project) {
      throw new PermitDomainError(
        'PROJECT_NOT_FOUND',
        `Permit project ${params.projectId} not found.`,
      );
    }

    const secCheck = inspectUntrustedText(params.resolutionNotes);
    if (!secCheck.safe) {
      project.auditChain = appendAuditEvent(project.auditChain, {
        actor: params.actor,
        action: 'SECURITY_GUARD_REFUSED',
        detail: `Refused unsafe text on Item #${params.itemNumber}: matched ${secCheck.matchedRuleIds.join(', ')}`,
      });
      await this.store.saveProject(project);
      throw new PermitDomainError(
        'SECURITY_GUARD_REFUSED',
        `Rejected untrusted text matching rule(s): ${secCheck.matchedRuleIds.join(', ')}`,
      );
    }

    const sheetCheck = validateCitedSheets(params.citedSheets, project.sheets);
    if (!sheetCheck.valid) {
      throw new PermitDomainError(
        'INVALID_SHEET_CITATION',
        `Unknown sheet ID(s): ${sheetCheck.invalidSheets.join(', ')}. Allowed sheets: ${project.sheets.map((s) => s.sheetId).join(', ')}.`,
      );
    }

    const idx = project.corrections.findIndex(
      (c) => c.itemNumber.toLowerCase() === params.itemNumber.trim().toLowerCase(),
    );
    if (idx === -1) {
      throw new PermitDomainError(
        'ITEM_NOT_FOUND',
        `Correction item #${params.itemNumber} does not exist on ${project.permitNumber}.`,
      );
    }

    const updatedCorrections = [...project.corrections];
    updatedCorrections[idx] = {
      ...updatedCorrections[idx],
      status: params.status,
      resolutionNotes: secCheck.sanitizedText,
      affectedSheets:
        sheetCheck.normalizedSheets.length > 0
          ? sheetCheck.normalizedSheets
          : updatedCorrections[idx].affectedSheets,
      verifiedBy:
        params.status === 'VERIFIED' || params.status === 'CLOSED'
          ? params.actor
          : updatedCorrections[idx].verifiedBy,
      verifiedAt:
        params.status === 'VERIFIED' || params.status === 'CLOSED'
          ? new Date().toISOString()
          : updatedCorrections[idx].verifiedAt,
    };

    const nextProject: PermitProject = {
      ...project,
      corrections: updatedCorrections,
      updatedAt: new Date().toISOString(),
      auditChain: appendAuditEvent(project.auditChain, {
        actor: params.actor,
        action: 'CORRECTION_UPDATED',
        detail: `Item #${updatedCorrections[idx].itemNumber} set to ${params.status} (${params.citedSheets.join(', ')})`,
      }),
    };

    await this.store.saveProject(nextProject);
    return {
      project: nextProject,
      readiness: evaluatePermitReadiness(nextProject),
    };
  }

  /**
   * Applies Cameron's verified Placentia engineering measurements and PE sign-offs
   * cleanly atop an existing seeded project without losing existing Jira issue links.
   */
  async applyVerifiedFieldPackage(
    projectId: string,
    actor: string,
  ): Promise<{ project: PermitProject; readiness: PermitReadinessReport }> {
    const existing = await this.store.getProject(projectId);
    const jiraIssueKey = existing?.jiraIssueKey;
    const prevChain = existing?.auditChain ?? [];
    const existingSubtaskByItem = new Map(
      (existing?.corrections ?? [])
        .filter((c) => Boolean(c.jiraSubtaskKey))
        .map((c) => [c.itemNumber, c.jiraSubtaskKey!]),
    );
    const reconciled = createPlacentiaProject('reconciled', jiraIssueKey);
    reconciled.corrections = reconciled.corrections.map((c) =>
      existingSubtaskByItem.has(c.itemNumber)
        ? { ...c, jiraSubtaskKey: existingSubtaskByItem.get(c.itemNumber) }
        : c,
    );
    reconciled.auditChain = appendAuditEvent(prevChain, {
      actor,
      action: 'FIELD_PACKAGE_APPLIED',
      detail:
        'Applied verified 4" ABS (34 DFU), CRC R401.3 corner elevations, 5/8" Type X CRC R302.1 detail, ASCE 7-16 bracing, and B&P stamps.',
    });
    await this.store.saveProject(reconciled);
    return {
      project: reconciled,
      readiness: evaluatePermitReadiness(reconciled),
    };
  }

  async saveJiraSubtaskMapping(
    projectId: string,
    mappings: Array<{ itemNumber: string; subtaskKey: string }>,
    actor: string,
  ): Promise<PermitProject> {
    const project = await this.store.getProject(projectId);
    if (!project) {
      throw new PermitDomainError('PROJECT_NOT_FOUND', `Missing project ${projectId}`);
    }
    const mapByItem = new Map(mappings.map((m) => [m.itemNumber, m.subtaskKey]));
    const updatedCorrections = project.corrections.map((c) =>
      mapByItem.has(c.itemNumber)
        ? { ...c, jiraSubtaskKey: mapByItem.get(c.itemNumber) }
        : c,
    );
    const nextProject: PermitProject = {
      ...project,
      corrections: updatedCorrections,
      updatedAt: new Date().toISOString(),
      auditChain: appendAuditEvent(project.auditChain, {
        actor,
        action: 'JIRA_SUBTASKS_LINKED',
        detail: `Linked ${mappings.length} Jira task(s): ${mappings.map((m) => `#${m.itemNumber} to ${m.subtaskKey}`).join(', ')}`,
      }),
    };
    await this.store.saveProject(nextProject);
    return nextProject;
  }

  async updateEngineeringSpecs(
    projectId: string,
    patch: Partial<
      Pick<PermitProject, 'plumbing' | 'grading' | 'fire' | 'zoning' | 'structural'>
    >,
    actor: string,
  ): Promise<{ project: PermitProject; readiness: PermitReadinessReport }> {
    const existing = await this.store.getProject(projectId);
    if (!existing) {
      throw new PermitDomainError('PROJECT_NOT_FOUND', `Missing project ${projectId}`);
    }
    const nextProject: PermitProject = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
      auditChain: appendAuditEvent(existing.auditChain, {
        actor,
        action: 'ENGINEERING_SPEC_UPDATED',
        detail: `Updated engineering specs (${Object.keys(patch).join(', ')})`,
      }),
    };
    await this.store.saveProject(nextProject);
    return {
      project: nextProject,
      readiness: evaluatePermitReadiness(nextProject),
    };
  }

  async simulateTamperCheck(
    projectId: string,
  ): Promise<{ intact: boolean; brokenAtSeq?: number }> {
    const existing = await this.store.getProject(projectId);
    if (!existing || existing.auditChain.length === 0) {
      throw new PermitDomainError('PROJECT_NOT_FOUND', 'No audit events to verify.');
    }
    const tampered = existing.auditChain.map((ev, i) =>
      i === 0 ? { ...ev, detail: `${ev.detail} [TAMPERED]` } : ev,
    );
    const result = verifyAuditChain(tampered);
    return { intact: result.valid, brokenAtSeq: result.brokenAtSeq };
  }

  async buildResubmittalDossier(
    projectId: string,
  ): Promise<ResubmittalDossier> {
    const project = await this.store.getProject(projectId);
    if (!project) {
      throw new PermitDomainError('PROJECT_NOT_FOUND', `Missing project ${projectId}`);
    }
    return composeResubmittalDossier(project);
  }

  async buildComplianceExtras(projectId: string): Promise<{
    revisionDiff: { patch: string; addedLines: number; removedLines: number };
    attestation: InTotoComplianceAttestation;
    policy: {
      outcomes: DeclarativeRuleOutcome[];
      blockers: DeclarativeRuleOutcome[];
      gateUnlocked: boolean;
    };
  }> {
    const project = await this.store.getProject(projectId);
    if (!project) {
      throw new PermitDomainError('PROJECT_NOT_FOUND', `Missing project ${projectId}`);
    }
    const baseline = createPlacentiaProject('blocked', project.jiraIssueKey);
    const policy = await evaluateDeclarativePolicy(project);
    return {
      revisionDiff: buildDossierRevisionDiff(baseline, project),
      attestation: buildComplianceAttestation(project),
      policy,
    };
  }
}
