import Resolver from '@forge/resolver';
import { evaluatePermitReadiness } from '../engine/closureGate';
import { evaluateFireSeparation } from '../engine/fireSeparation';
import { evaluateGradingDrainage } from '../engine/gradingDrainage';
import { evaluatePlumbingHydraulics } from '../engine/plumbingHydraulic';
import { appendAuditEvent } from '../engine/security';
import { formatZodError, UpdateCorrectionInputSchema } from '../engine/schemas';
import { PermitDomainError, PermitService } from '../engine/service';
import type {
  CorrectionStatus,
  FireSeparationSpec,
  GradingSpec,
  PlumbingSpec,
  StructuralStampsSpec,
  ZoningPreemptionInput,
} from '../engine/types';
import {
  createOrFindPermitParentIssue,
  postJiraAuditComment,
  publishDossierToConfluence,
  spawnDisciplineTasks,
} from './jiraService';
import {
  broadcastPermitEvent,
  issueRealtimeSubscriptionToken,
} from './realtime';
import { ensurePermitSchema, SqlPermitStore } from './sqlStore';
import { fetchTeamworkGraphSnapshot } from './teamworkGraph';

const resolver = new Resolver();

function makeService() {
  return new PermitService(new SqlPermitStore());
}

function getContextIssueKey(context: Record<string, any>): string | undefined {
  const key = context?.extension?.issue?.key;
  return typeof key === 'string' && key.trim() ? key.trim().toUpperCase() : undefined;
}

resolver.define('getBootstrap', async ({ payload, context }) => {
  const ctx = context as Record<string, any>;
  const issueKey = getContextIssueKey(ctx);
  const projectId =
    typeof payload?.projectId === 'string' && payload.projectId.trim()
      ? payload.projectId.trim()
      : 'placentia-j25-434';

  const service = makeService();
  const { project, readiness } = await service.getOrSeedDefault(projectId, issueKey);
  const [realtime, teamworkGraph] = await Promise.all([
    issueRealtimeSubscriptionToken(project.projectId),
    fetchTeamworkGraphSnapshot({
      issueKey: issueKey ?? project.jiraIssueKey,
      projectId: ctx?.extension?.project?.id,
      cloudId: ctx?.cloudId,
      permitNumber: project.permitNumber,
    }),
  ]);

  return {
    project,
    readiness,
    realtime,
    teamworkGraph,
    issueKey: issueKey ?? project.jiraIssueKey ?? null,
    appId: ctx?.app?.id ?? null,
  };
});

resolver.define('seedSampleScenario', async ({ payload, context }) => {
  const mode = payload?.mode === 'reconciled' ? 'reconciled' : 'blocked';
  const projectId =
    typeof payload?.projectId === 'string' && payload.projectId.trim()
      ? payload.projectId.trim()
      : 'placentia-j25-434';
  const store = new SqlPermitStore();
  const existing = await store.getProject(projectId);
  const issueKey = getContextIssueKey(context as Record<string, any>) ?? existing?.jiraIssueKey;
  const actor = (context as Record<string, any>)?.accountId ?? 'Forge Panel User';
  const { project, readiness } = await new PermitService(store).seedSample(mode, actor, issueKey);

  await broadcastPermitEvent({
    projectId: project.projectId,
    eventType: 'PROJECT_SEEDED',
    summary: `Reset sample permit ${project.permitNumber} (${mode})`,
    readinessScore: readiness.readinessScore,
    canResubmit: readiness.canResubmit,
  });

  return { project, readiness };
});

resolver.define('applyVerifiedFieldPackage', async ({ payload, context }) => {
  const projectId = String(payload?.projectId ?? 'placentia-j25-434');
  const actor = (context as Record<string, any>)?.accountId ?? 'Cameron (GC)';
  const { project, readiness } = await makeService().applyVerifiedFieldPackage(
    projectId,
    actor,
  );

  await broadcastPermitEvent({
    projectId: project.projectId,
    eventType: 'FIELD_PACKAGE_APPLIED',
    summary: `Applied Placentia J25-434 field fixes (${readiness.readinessScore}/100)`,
    readinessScore: readiness.readinessScore,
    canResubmit: readiness.canResubmit,
  });

  return { project, readiness };
});

