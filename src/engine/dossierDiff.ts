import { createTwoFilesPatch } from 'diff';
import { composeResubmittalDossier } from './resubmittalComposer';
import type { PermitProject } from './types';

/**
 * Generates a unified line-by-line revision diff between two permit snapshots
 * (e.g. Blocked Cycle 1 vs Ready Cycle 2) using jsdiff (kpdecker/jsdiff, BSD-3-Clause).
 */
export function buildDossierRevisionDiff(
  before: PermitProject,
  after: PermitProject,
): {
  patch: string;
  addedLines: number;
  removedLines: number;
} {
  const beforeMd = composeResubmittalDossier(before).responseLetterMd;
  const afterMd = composeResubmittalDossier(after).responseLetterMd;

  const patch = createTwoFilesPatch(
    `Permit-${before.permitNumber}-Cycle${before.reviewCycle}-Before.md`,
    `Permit-${after.permitNumber}-Cycle${after.reviewCycle}-After.md`,
    beforeMd,
    afterMd,
    'Previous Review Snapshot',
    'Updated Submission Snapshot',
  );

  let addedLines = 0;
  let removedLines = 0;
  for (const line of patch.split('\n')) {
    if (line.startsWith('+') && !line.startsWith('+++')) {
      addedLines += 1;
    } else if (line.startsWith('-') && !line.startsWith('---')) {
      removedLines += 1;
    }
  }

  return { patch, addedLines, removedLines };
}
