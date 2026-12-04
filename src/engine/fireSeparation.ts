import type {
  CheckFinding,
  FireSeparationEvaluation,
  FireSeparationSpec,
} from './types';

/**
 * Evaluates California Residential Code (CRC) R302.1 exterior wall & projection
 * fire separation requirements alongside Gov. Code § 66314(d)(12) sprinkler limits.
 */
export function evaluateFireSeparation(
  spec: FireSeparationSpec,
): FireSeparationEvaluation {
  const effectiveDistanceFt = spec.hasPatioOrEaveProjection
    ? Math.min(spec.wallDistanceToPropertyLineFt, spec.projectionDistanceToLineFt)
    : spec.wallDistanceToPropertyLineFt;

  const zone: FireSeparationEvaluation['zone'] =
    effectiveDistanceFt < 3
      ? 'LT_3FT'
      : effectiveDistanceFt < 5
        ? '3FT_TO_5FT'
        : 'GTE_5FT';

  const requires1HrWall = zone !== 'GTE_5FT';
  const requires1HrProjectionUnderside = spec.hasPatioOrEaveProjection && zone !== 'GTE_5FT';
  const maxOpeningPctAllowed = zone === 'LT_3FT' ? 0 : zone === '3FT_TO_5FT' ? 25 : 100;
  const sprinklersExemptPer66314 = !spec.primaryHasFireSprinklers;

  const findings: CheckFinding[] = [];

  if (requires1HrWall && !spec.exteriorWall1HrRated) {
    findings.push({
      code: 'CRC_R302_1_WALL_RATING_MISSING',
      severity: 'BLOCKER',
      citation: 'CRC R302.1 Table R302.1(1)',
      message: `Exterior wall at ${spec.wallDistanceToPropertyLineFt} ft (< 5 ft fire separation zone) requires 1-hour fire-resistance rating.`,
    });
  }

  if (requires1HrProjectionUnderside && !spec.projectionUnderside1HrRated) {
    findings.push({
      code: 'CRC_R302_1_PATIO_SOFFIT_UNRATED',
      severity: 'BLOCKER',
      citation: 'CRC R302.1 / Detail 2/A3 (Item 14)',
      message: `Covered patio/projection at ${spec.projectionDistanceToLineFt} ft from imaginary property line requires 1-hour fire protection on underside (e.g., 5/8" Type X gypsum board at 12" O.C.). Note: Gov. Code § 66314(d)(12) does NOT exempt CRC R302.1 fire-rated assemblies.`,
    });
  } else if (requires1HrProjectionUnderside && spec.projectionUnderside1HrRated) {
    findings.push({
      code: 'CRC_R302_1_PATIO_SOFFIT_OK',
      severity: 'PASS',
      citation: 'CRC R302.1 Table R302.1(1)',
      message: `1-hour underside protection verified (${spec.undersideAssemblySpec}) on Detail 2/A3 for < 5 ft projection.`,
    });
  }

  if (zone === 'LT_3FT' && spec.openingPct > 0) {
    findings.push({
      code: 'CRC_R302_1_OPENINGS_PROHIBITED',
      severity: 'BLOCKER',
      citation: 'CRC R302.1 Table R302.1(1)',
      message: `Openings (${spec.openingPct}%) are not permitted at < 3 ft fire separation distance.`,
    });
  } else if (zone === '3FT_TO_5FT' && (spec.openingPct > 25 || (spec.openingPct > 0 && !spec.openingsFireRated))) {
    findings.push({
      code: 'CRC_R302_1_OPENINGS_EXCEEDED',
      severity: 'BLOCKER',
      citation: 'CRC R302.1 Table R302.1(1)',
      message: `Openings within 3–5 ft must be <= 25% of wall area and fire-rated assemblies.`,
    });
  }

  findings.push({
    code: 'GOV_CODE_66314_D_12_SPRINKLERS',
    severity: 'PASS',
    citation: 'Gov. Code § 66314(d)(12)',
    message: sprinklersExemptPer66314
      ? 'Primary dwelling lacks fire sprinklers -> ADU fire sprinklers NOT required per state law, but CRC R302.1 passive fire-rating still applies.'
      : 'Primary dwelling has fire sprinklers -> ADU fire sprinkler alignment applies.',
  });

  return {
    passed: findings.every((f) => f.severity !== 'BLOCKER'),
    zone,
    requires1HrWall,
    requires1HrProjectionUnderside,
    maxOpeningPctAllowed,
    sprinklersExemptPer66314,
    findings,
  };
}
