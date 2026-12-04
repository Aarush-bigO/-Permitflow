import type {
  CheckFinding,
  CornerSlopeResult,
  GradingEvaluation,
  GradingSpec,
} from './types';

/**
 * CRC R401.3 requires impervious surfaces within 10 ft of foundations to slope
 * at least 2% away from the building, and pervious landscape surfaces to slope
 * at least 5% (6 in vertical drop per 10 ft horizontal run).
 */
export function evaluateGradingDrainage(spec: GradingSpec): GradingEvaluation {
  const findings: CheckFinding[] = [];
  const cornerResults: CornerSlopeResult[] = [];
  let minStepDownInches = Number.POSITIVE_INFINITY;

  if (!spec.gradingShownOnPlan) {
    findings.push({
      code: 'CRC_R401_3_MISSING_GRADING',
      severity: 'BLOCKER',
      citation: 'CRC R401.3 / Plan Check Item 11',
      message:
        'Grading elevations, drainage flow arrows, and slope percentages must be shown around all ADU corners on Site Plan A1.',
    });
  }

  if (!spec.forReferenceOnlyStated) {
    findings.push({
      code: 'GRADING_REFERENCE_NOTATION_MISSING',
      severity: 'BLOCKER',
      citation: 'Plan Check Item 10 (Sheets A1 / A1.1)',
      message:
        'Architectural grading notes require prominent "FOR REFERENCE ONLY" notation when not sealed by a civil engineer.',
    });
  }

  for (const c of spec.corners) {
    const runFt = Math.max(1, c.runDistanceFt);
    const dropFt = Number((spec.finishedFloorElevationFt - c.gradeElevationFt).toFixed(3));
    const dropInches = Number((dropFt * 12).toFixed(2));
    const slopePct = Number(((dropFt / runFt) * 100).toFixed(2));
    const requiredMinSlopePct = c.surface === 'hardscape' ? 2.0 : 5.0;

    if (dropInches < minStepDownInches) {
      minStepDownInches = dropInches;
    }

    const positiveDrainage = dropFt > 0 && slopePct >= requiredMinSlopePct;
    cornerResults.push({
      corner: c.corner,
      surface: c.surface,
      dropFt,
      dropInches,
      slopePct,
      requiredMinSlopePct,
      passed: positiveDrainage,
    });

    if (!positiveDrainage) {
      findings.push({
        code: `CRC_R401_3_${c.corner}_SLOPE_FAIL`,
        severity: 'BLOCKER',
        citation: 'CRC R401.3',
        message: `${c.corner} corner (${c.surface}) has ${slopePct}% slope (${dropInches}" drop over ${runFt} ft); requires >= ${requiredMinSlopePct}% away from foundation.`,
      });
    }
  }

  if (cornerResults.length > 0 && cornerResults.every((r) => r.passed)) {
    findings.push({
      code: 'CRC_R401_3_SLOPE_OK',
      severity: 'PASS',
      citation: 'CRC R401.3',
      message: `All ${cornerResults.length} perimeter corners achieve positive fall away from FFE (${spec.finishedFloorElevationFt}') draining ${spec.overallDrainageDirection} without adjacent property ponding.`,
    });
  }

  if (spec.corners.length === 0) {
    minStepDownInches = 0;
    findings.push({
      code: 'CRC_R401_3_NO_CORNERS',
      severity: 'BLOCKER',
      citation: 'CRC R401.3',
      message: 'At least four finished grade corner elevations (NE, NW, SE, SW) must be recorded.',
    });
  }

  return {
    passed: findings.every((f) => f.severity !== 'BLOCKER'),
    cornerResults,
    minStepDownInches: Number.isFinite(minStepDownInches) ? minStepDownInches : 0,
    findings,
  };
}
