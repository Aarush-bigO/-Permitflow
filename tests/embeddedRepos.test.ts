import { describe, expect, it } from 'vitest';
import { buildComplianceAttestation } from '../src/engine/attestation';
import { evaluateDeclarativePolicy } from '../src/engine/declarativeRules';
import { buildDossierRevisionDiff } from '../src/engine/dossierDiff';
import {
  formatZodError,
  PlumbingSpecSchema,
  UpdateCorrectionInputSchema,
} from '../src/engine/schemas';
import { createPlacentiaProject } from '../src/engine/seedPlacentia';

describe('Embedded Open-Source Integrations (Zod, json-rules-engine, jsdiff, in-toto)', () => {
  it('validates untrusted resolver inputs with Zod schemas', () => {
    const valid = UpdateCorrectionInputSchema.safeParse({
      itemNumber: '4',
      status: 'VERIFIED',
      resolutionNotes: '4-inch ABS lateral confirmed on Sheet A1.',
      citedSheets: ['A1', 'A2'],
    });
    expect(valid.success).toBe(true);

    const invalid = PlumbingSpecSchema.safeParse({
      existingDrainSizeInches: 5, // only 3, 4, or 6 allowed
      existingDrainSlopePct: -1,
      existingDfuLoad: 22,
      aduFixtures: {},
      waterMeterInches: '3/4',
      supplyLineInches: '3/4"',
      aduEstimatedPeakGpm: 6,
      isConversionFromExistingSpace: false,
      utilityRoutingShownOnPlan: true,
      pointOfConnectionShown: true,
    });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(formatZodError(invalid.error)).toContain('existingDrainSizeInches');
    }
  });

  it('evaluates declarative building-code rules via json-rules-engine', async () => {
    const blocked = createPlacentiaProject('blocked');
    const blockedRes = await evaluateDeclarativePolicy(blocked);
    expect(blockedRes.gateUnlocked).toBe(false);
    expect(blockedRes.blockers.some((b) => b.ruleName === 'CRC-R302-SOFFIT-FIRE-RATING')).toBe(
      true,
    );

    const ready = createPlacentiaProject('reconciled');
    const readyRes = await evaluateDeclarativePolicy(ready);
    expect(readyRes.gateUnlocked).toBe(true);
    expect(readyRes.blockers).toHaveLength(0);
    expect(readyRes.outcomes.some((o) => o.ruleName === 'CA-ADU-IMPACT-FEE-EXEMPTION')).toBe(true);
  });

  it('produces a unified line-by-line dossier revision diff via jsdiff', () => {
    const blocked = createPlacentiaProject('blocked');
    const ready = createPlacentiaProject('reconciled');
    const diff = buildDossierRevisionDiff(blocked, ready);

    expect(diff.addedLines).toBeGreaterThan(0);
    expect(diff.removedLines).toBeGreaterThan(0);
    expect(diff.patch).toContain('DRAFT / BLOCKED');
    expect(diff.patch).toContain('READY FOR CITY SUBMISSION');
  });

  it('builds a signed in-toto Statement v1 compliance attestation bound to audit chain head', () => {
    const ready = createPlacentiaProject('reconciled');
    const att1 = buildComplianceAttestation(ready, {
      hmacSecret: 'attest-test-key',
      generatedAt: '2026-12-22T00:00:00.000Z',
    });
    const att2 = buildComplianceAttestation(ready, {
      hmacSecret: 'attest-test-key',
      generatedAt: '2026-12-22T00:00:00.000Z',
    });

    expect(att1._type).toBe('https://in-toto.io/Statement/v1');
    expect(att1.subject[0].name).toBe('permit:J25-434');
    expect(att1.predicate.canResubmit).toBe(true);
    expect(att1.predicate.auditChainValid).toBe(true);
    expect(att1.signature.algorithm).toBe('hmac-sha256');
    expect(att1.signature.value).toBe(att2.signature.value);
  });
});
