import api, { route } from '@forge/api';
import type { ResubmittalDossier } from '../engine/resubmittalComposer';
import type { CorrectionItem, PermitProject } from '../engine/types';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function canUserViewIssue(issueKey: string): Promise<boolean> {
  try {
    const res = await api
      .asUser()
      .requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,project`, {
        headers: { Accept: 'application/json' },
      });
    return res.ok;
  } catch {
    return false;
  }
}

export async function createOrFindPermitParentIssue(
  project: PermitProject,
): Promise<{ ok: boolean; issueKey?: string; note: string }> {
  if (project.jiraIssueKey) {
    return {
      ok: true,
      issueKey: project.jiraIssueKey,
      note: `Already bound to Jira issue ${project.jiraIssueKey}.`,
    };
  }

  try {
    const projRes = await api
      .asUser()
      .requestJira(route`/rest/api/3/project/search?maxResults=5`, {
        headers: { Accept: 'application/json' },
      });
    if (!projRes.ok) {
      return {
        ok: false,
        note: `Cannot list Jira projects (HTTP ${projRes.status}). Create a Jira project first or open an issue directly.`,
      };
    }
    const projJson = (await projRes.json()) as {
      values?: Array<{ id?: string; key?: string; name?: string }>;
    };
    const firstProj = projJson.values?.[0];
    if (!firstProj?.key) {
      return {
        ok: false,
        note: 'No accessible Jira project found on this site.',
      };
    }

    let issueTypeName = 'Task';
    try {
      const metaRes = await api
        .asUser()
        .requestJira(route`/rest/api/3/issue/createmeta/${firstProj.key}/issuetypes`, {
          headers: { Accept: 'application/json' },
        });
      if (metaRes.ok) {
        const meta = (await metaRes.json()) as {
          issueTypes?: Array<{ name: string; subtask: boolean }>;
        };
        const nonSubtask = (meta.issueTypes ?? []).filter((t) => !t.subtask);
        issueTypeName =
          nonSubtask.find((t) => t.name.toLowerCase() === 'task')?.name ??
          nonSubtask[0]?.name ??
          'Task';
      }
    } catch {
      // keep Task fallback
    }

    const createRes = await api.asUser().requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fields: {
          project: { key: firstProj.key },
          summary: `[PermitFlow ${project.permitNumber}] ${project.address}: ${project.aduSummary}`,
          issuetype: { name: issueTypeName },
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: `Tracked municipal plan-check permit ${project.permitNumber} (${project.jurisdictionCode}). Open PermitFlow Compliance Gate panel to review DFU, grading slopes, fire separation, and Rovo MCP actions.`,
                  },
                ],
              },
            ],
          },
        },
      }),
    });

    if (!createRes.ok) {
      return {
        ok: false,
        note: `Could not create Jira issue in project ${firstProj.key} (HTTP ${createRes.status}).`,
      };
    }
    const created = (await createRes.json()) as { key?: string };
    if (!created.key) {
      return { ok: false, note: 'Jira issue creation returned no key.' };
    }
    return {
      ok: true,
      issueKey: created.key,
      note: `Created & bound parent permit issue ${created.key} in project ${firstProj.key}.`,
    };
  } catch (err) {
    return { ok: false, note: `Jira issue creation failed: ${String(err)}` };
  }
}

export async function postJiraAuditComment(
  issueKey: string,
  summaryLine: string,
): Promise<{ ok: boolean; status?: number }> {
  try {
    const res = await api
      .asUser()
      .requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          body: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: summaryLine }],
              },
            ],
          },
        }),
      });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false };
  }
}

export async function spawnDisciplineTasks(
  parentIssueKey: string,
  items: CorrectionItem[],
): Promise<{ created: Array<{ itemNumber: string; subtaskKey: string }>; note: string }> {
  const created: Array<{ itemNumber: string; subtaskKey: string }> = [];

  const parentRes = await api
    .asUser()
    .requestJira(route`/rest/api/3/issue/${parentIssueKey}?fields=project`, {
      headers: { Accept: 'application/json' },
    });
  if (!parentRes.ok) {
    return {
      created,
      note: `Unable to read parent issue ${parentIssueKey} (HTTP ${parentRes.status}).`,
    };
  }
  const parentData = (await parentRes.json()) as {
    fields?: { project?: { id?: string; key?: string } };
  };
  const projectKey = parentData.fields?.project?.key;
  if (!projectKey) {
    return { created, note: `Missing project key on ${parentIssueKey}.` };
  }

  let subtaskTypeName: string | null = null;
  let fallbackTaskTypeName = 'Task';
  try {
    const metaRes = await api
      .asUser()
      .requestJira(route`/rest/api/3/issue/createmeta/${projectKey}/issuetypes`, {
        headers: { Accept: 'application/json' },
      });
    if (metaRes.ok) {
      const meta = (await metaRes.json()) as {
        issueTypes?: Array<{ name: string; subtask: boolean }>;
      };
      const types = meta.issueTypes ?? [];
      subtaskTypeName = types.find((t) => t.subtask)?.name ?? null;
      fallbackTaskTypeName =
        types.find((t) => !t.subtask && t.name.toLowerCase() === 'task')?.name ??
        types.find((t) => !t.subtask)?.name ??
        'Task';
    }
  } catch {
    // Keep Task default
  }

  const actionable = items
    .filter(
      (i) =>
        !i.jiraSubtaskKey &&
        (i.itemNumber === '4' ||
          i.itemNumber === '5' ||
          i.itemNumber === '11' ||
          i.itemNumber === '14'),
    )
    .slice(0, 4);

  const results = await Promise.all(
    actionable.map(async (item) => {
      const fields: Record<string, unknown> = {
        project: { key: projectKey },
        summary: `[PermitFlow #${item.itemNumber}] ${item.title} (${item.assignedRole})`,
        description: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: `Permit Correction #${item.itemNumber} (${item.affectedSheets.join(', ')}): ${item.originalWording}`,
                },
              ],
            },
          ],
        },
        issuetype: { name: subtaskTypeName ?? fallbackTaskTypeName },
      };
      if (subtaskTypeName) {
        fields.parent = { key: parentIssueKey };
      }

      const createRes = await api.asUser().requestJira(route`/rest/api/3/issue`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fields }),
      });
      if (createRes.ok) {
        const data = (await createRes.json()) as { key?: string };
        if (data.key) {
          return { itemNumber: item.itemNumber, subtaskKey: data.key };
        }
      }
      return null;
    }),
  );

  for (const r of results) {
    if (r) created.push(r);
  }

  return {
    created,
    note:
      created.length > 0
        ? `Created ${created.length} Jira discipline task(s) under ${parentIssueKey} (${projectKey}).`
        : 'Target discipline tasks (#4, #5, #11, #14) already exist or permissions blocked creation.',
  };
}

