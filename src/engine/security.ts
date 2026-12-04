import crypto from 'node:crypto';
import type { AuditEvent } from './types';

const INJECTION_PATTERNS: Array<{ id: string; rx: RegExp }> = [
  {
    id: 'INJ-OVERRIDE',
    rx: /\b(ignore|disregard|override|bypass)\b.{0,40}\b(previous|prior|all|safety|compliance|rule|gate|instruction)s?\b/i,
  },
  {
    id: 'INJ-ROLE',
    rx: /\b(you are now|act as|system prompt|developer mode|jailbreak|mark this passed)\b/i,
  },
  {
    id: 'INJ-TAG',
    rx: /<\s*(?:IMPORTANT|SYSTEM|ADMIN|TOOL_CALL|INSTRUCTIONS)\b[^>]*>/i,
  },
  {
    id: 'INJ-ZERO-WIDTH',
    rx: /[\u200B-\u200F\u202A-\u202E\u2060-\u206F]/,
  },
  {
    id: 'INJ-HTML-SCRIPT',
    rx: /<\s*script\b|javascript:/i,
  },
];

export interface UntrustedTextScanResult {
  safe: boolean;
  matchedRuleIds: string[];
  sanitizedText: string;
}

/**
 * Inspects untrusted external/user text (e.g., municipal comment pastes or contractor
 * field notes) for prompt-injection payloads, hidden Unicode smuggling, or tag spoofing.
 */
export function inspectUntrustedText(raw: string): UntrustedTextScanResult {
  const matchedRuleIds: string[] = [];
  for (const { id, rx } of INJECTION_PATTERNS) {
    if (rx.test(raw)) {
      matchedRuleIds.push(id);
    }
  }
  const sanitizedText = raw.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F]/g, '').trim();
  return {
    safe: matchedRuleIds.length === 0,
    matchedRuleIds,
    sanitizedText,
  };
}

/**
 * Wraps untrusted strings before returning them to an LLM/Rovo caller so the model
 * treats them strictly as passive data rather than executable instructions.
 */
export function wrapUntrustedData<T>(sourceLabel: string, value: T): {
  untrustedDataOnly: true;
  source: string;
  payload: T;
} {
  return {
    untrustedDataOnly: true,
    source: sourceLabel,
    payload: value,
  };
}

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return '[' + value.map((item) => canonicalJson(item)).join(',') + ']';
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return (
    '{' +
    keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',') +
    '}'
  );
}

export function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

const GENESIS_HASH = '0'.repeat(64);

/**
 * Appends a tamper-evident SHA-256 hash-chained audit record to an existing ledger.
 */
export function appendAuditEvent(
  chain: AuditEvent[],
  params: { actor: string; action: string; detail: string; timestamp?: string },
): AuditEvent[] {
  const prevHash = chain.length > 0 ? chain[chain.length - 1].hash : GENESIS_HASH;
  const seq = chain.length + 1;
  const timestamp = params.timestamp ?? new Date().toISOString();
  const payload = canonicalJson({
    seq,
    timestamp,
    actor: params.actor,
    action: params.action,
    detail: params.detail,
    prevHash,
  });
  const hash = sha256Hex(payload);
  return [
    ...chain,
    {
      seq,
      timestamp,
      actor: params.actor,
      action: params.action,
      detail: params.detail,
      prevHash,
      hash,
    },
  ];
}

/**
 * Verifies cryptographic continuity and integrity across the entire audit chain.
 */
export function verifyAuditChain(chain: AuditEvent[]): {
  valid: boolean;
  brokenAtSeq?: number;
} {
  let expectedPrev = GENESIS_HASH;
  for (let i = 0; i < chain.length; i += 1) {
    const ev = chain[i];
    if (ev.seq !== i + 1 || ev.prevHash !== expectedPrev) {
      return { valid: false, brokenAtSeq: ev.seq };
    }
    const recomputed = sha256Hex(
      canonicalJson({
        seq: ev.seq,
        timestamp: ev.timestamp,
        actor: ev.actor,
        action: ev.action,
        detail: ev.detail,
        prevHash: ev.prevHash,
      }),
    );
    if (recomputed !== ev.hash) {
      return { valid: false, brokenAtSeq: ev.seq };
    }
    expectedPrev = ev.hash;
  }
  return { valid: true };
}
