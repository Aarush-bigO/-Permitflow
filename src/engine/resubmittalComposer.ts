import { evaluatePermitReadiness } from './closureGate';
import type { PermitProject } from './types';

export interface ResubmittalDossier {
  responseLetterMd: string;
  professionalScopeMd: string;
  correctionsReportMd: string;
  adfCommentText: string;
  readinessScore: number;
  canResubmit: boolean;
}

/**
 * Composes deterministic, citation-backed resubmittal documentation for Confluence
 * and Jira from verified engineering checks and sheet manifest entries.
 */
export function composeResubmittalDossier(
  project: PermitProject,
): ResubmittalDossier {
  const readiness = evaluatePermitReadiness(project);
  const statusBanner = readiness.canResubmit
    ? 'READY FOR CITY SUBMISSION (ALL CHECKS PASSED)'
    : `DRAFT / BLOCKED (${readiness.blockerCount} ITEM(S) REMAINING)`;

  const responseLines: string[] = [
    `# Response to City Review Notes (${statusBanner})`,
    `## Review Round ${project.reviewCycle}: ${project.address}, ${project.city}`,
    `### Permit No. ${project.permitNumber} | ${project.aduSummary}`,
    '',
    `**City Reviewer:** ${project.planChecker}`,
    `**Contractor:** ${project.contractor}`,
    `**Design Team:** ${project.architect} | ${project.structuralEngineer}`,
    `**Readiness Score:** ${readiness.readinessScore}/100 | **Change History:** ${readiness.auditChainValid ? `Verified (${project.auditChain.length} entries)` : 'FAILED'}`,
    '',
    '---',
    '',
    '### Verified Plumbing, Slope & Fire Checks',
    `- **Plumbing Capacity (CPC Table 702.1):** ${readiness.plumbing.existingDfu} existing + ${readiness.plumbing.aduDfu} ADU = **${readiness.plumbing.totalDfu} DFU** on ${project.plumbing.existingDrainSizeInches}" lateral (max ${readiness.plumbing.drainCapacityDfu} DFU, ${readiness.plumbing.utilizationPct}% used). Meter: ${project.plumbing.waterMeterInches}" (~${readiness.plumbing.meterCapacityGpm} GPM).`,
    `- **Grading & Drainage (CRC R401.3):** Floor height ${project.grading.finishedFloorElevationFt}'. ` +
      readiness.grading.cornerResults
        .map((c) => `${c.corner}=${c.slopePct}% (${c.surface}, req >=${c.requiredMinSlopePct}%)`)
        .join('; ') +
      `. Overall runoff: ${project.grading.overallDrainageDirection}.`,
    `- **Fire Separation (CRC R302.1 / Gov. Code § 66314(d)(12)):** Zone ${readiness.fire.zone}, Projection ${project.fire.projectionDistanceToLineFt} ft: ${project.fire.projectionUnderside1HrRated ? project.fire.undersideAssemblySpec : '1-hr fire ceiling pending'}.`,
    '',
    '---',
    '',
    '### Item-by-Item City Responses',
  ];

  for (const item of project.corrections) {
    const sheets =
      item.affectedSheets.length > 0 ? item.affectedSheets.join(', ') : 'General';
    responseLines.push(
      `#### Item ${item.itemNumber}: ${item.title} [${item.status}]`,
      `- **Sheets:** ${sheets} | **Rules:** ${item.citedCodes.join(', ') || 'General'} | **Owner:** ${item.assignedRole}`,
      `- **Response:** ${item.resolutionNotes}`,
      '',
    );
  }

  const professionalItems = project.corrections.filter(
    (c) => c.category === 'NEEDS_PROFESSIONAL',
  );
  const scopeLines: string[] = [
    `# Scope of Work: ${project.permitNumber}`,
    `Project: ${project.address}, ${project.city}`,
    '',
    '| Item | Assigned Team Member | Sheets | Status | Summary of Work |',
    '| :--- | :--- | :--- | :--- | :--- |',
  ];
  for (const item of professionalItems) {
    scopeLines.push(
      `| #${item.itemNumber} | ${item.assignedRole} | ${item.affectedSheets.join(', ')} | ${item.status} | ${item.resolutionNotes.replace(/\|/g, '/')} |`,
    );
  }

  const reportLines: string[] = [
    `# PermitFlow Compliance Report: ${project.permitNumber}`,
    `**Status:** ${statusBanner} (${readiness.readinessScore}/100)`,
    '',
    '## Items Still Blocking Approval',
    ...(readiness.blockers.length > 0
      ? readiness.blockers.map((b) => `- BLOCKED: ${b}`)
      : ['- None. All math, sheet, stamp, and checklist items passed.']),
    '',
    '## California ADU State Notes',
    ...(readiness.warnings.length > 0
      ? readiness.warnings.map((w) => `- NOTE: ${w}`)
      : ['- None.']),
  ];

  const adfCommentText = [
    `PermitFlow Check (${project.permitNumber}): ${statusBanner}, Score ${readiness.readinessScore}/100.`,
    `DFU=${readiness.plumbing.totalDfu}/${readiness.plumbing.drainCapacityDfu} (${readiness.plumbing.utilizationPct}%), Min Corner Step=${readiness.grading.minStepDownInches}", Fire Zone=${readiness.fire.zone}, Blockers=${readiness.blockerCount}.`,
  ].join(' ');

  return {
    responseLetterMd: responseLines.join('\n'),
    professionalScopeMd: scopeLines.join('\n'),
    correctionsReportMd: reportLines.join('\n'),
    adfCommentText,
    readinessScore: readiness.readinessScore,
    canResubmit: readiness.canResubmit,
  };
}
