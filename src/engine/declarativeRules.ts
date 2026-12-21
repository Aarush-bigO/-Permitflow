import { Engine, type RuleProperties } from 'json-rules-engine';
import type { PermitProject } from './types';
import { evaluatePermitReadiness } from './closureGate';

/**
 * Declarative California ADU & Municipal Plan-Check Rules
 * powered by json-rules-engine (CacheControl/json-rules-engine, ISC).
 *
 * Rules are stored as pure, inspectable JSON (zero eval) so cities and
 * engineers can audit every deterministic pass/fail threshold directly.
 */
export const PERMITFLOW_POLICY_RULES: RuleProperties[] = [
  {
    name: 'CA-ADU-IMPACT-FEE-EXEMPTION',
    priority: 100,
    conditions: {
      all: [{ fact: 'proposedSqFt', operator: 'lessThanInclusive', value: 750 }],
    },
    event: {
      type: 'COMPLIANT',
      params: {
        citation: 'Gov. Code § 66311.5',
        message: 'ADU is 750 sq ft or less: exempt from local impact fees.',
      },
    },
  },
  {
    name: 'CA-ADU-SETBACK-STATE-FLOOR',
    priority: 95,
    conditions: {
      all: [
        { fact: 'sideSetbackFt', operator: 'greaterThanInclusive', value: 4 },
        { fact: 'rearSetbackFt', operator: 'greaterThanInclusive', value: 4 },
      ],
    },
    event: {
      type: 'COMPLIANT',
      params: {
        citation: 'Gov. Code § 66314(d)(7)',
        message: 'Side and rear setbacks satisfy the 4 ft California state floor.',
      },
    },
  },
  {
    name: 'CPC-702-DRAIN-OVER-CAPACITY',
    priority: 90,
    conditions: {
      any: [{ fact: 'plumbingUtilizationPct', operator: 'greaterThan', value: 100 }],
    },
    event: {
      type: 'BLOCKER',
      params: {
        citation: 'CPC Table 702.1',
        message: 'Combined drain load exceeds pipe capacity.',
      },
    },
  },
  {
    name: 'CRC-R302-SOFFIT-FIRE-RATING',
    priority: 85,
    conditions: {
      all: [
        { fact: 'hasPatioOrEaveProjection', operator: 'equal', value: true },
        { fact: 'projectionDistanceToLineFt', operator: 'lessThan', value: 5 },
        { fact: 'projectionUnderside1HrRated', operator: 'equal', value: false },
      ],
    },
    event: {
      type: 'BLOCKER',
      params: {
        citation: 'CRC R302.1',
        message: 'Covered patio within 5 ft of property line requires a 1-hour fire-rated underside.',
      },
    },
  },
  {
    name: 'GOV-66323-OWNER-OCCUPANCY-PREEMPTION',
    priority: 80,
    conditions: {
      all: [
        { fact: 'constructionType', operator: 'notEqual', value: 'jadu' },
        { fact: 'requiresOwnerOccupancy', operator: 'equal', value: true },
      ],
    },
    event: {
      type: 'BLOCKER',
      params: {
        citation: 'Gov. Code § 66315',
        message: 'Owner-occupancy requirement is preempted by California state law for non-JADU ADUs.',
      },
    },
  },
  {
    name: 'READY-FOR-CITY-GATE',
    priority: 70,
    conditions: {
      all: [
        { fact: 'blockerCount', operator: 'equal', value: 0 },
        { fact: 'auditChainValid', operator: 'equal', value: true },
      ],
    },
    event: {
      type: 'GATE_UNLOCKED',
      params: {
        citation: 'PermitFlow Closure Gate',
        message: 'All deterministic checks and tamper-evident history passed.',
      },
    },
  },
];

export interface DeclarativeRuleOutcome {
  ruleName: string;
  type: string;
  citation: string;
  message: string;
}

/**
 * Evaluates a PermitProject against the declarative JSON policy ruleset.
 */
export async function evaluateDeclarativePolicy(project: PermitProject): Promise<{
  outcomes: DeclarativeRuleOutcome[];
  blockers: DeclarativeRuleOutcome[];
  gateUnlocked: boolean;
}> {
  const readiness = evaluatePermitReadiness(project);
  const engine = new Engine(PERMITFLOW_POLICY_RULES, { allowUndefinedFacts: true });

  const facts = {
    proposedSqFt: project.zoning.proposedSqFt,
    sideSetbackFt: project.zoning.sideSetbackFt,
    rearSetbackFt: project.zoning.rearSetbackFt,
    constructionType: project.zoning.constructionType,
    requiresOwnerOccupancy: project.zoning.requiresOwnerOccupancy,
    plumbingUtilizationPct: readiness.plumbing.utilizationPct,
    hasPatioOrEaveProjection: project.fire.hasPatioOrEaveProjection,
    projectionDistanceToLineFt: project.fire.projectionDistanceToLineFt,
    projectionUnderside1HrRated: project.fire.projectionUnderside1HrRated,
    blockerCount: readiness.blockerCount,
    auditChainValid: readiness.auditChainValid,
  };

  const { results } = await engine.run(facts);
  const outcomes: DeclarativeRuleOutcome[] = results
    .filter((r) => r.event && typeof r.event.type === 'string')
    .map((r) => ({
      ruleName: r.name ?? 'unnamed-rule',
      type: r.event!.type,
      citation: String(r.event!.params?.citation ?? 'Policy Rule'),
      message: String(r.event!.params?.message ?? ''),
    }));

  const blockers = outcomes.filter((o) => o.type === 'BLOCKER');
  const gateUnlocked = outcomes.some((o) => o.type === 'GATE_UNLOCKED');
  return { outcomes, blockers, gateUnlocked };
}
