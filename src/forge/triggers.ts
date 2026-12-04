import { evaluatePermitReadiness } from '../engine/closureGate';
import { PermitService, type PermitStorePort } from '../engine/service';
import { broadcastPermitEvent } from './realtime';
import { SqlPermitStore } from './sqlStore';

/**
 * Listens for Jira work item updates. When any discipline sub-task linked to a
 * PermitFlow correction item moves to `Done`, automatically verifies that
 * correction item cleanly and broadcasts the updated readiness score via Forge Realtime.
 */
export async function issueUpdatedTrigger(
  event: any,
  deps?: { store?: PermitStorePort; skipBroadcast?: boolean },
): Promise<{ updatedItems: string[] }> {
  const issueKey = String(event?.issue?.key ?? '').trim().toUpperCase();
  const statusCategory = String(
    event?.issue?.fields?.status?.statusCategory?.key ?? '',
  )
    .trim()
    .toLowerCase();

  if (!issueKey || statusCategory !== 'done') {
    return { updatedItems: [] };
  }

  const store = deps?.store ?? new SqlPermitStore();
  const projects = await store.listProjects();
  const service = new PermitService(store);
  const updatedItems: string[] = [];

  for (const project of projects) {
    const matched = project.corrections.find(
      (c) =>
        c.jiraSubtaskKey?.toUpperCase() === issueKey &&
        c.status !== 'VERIFIED' &&
        c.status !== 'CLOSED',
    );
    if (!matched) {
      continue;
    }

    const updated = await service.updateCorrectionItem({
      projectId: project.projectId,
      itemNumber: matched.itemNumber,
      status: 'VERIFIED',
      resolutionNotes: `${matched.resolutionNotes} [Verified automatically upon ${issueKey} completion]`,
      citedSheets: matched.affectedSheets,
      actor: `jira-subtask:${issueKey}`,
    });
    updatedItems.push(matched.itemNumber);

    if (!deps?.skipBroadcast) {
      const readiness = evaluatePermitReadiness(updated.project);
      await broadcastPermitEvent({
        projectId: updated.project.projectId,
        eventType: 'CORRECTION_UPDATED',
        summary: `Sub-task ${issueKey} Done -> Item #${matched.itemNumber} auto-verified`,
        readinessScore: readiness.readinessScore,
        canResubmit: readiness.canResubmit,
      });
    }
  }

  return { updatedItems };
}
