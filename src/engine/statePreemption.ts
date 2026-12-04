import type {
  CheckFinding,
  PreemptionEvaluation,
  ZoningPreemptionInput,
} from './types';

/**
 * Evaluates California state ADU law (Government Code §§ 66310–66342) and
 * local Placentia (Ordinance O-2025-05 / Title 20) compliance & preemption rules.
 */
export function evaluateStatePreemption(
  input: ZoningPreemptionInput,
): PreemptionEvaluation {
  const findings: CheckFinding[] = [];
  const impactFeeExempt = input.proposedSqFt <= 750;
  const under66323Floor = input.proposedSqFt <= 800;

  let maxAllowedHeightFt = 16;
  if (input.constructionType === 'attached') {
    maxAllowedHeightFt = 25;
  } else if (input.nearHighQualityTransit) {
    maxAllowedHeightFt = 20; // 18 ft + 2 ft roof pitch alignment per § 66321(b)(4)
  } else if (input.multistoryPrimaryDwelling) {
    maxAllowedHeightFt = 18;
  }

  // City of Placentia allows 20 ft detached base height under O-2025-05 (more permissive than 16 ft state floor)
  if (
    input.jurisdiction.toLowerCase().includes('placentia') &&
    input.constructionType === 'new_detached' &&
    maxAllowedHeightFt < 20
  ) {
    maxAllowedHeightFt = 20;
  }

  const completenessClockDaysRemaining = Math.max(
    0,
    15 - input.businessDaysElapsedSinceSubmit,
  );
  const approvalClockDaysRemaining = Math.max(0, 60 - input.daysIn60DayClock);

  findings.push({
    code: impactFeeExempt ? 'GOV_66311_5_FEE_EXEMPT' : 'GOV_66324_PROPORTIONAL_FEES',
    severity: 'PASS',
    citation: 'Gov. Code §§ 66311.5 / 66324(c)',
    message: impactFeeExempt
      ? `ADU is ${input.proposedSqFt} sq ft (<= 750 sq ft): 100% exempt from municipal impact fees.`
      : `ADU is ${input.proposedSqFt} sq ft (> 750 sq ft): impact fees must be scaled proportionally by sq ft to primary dwelling.`,
  });

  if (input.proposedHeightFt > maxAllowedHeightFt) {
    findings.push({
      code: 'HEIGHT_EXCEEDS_MAX',
      severity: 'BLOCKER',
      citation: 'Gov. Code § 66321(b)(4)',
      message: `Proposed height (${input.proposedHeightFt} ft) exceeds ${maxAllowedHeightFt} ft statutory maximum.`,
    });
  } else {
    findings.push({
      code: 'HEIGHT_COMPLIANT',
      severity: 'PASS',
      citation: 'Gov. Code § 66321(b)(4) / O-2025-05',
      message: `Proposed height (${input.proposedHeightFt} ft) is within ${maxAllowedHeightFt} ft limit.`,
    });
  }

  // State floor requires allowing side/rear setbacks down to 4 ft
  if (input.sideSetbackFt >= 4 && input.rearSetbackFt >= 4) {
    findings.push({
      code: 'SETBACK_FLOOR_SATISFIED',
      severity: 'PASS',
      citation: 'Gov. Code § 66314(d)(7)',
      message: `Proposed side (${input.sideSetbackFt} ft) and rear (${input.rearSetbackFt} ft) setbacks meet >= 4 ft statutory floor.`,
    });
  } else {
    findings.push({
      code: 'SETBACK_UNDER_4FT',
      severity: 'WARN',
      citation: 'Gov. Code § 66314(d)(7)',
      message: `Side (${input.sideSetbackFt} ft) or rear (${input.rearSetbackFt} ft) setback is < 4 ft; confirm underlying zone or fire rating (< 3 ft prohibits openings).`,
    });
  }

  // Local preemption watchpoints (e.g. Placentia O-2025-05 vs Gov. Code § 66323)
  if (input.requiresOwnerOccupancy && input.constructionType !== 'jadu') {
    findings.push({
      code: 'STATE_PREEMPTION_OWNER_OCCUPANCY',
      severity: 'BLOCKER',
      citation: 'Gov. Code § 66315',
      message:
        'Owner-occupancy mandate is preempted by state law for non-JADU ADUs (cannot be enforced by city).',
    });
  }

  if (
    under66323Floor &&
    (input.buildingSeparationFt < 10 || input.entranceVisibleFromStreetFlagged)
  ) {
    findings.push({
      code: 'GOV_66323_LOCAL_STANDARD_PREEMPTION_FLAG',
      severity: 'WARN',
      citation: 'Gov. Code § 66323(a)(2) / HCD TA Letter',
      message: `Unit is ${input.proposedSqFt} sq ft (<= 800 sq ft under § 66323): local separation (<10 ft) or entrance-visibility rules cannot block ministerial approval (state preemption controls under Placentia Ord. O-2025-05).`,
    });
  }

  if (input.submittalYear >= 2026) {
    findings.push({
      code: 'CA_2025_CODE_CYCLE_NOTICE',
      severity: 'WARN',
      citation: 'Placentia Title 20 / 2025 CBC',
      message:
        'Applications newly submitted on/after Jan 1, 2026 require 2025 California Building Standards Code compliance (unless grandfathered from 2025 permit intake like J25-434).',
    });
  }

  return {
    impactFeeExempt,
    under66323Floor,
    maxAllowedHeightFt,
    completenessClockDaysRemaining,
    approvalClockDaysRemaining,
    findings,
  };
}
