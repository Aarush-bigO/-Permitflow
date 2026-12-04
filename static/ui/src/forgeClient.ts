type ForgeBridgeModule = typeof import('@forge/bridge');

let bridgePromise: Promise<ForgeBridgeModule> | null = null;

async function getForgeBridge(): Promise<ForgeBridgeModule> {
  if (!bridgePromise) {
    bridgePromise = import('@forge/bridge');
  }
  return bridgePromise;
}

function isStandaloneBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.self === window.top &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === '[::1]')
    );
  } catch {
    return false;
  }
}

export async function callPermitResolver<T>(
  functionKey: string,
  payload?: Record<string, unknown>,
): Promise<T> {
  if (isStandaloneBrowser()) {
    const res = await fetch(`/api/resolver/${encodeURIComponent(functionKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload ?? {}),
    });
    if (!res.ok) {
      throw new Error(`Local preview HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  }
  const { invoke } = await getForgeBridge();
  const out = await invoke<Record<string, unknown>, T>(functionKey, payload ?? {});
  return out as unknown as T;
}

export async function subscribePermitChannel(
  channel: string,
  token: string | null,
  onEvent: (payload: string | Record<string, unknown>) => void,
): Promise<() => Promise<void>> {
  if (isStandaloneBrowser()) {
    const es = new EventSource('/__realtime/stream');
    es.onmessage = (ev) => {
      try {
        onEvent(JSON.parse(ev.data) as Record<string, unknown>);
      } catch {
        onEvent(ev.data);
      }
    };
    return async () => {
      es.close();
    };
  }

  if (!token) {
    return async () => undefined;
  }
  const { realtime } = await getForgeBridge();
  const sub = await realtime.subscribeGlobal(channel, onEvent, { token });
  return sub.unsubscribe;
}

export function enableHostTheme(): void {
  if (!isStandaloneBrowser()) {
    void getForgeBridge()
      .then(({ view }) => view.theme?.enable?.())
      .catch(() => undefined);
  }
}

export async function openRovoCopilot(
  permitNumber: string,
): Promise<{ ok: boolean; note?: string }> {
  if (isStandaloneBrowser()) {
    return {
      ok: false,
      note: `Rovo Chat Drawer opens inside live Atlassian Jira Cloud. On localhost, test the deterministic actions directly via Tabs 1–4 (Rovo prompt would audit ${permitNumber}).`,
    };
  }
  const { rovo } = await getForgeBridge();
  const enabled = await rovo.isEnabled();
  if (!enabled) {
    return {
      ok: false,
      note: 'Rovo is not active on this site; enable Rovo or test tools via rovo:mcp.',
    };
  }
  await rovo.open({
    type: 'forge',
    agentKey: 'permitflow-copilot',
    agentName: 'PermitFlow Plan-Check Co-Pilot',
    prompt: `Audit permit ${permitNumber} and summarize failing CPC/CRC engineering gates.`,
  });
  return { ok: true };
}
