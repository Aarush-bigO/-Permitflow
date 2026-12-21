import { evaluatePermitReadiness } from './closureGate';
import { canonicalJson, hmacSha256Hex, sha256Hex } from './security';
import type { PermitProject } from './types';

/**
 * Builds a standard in-toto Statement v1 compliance attestation
 * (in-toto/attestation ITE-6 schema + RFC 8785-style canonical JSON digest)
 * bound to the permit's SHA-256 + HMAC-SHA256 audit chain head.
 */
export interface InTotoComplianceAttestation {
  _type: 'https://in-toto.io/Statement/v1';
  subject: Array<{
    name: string;
    digest: { sha256: string };
  }>;
  predicateType: 'https://permitflow.dev/attestations/plan-check/v1';
  predicate: {
    permitNumber: string;
    jurisdictionCode: string;
    reviewCycle: number;
    readinessScore: number;
    canResubmit: boolean;
    blockerCount: number;
    auditChainLength: number;
    auditChainValid: boolean;
    auditChainHeadHash: string;
    generatedAt: string;
  };
  signature: {
    algorithm: 'hmac-sha256';
    value: string;
  };
}

export function buildComplianceAttestation(
  project: PermitProject,
  options?: { hmacSecret?: string; generatedAt?: string },
): InTotoComplianceAttestation {
  const readiness = evaluatePermitReadiness(project);
  const generatedAt = options?.generatedAt ?? new Date().toISOString();
  const auditChainHeadHash =
    project.auditChain.length > 0
      ? project.auditChain[project.auditChain.length - 1].hash
      : '0'.repeat(64);

  const subjectDigest = sha256Hex(
    canonicalJson({
      permitNumber: project.permitNumber,
      plumbing: project.plumbing,
      grading: project.grading,
      fire: project.fire,
      structural: project.structural,
      corrections: project.corrections.map((c) => ({
        itemNumber: c.itemNumber,
        status: c.status,
        affectedSheets: c.affectedSheets,
      })),
    }),
  );

  const statementBody = {
    _type: 'https://in-toto.io/Statement/v1' as const,
    subject: [
      {
        name: `permit:${project.permitNumber}`,
        digest: { sha256: subjectDigest },
      },
    ],
    predicateType: 'https://permitflow.dev/attestations/plan-check/v1' as const,
    predicate: {
      permitNumber: project.permitNumber,
      jurisdictionCode: project.jurisdictionCode,
      reviewCycle: project.reviewCycle,
      readinessScore: readiness.readinessScore,
      canResubmit: readiness.canResubmit,
      blockerCount: readiness.blockerCount,
      auditChainLength: project.auditChain.length,
      auditChainValid: readiness.auditChainValid,
      auditChainHeadHash,
      generatedAt,
    },
  };

  const secret =
    options?.hmacSecret || process.env.PERMITFLOW_AUDIT_HMAC_SECRET || 'permitflow-local-dev-hmac-key';
  const signatureValue = hmacSha256Hex(secret, canonicalJson(statementBody));

  return {
    ...statementBody,
    signature: {
      algorithm: 'hmac-sha256',
      value: signatureValue,
    },
  };
}
