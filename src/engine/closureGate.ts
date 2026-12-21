import { evaluateFireSeparation } from './fireSeparation';
import { evaluateGradingDrainage } from './gradingDrainage';
import { evaluatePlumbingHydraulics } from './plumbingHydraulic';
import { verifyAuditChain } from './security';
import { evaluateStatePreemption } from './statePreemption';
import type {
  PermitProject,
  PermitReadinessReport,
  SheetEntry,
} from './types';

/**
 * Normalizes messy sheet references (e.g. "Sheet A-1", "a01", "t 1") into a
 * canonical comparison key while preserving decimal sub-sheets (e.g. "A1.1", "AIA.1").
 */
export function normalizeSheetId(raw: string): string {
  const stripped = raw
    .trim()
    .replace(/^(?:sheets?|sh\.?|pages?|pg\.?)\s+/i, '')
    .replace(/[\s_-]+/g, '')
    .toUpperCase();
  return stripped.replace(/^([A-Z]+)0+(\d+(?:\.\d+)?)$/, '$1$2');
}

/**
 * Verifies every referenced sheet ID exists in the active project's Sheet Manifest
 * (prevents hallucinated or stale callout references before resubmittal).
 */
export function validateCitedSheets(
  citedSheets: string[],
  manifest: SheetEntry[],
): { valid: boolean; invalidSheets: string[]; normalizedSheets: string[] } {
  const canonicalByKey = new Map<string, string>();
  for (const s of manifest) {
    canonicalByKey.set(normalizeSheetId(s.sheetId), s.sheetId);
  }
  const invalidSheets: string[] = [];
  const normalizedSheets: string[] = [];
  for (const sheet of citedSheets) {
    const trimmed = sheet.trim();
    if (!trimmed) {
      continue;
    }
    if (trimmed.toLowerCase() === 'all sheets') {
      normalizedSheets.push('All Sheets');
      continue;
    }
    const matched = canonicalByKey.get(normalizeSheetId(trimmed));
    if (!matched) {
      invalidSheets.push(trimmed);
    } else if (!normalizedSheets.includes(matched)) {
      normalizedSheets.push(matched);
    }
  }
  return {
    valid: invalidSheets.length === 0,
    invalidSheets,
    normalizedSheets,
  };
}

/**
 * Runs every deterministic engineering & regulatory gate against the PermitProject
 * to produce a reproducible 0–100 readiness score and strict Jira transition verdict.
 */
export function evaluatePermitReadiness(
  project: PermitProject,
): PermitReadinessReport {
  const plumbing = evaluatePlumbingHydraulics(project.plumbing);
  const grading = evaluateGradingDrainage(project.grading);
  const fire = evaluateFireSeparation(project.fire);
  const preemption = evaluateStatePreemption(project.zoning);
  const auditCheck = verifyAuditChain(project.auditChain);

  const blockers: string[] = [];
  const warnings: string[] = [];

  for (const finding of [
    ...plumbing.findings,
    ...grading.findings,
    ...fire.findings,
    ...preemption.findings,
  ]) {
    if (finding.severity === 'BLOCKER') {
      blockers.push(`[${finding.citation}] ${finding.message}`);
    } else if (finding.severity === 'WARN') {
      warnings.push(`[${finding.citation}] ${finding.message}`);
    }
  }

  // Structural & Licensed Professional Stamp Gates (B&P Code 5536.1 / 5802 / 6735 & ASCE 7-16 §30.11)
  if (!project.structural.municipalCodeListedOnCover) {
    blockers.push(
      `[Item 9 / Sheet CS] Cover Sheet governing codes list must include ${project.city} Municipal Code.`,
    );
  }
  if (!project.structural.sheetIndexSynchronized) {
    blockers.push(
      '[Item 3d / Sheet CS] Cover Sheet Index does not match active plan sheets.',
    );
  }
  if (!project.structural.patioBraceAndLagDetailsShown) {
    blockers.push(
      '[Item 5 / Sheets S1, S3] Covered patio brace angles, lag screw schedule, and 4x4 post footings missing from framing/details.',
    );
  }
  if (!project.structural.asce716WindCalcsProvided) {
    blockers.push(
      '[ASCE 7-16 §30.11 / Calc Sheet 3] Open-canopy C&C wind uplift calculations required for covered landing patio.',
    );
  }
  if (
    !project.structural.architecturalStampedAndDated ||
    !project.structural.structuralStampedAndDated
  ) {
    blockers.push(
      '[B&P Code 5536.1, 5802, 6735] Both Architectural Designer and Structural PE stamps with signing dates are required.',
    );
  }
  if (!project.structural.wetSignatureApplied) {
    blockers.push(
      '[B&P Code 5536.1 / Item 3b] Original ink / noted digital wet signature verification pending on final plan sheets.',
    );
  }

  // Sheet cross-reference validation across all correction items
  const allCited = project.corrections.flatMap((c) => c.affectedSheets);
  const sheetCheck = validateCitedSheets(allCited, project.sheets);
  if (!sheetCheck.valid) {
    blockers.push(
      `[Page Check] Unknown plan page number(s): ${sheetCheck.invalidSheets.join(', ')}`,
    );
  }

  // Open/unverified correction items gate
  const unresolvedItems = project.corrections.filter(
    (c) => c.status !== 'VERIFIED' && c.status !== 'CLOSED',
  );
  if (unresolvedItems.length > 0) {
    blockers.push(
      `[City Checklist] ${unresolvedItems.length} city review item(s) still open: ${unresolvedItems
        .map((c) => `#${c.itemNumber}`)
        .join(', ')}.`,
    );
  }

  if (!auditCheck.valid) {
    blockers.push(
      `[Change History] Unexpected edit detected at entry #${auditCheck.brokenAtSeq}.`,
    );
  }

  // Deterministic weighted score out of 100 (capped cleanly at [0, 100])
  const blockerPenalty = blockers.length * 10;
  const warningPenalty = warnings.length * 2;
  const readinessScore = Math.max(
    0,
    Math.min(100, 100 - blockerPenalty - warningPenalty),
  );

  return {
    projectId: project.projectId,
    permitNumber: project.permitNumber,
    readinessScore,
    canResubmit: blockers.length === 0,
    blockerCount: blockers.length,
    warningCount: warnings.length,
    unresolvedCorrections: unresolvedItems.length,
    invalidSheetReferences: sheetCheck.invalidSheets,
    blockers,
    warnings,
    plumbing,
    grading,
    fire,
    preemption,
    auditChainValid: auditCheck.valid,
  };
}