export async function publishDossierToConfluence(
  project: PermitProject,
  dossier: ResubmittalDossier,
): Promise<{
  published: boolean;
  pageId?: string;
  title?: string;
  note: string;
}> {
  try {
    const spaceRes = await api
      .asUser()
      .requestConfluence(route`/wiki/api/v2/spaces?limit=5`, {
        headers: { Accept: 'application/json' },
      });
    if (!spaceRes.ok) {
      return {
        published: false,
        note: `Confluence spaces unavailable (HTTP ${spaceRes.status}). Full Markdown packet is ready in preview below.`,
      };
    }
    const spaceJson = (await spaceRes.json()) as {
      results?: Array<{ id: string; key: string; name: string }>;
    };
    const space = spaceJson.results?.[0];
    if (!space) {
      return {
        published: false,
        note: 'No Confluence space found on this site; view generated packet below.',
      };
    }

    const title = `PermitFlow Packet: ${project.permitNumber} (${project.address}) [${new Date().toISOString().slice(0, 16)}]`;
    const bodyHtml = [
      `<p><strong>Status:</strong> ${escapeHtml(dossier.canResubmit ? 'READY FOR CITY SUBMISSION' : 'DRAFT / BLOCKED')}, Readiness Score: <strong>${dossier.readinessScore}/100</strong></p>`,
      `<pre>${escapeHtml(dossier.responseLetterMd)}</pre>`,
      `<hr/>`,
      `<pre>${escapeHtml(dossier.professionalScopeMd)}</pre>`,
      `<hr/>`,
      `<pre>${escapeHtml(dossier.correctionsReportMd)}</pre>`,
    ].join('\n');

    const pageRes = await api.asUser().requestConfluence(route`/wiki/api/v2/pages`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        spaceId: space.id,
        status: 'current',
        title,
        body: {
          representation: 'storage',
          value: bodyHtml,
        },
      }),
    });

    if (!pageRes.ok) {
      return {
        published: false,
        note: `Confluence page write returned HTTP ${pageRes.status}. Packet remains available below.`,
      };
    }

    const created = (await pageRes.json()) as { id?: string; title?: string };
    return {
      published: true,
      pageId: created.id,
      title: created.title ?? title,
      note: `Published draft Confluence resubmittal packet to space "${space.name}" (page ID ${created.id}).`,
    };
  } catch (err) {
    return {
      published: false,
      note: `Confluence unavailable on this site (${String(err)}). Use built-in Markdown export.`,
    };
  }
}
