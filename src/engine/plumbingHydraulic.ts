import type {
  CheckFinding,
  FixtureType,
  PipeSizeInches,
  PlumbingEvaluation,
  PlumbingSpec,
  WaterMeterInches,
} from './types';

/**
 * California Plumbing Code (CPC) Table 702.1 Drainage Fixture Unit (DFU) values
 * per residential fixture type.
 */
export const CPC_DFU_WEIGHTS: Record<FixtureType, number> = {
  water_closet: 4,
  shower: 2,
  lavatory: 1,
  kitchen_sink: 2,
  clothes_washer: 3,
  bathtub: 2,
  dishwasher: 2,
  bar_sink: 1,
  floor_drain: 2,
};

/**
 * CPC horizontal building drain maximum DFU limits (standard 1/4 in/ft = 2% slope).
 */
export const DRAIN_PIPE_CAPACITY_DFU: Record<PipeSizeInches, number> = {
  3: 42,
  4: 216,
  6: 620,
};

/**
 * Typical continuous peak flow ratings (GPM) by water service meter size.
 */
export const WATER_METER_CAPACITY_GPM: Record<WaterMeterInches, number> = {
  '5/8': 20,
  '3/4': 30,
  '1': 50,
  '1.5': 100,
};

export function computeFixtureDfu(
  fixtures: Partial<Record<FixtureType, number>>,
): number {
  let total = 0;
  for (const [key, rawCount] of Object.entries(fixtures)) {
    const count = Math.max(0, Math.floor(Number(rawCount) || 0));
    const weight = CPC_DFU_WEIGHTS[key as FixtureType] ?? 0;
    total += count * weight;
  }
  return total;
}

/**
 * Deterministically evaluates sanitary drain DFU capacity, water meter flow margin,
 * slope compliance, and Gov. Code § 66324 utility connection rules.
 */
export function evaluatePlumbingHydraulics(spec: PlumbingSpec): PlumbingEvaluation {
  const existingDfu = Math.max(0, spec.existingDfuLoad);
  const aduDfu = computeFixtureDfu(spec.aduFixtures);
  const totalDfu = existingDfu + aduDfu;
  const drainCapacityDfu = DRAIN_PIPE_CAPACITY_DFU[spec.existingDrainSizeInches];
  const utilizationPct =
    drainCapacityDfu > 0
      ? Number(((totalDfu / drainCapacityDfu) * 100).toFixed(2))
      : 100;
  const meterCapacityGpm = WATER_METER_CAPACITY_GPM[spec.waterMeterInches];

  const findings: CheckFinding[] = [];

  if (!spec.utilityRoutingShownOnPlan) {
    findings.push({
      code: 'PLUMB_ROUTING_MISSING',
      severity: 'BLOCKER',
      citation: 'Plan Check Item 4 (Sheet A1)',
      message:
        'Utility routing paths (water, sewer, gas, electrical) and pipe sizes must be drawn on Site Plan A1.',
    });
  }

  if (!spec.pointOfConnectionShown) {
    findings.push({
      code: 'PLUMB_POC_MISSING',
      severity: 'BLOCKER',
      citation: 'Plan Check Item 4 (2nd Review)',
      message:
        'Point of connection (wye fitting / water tee isolation valve) must be dimensioned on Sheet A1.',
    });
  }

  if (totalDfu > drainCapacityDfu) {
    findings.push({
      code: 'CPC_702_1_OVER_CAPACITY',
      severity: 'BLOCKER',
      citation: 'CPC Table 702.1',
      message: `Combined ${totalDfu} DFU (${existingDfu} existing + ${aduDfu} ADU) exceeds ${spec.existingDrainSizeInches}" lateral capacity of ${drainCapacityDfu} DFU. Lateral upgrade required.`,
    });
  } else {
    findings.push({
      code: 'CPC_702_1_CAPACITY_OK',
      severity: 'PASS',
      citation: 'CPC Table 702.1',
      message: `Combined ${totalDfu} DFU (${utilizationPct}% of ${drainCapacityDfu} DFU max on ${spec.existingDrainSizeInches}" drain) is within allowable capacity.`,
    });
  }

  if (spec.existingDrainSlopePct < 2) {
    findings.push({
      code: 'CPC_718_SLOPE_LOW',
      severity: 'BLOCKER',
      citation: 'CPC § 718.1',
      message: `Proposed sewer lateral slope (${spec.existingDrainSlopePct}%) is below standard 2.0% minimum (1/4 in/ft).`,
    });
  }

  // Approximate combined peak residential demand: assume ~14 GPM base SFR + ADU simultaneous fixtures
  const combinedEstimatedPeakGpm = 14 + Math.max(0, spec.aduEstimatedPeakGpm);
  if (spec.waterMeterInches === '5/8' || combinedEstimatedPeakGpm > meterCapacityGpm) {
    findings.push({
      code: 'CPC_610_WATER_METER_WARN',
      severity: combinedEstimatedPeakGpm > meterCapacityGpm ? 'BLOCKER' : 'WARN',
      citation: 'CPC § 610 / Item 4',
      message: `Meter (${spec.waterMeterInches}", ~${meterCapacityGpm} GPM) vs estimated combined peak (${combinedEstimatedPeakGpm} GPM): verify fixture demand calculation or upgrade to 3/4"–1" meter.`,
    });
  } else {
    findings.push({
      code: 'CPC_610_WATER_METER_OK',
      severity: 'PASS',
      citation: 'CPC § 610',
      message: `Existing ${spec.waterMeterInches}" meter (~${meterCapacityGpm} GPM rated) covers combined estimated peak (${combinedEstimatedPeakGpm} GPM).`,
    });
  }

  const separateConnectionRule = spec.isConversionFromExistingSpace
    ? 'Converted ADU (Gov. Code § 66324(d)): jurisdiction cannot require a new or separate utility connection unless part of new SFD construction.'
    : 'New detached ADU (Gov. Code § 66324(e)): separate/modified connection may be required, but capacity/connection fees must remain proportionate to square footage or fixture units.';

  return {
    passed: findings.every((f) => f.severity !== 'BLOCKER'),
    existingDfu,
    aduDfu,
    totalDfu,
    drainCapacityDfu,
    utilizationPct,
    meterCapacityGpm,
    separateConnectionRule,
    findings,
  };
}
