import { publishGlobal, signRealtimeToken } from '@forge/realtime';

export function realtimeChannelForProject(projectId: string): string {
  const safe = projectId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48);
  return `permitflow-project-${safe || 'default'}`;
}

export async function issueRealtimeSubscriptionToken(
  projectId: string,
): Promise<{
  channel: string;
  token: string | null;
  expiresAt: string | null;
}> {
  const channel = realtimeChannelForProject(projectId);
  try {
    const res = await signRealtimeToken(channel, { projectId }, ['subscribe']);
    return {
      channel,
      token: res.token ?? null,
      expiresAt: res.expiresAt ?? null,
    };
  } catch (err) {
    console.warn('signRealtimeToken fallback (non-fatal):', err);
    return { channel, token: null, expiresAt: null };
  }
}

export async function broadcastPermitEvent(params: {
  projectId: string;
  eventType:
    | 'PROJECT_SEEDED'
    | 'CORRECTION_UPDATED'
    | 'FIELD_PACKAGE_APPLIED'
    | 'ENGINEERING_SPEC_UPDATED'
    | 'CONFLUENCE_PUBLISHED'
    | 'SECURITY_ALERT';
  summary: string;
  readinessScore?: number;
  canResubmit?: boolean;
}): Promise<void> {
  const channel = realtimeChannelForProject(params.projectId);
  try {
    // Publish token must carry the exact same { projectId } claim as subscriber tokens
    const pubAuth = await signRealtimeToken(
      channel,
      { projectId: params.projectId },
      ['publish'],
    );
    const options = pubAuth.token ? { token: pubAuth.token } : undefined;
    await publishGlobal(
      channel,
      {
        eventType: params.eventType,
        projectId: params.projectId,
        summary: params.summary,
        readinessScore: params.readinessScore ?? null,
        canResubmit: params.canResubmit ?? null,
        at: new Date().toISOString(),
      },
      options,
    );
  } catch (err) {
    console.warn('publishGlobal non-fatal warning:', err);
  }
}