resolver.define('updateCorrectionItem', async ({ payload, context }) => {
  const parsed = UpdateCorrectionInputSchema.safeParse({
    projectId: payload?.projectId ?? 'placentia-j25-434',
    itemNumber: payload?.itemNumber,
    status: payload?.status ?? 'VERIFIED',
    resolutionNotes: payload?.resolutionNotes ?? '',
    citedSheets: Array.isArray(payload?.citedSheets) ? payload.citedSheets.map(String) : [],
  });
  if (!parsed.success) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: `Invalid input: ${formatZodError(parsed.error)}`,
    };
  }
  const { projectId, itemNumber, status, resolutionNotes, citedSheets } = parsed.data;
  const actor = (context as Record<string, any>)?.accountId ?? 'Panel User';
  try {
    const { project, readiness } = await makeService().updateCorrectionItem({
      projectId,
      itemNumber,
      status: status as CorrectionStatus,
      resolutionNotes,
      citedSheets,
      actor,
    });

    await broadcastPermitEvent({
      projectId: project.projectId,
      eventType: 'CORRECTION_UPDATED',
      summary: `Item #${payload?.itemNumber} updated to ${payload?.status}`,
      readinessScore: readiness.readinessScore,
      canResubmit: readiness.canResubmit,
    });

    return { ok: true, project, readiness };
  } catch (err) {
    if (err instanceof PermitDomainError && err.code === 'SECURITY_GUARD_REFUSED') {
      await broadcastPermitEvent({
        projectId,
        eventType: 'SECURITY_ALERT',
        summary: err.message,
      });
    }
    return {
      ok: false,
      code: err instanceof PermitDomainError ? err.code : 'ERROR',
      error: err instanceof Error ? err.message : String(err),
    };
  }
});

resolver.define('updateEngineeringSpecs', async ({ payload, context }) => {
  const projectId = String(payload?.projectId ?? 'placentia-j25-434');
  const actor = (context as Record<string, any>)?.accountId ?? 'Panel User';
  const patch: Partial<{
    plumbing: PlumbingSpec;
    grading: GradingSpec;
    fire: FireSeparationSpec;
    zoning: ZoningPreemptionInput;
    structural: StructuralStampsSpec;
  }> = {};
  if (payload?.plumbing) patch.plumbing = payload.plumbing as PlumbingSpec;
  if (payload?.grading) patch.grading = payload.grading as GradingSpec;
  if (payload?.fire) patch.fire = payload.fire as FireSeparationSpec;
  if (payload?.zoning) patch.zoning = payload.zoning as ZoningPreemptionInput;
  if (payload?.structural) patch.structural = payload.structural as StructuralStampsSpec;

  const { project, readiness } = await makeService().updateEngineeringSpecs(
    projectId,
    patch,
    actor,
  );

  await broadcastPermitEvent({
    projectId: project.projectId,
    eventType: 'ENGINEERING_SPEC_UPDATED',
    summary: `Updated ${Object.keys(patch).join(', ')} (Score ${readiness.readinessScore}/100)`,
    readinessScore: readiness.readinessScore,
    canResubmit: readiness.canResubmit,
  });

  return { project, readiness };
});

resolver.define('runInteractiveCalculators', async ({ payload }) => {
  return {
    plumbing: payload?.plumbing
      ? evaluatePlumbingHydraulics(payload.plumbing as PlumbingSpec)
      : null,
    grading: payload?.grading
      ? evaluateGradingDrainage(payload.grading as GradingSpec)
      : null,
    fire: payload?.fire
      ? evaluateFireSeparation(payload.fire as FireSeparationSpec)
      : null,
  };
});

resolver.define('bindOrCreatePermitIssue', async ({ payload, context }) => {
  const projectId = String(payload?.projectId ?? 'placentia-j25-434');
  const store = new SqlPermitStore();
  const service = makeService();
  const { project } = await service.getOrSeedDefault(projectId);
  const res = await createOrFindPermitParentIssue(project);
  if (!res.ok || !res.issueKey) {
    return { ok: false, note: res.note, project };
  }

  const actor = (context as Record<string, any>)?.accountId ?? 'Global Desk';
  const updated = {
    ...project,
    jiraIssueKey: res.issueKey,
    updatedAt: new Date().toISOString(),
    auditChain: appendAuditEvent(project.auditChain, {
      actor,
      action: 'JIRA_ISSUE_BOUND',
      detail: `Bound permit ${project.permitNumber} to Jira parent issue ${res.issueKey}.`,
    }),
  };
  await store.saveProject(updated);

  const readiness = evaluatePermitReadiness(updated);
  await broadcastPermitEvent({
    projectId: updated.projectId,
    eventType: 'ENGINEERING_SPEC_UPDATED',
    summary: `Bound parent Jira issue ${res.issueKey}`,
    readinessScore: readiness.readinessScore,
    canResubmit: readiness.canResubmit,
  });

  return { ok: true, issueKey: res.issueKey, note: res.note, project: updated, readiness };
});

resolver.define('spawnJiraSubtasks', async ({ payload, context }) => {
  const projectId = String(payload?.projectId ?? 'placentia-j25-434');
  const store = new SqlPermitStore();
  const service = makeService();
  const ctxKey = getContextIssueKey(context as Record<string, any>);
  const { project } = await service.getOrSeedDefault(projectId, ctxKey);

  let parentIssueKey =
    (typeof payload?.issueKey === 'string' && payload.issueKey.trim().toUpperCase()) ||
    ctxKey ||
    project.jiraIssueKey;

  // Seamless Global Page UX: auto-create parent permit issue if none bound yet
  let refreshed = project;
  if (!parentIssueKey) {
    const parentRes = await createOrFindPermitParentIssue(project);
    if (!parentRes.ok || !parentRes.issueKey) {
      return { created: [], note: parentRes.note };
    }
    parentIssueKey = parentRes.issueKey;
    refreshed = { ...project, jiraIssueKey: parentIssueKey };
    await store.saveProject(refreshed);
  } else if (refreshed.jiraIssueKey !== parentIssueKey) {
    refreshed = { ...refreshed, jiraIssueKey: parentIssueKey };
  }

  const res = await spawnDisciplineTasks(parentIssueKey, refreshed.corrections);
  if (res.created.length === 0) {
    return { ...res, issueKey: parentIssueKey, project: refreshed };
  }

  const [updatedProject] = await Promise.all([
    service.saveJiraSubtaskMapping(
      refreshed.projectId,
      res.created,
      (context as Record<string, any>)?.accountId ?? 'Jira Panel',
    ),
    postJiraAuditComment(
      parentIssueKey,
      `PermitFlow created ${res.created.length} Jira task(s): ${res.created.map((c) => `#${c.itemNumber}: ${c.subtaskKey}`).join(', ')}`,
    ),
  ]);
  return { ...res, issueKey: parentIssueKey, project: updatedProject };
});

resolver.define('publishConfluenceDossier', async ({ payload, context }) => {
  const projectId = String(payload?.projectId ?? 'placentia-j25-434');
  const issueKey = getContextIssueKey(context as Record<string, any>);
  const service = makeService();
  const { project } = await service.getOrSeedDefault(projectId, issueKey);
  const [dossier, extras] = await Promise.all([
    service.buildResubmittalDossier(project.projectId),
    service.buildComplianceExtras(project.projectId),
  ]);
  const result = await publishDossierToConfluence(project, dossier);

  if (result.published) {
    await broadcastPermitEvent({
      projectId: project.projectId,
      eventType: 'CONFLUENCE_PUBLISHED',
      summary: result.note,
      readinessScore: dossier.readinessScore,
      canResubmit: dossier.canResubmit,
    });
  }
  return { ...result, dossier: { ...dossier, ...extras } };
});

resolver.define('simulateTamperCheck', async ({ payload }) => {
  const projectId = String(payload?.projectId ?? 'placentia-j25-434');
  return makeService().simulateTamperCheck(projectId);
});

export const resolverHandler = resolver.getDefinitions();

export async function runMigrationsConsumer(): Promise<void> {
  await ensurePermitSchema();
}
