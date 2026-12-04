import { evaluatePermitReadiness } from '../engine/closureGate';
import type { PermitProject } from '../engine/types';
import { SqlPermitStore } from './sqlStore';

export interface WorkflowValidatorEvent {
  issue?: {
    key?: string;
    id?: string;
  };
  transition?: {
    from?: { name?: string };
    to?: { name?: string };
  };
}

export interface WorkflowValidatorResponse {
  result: boolean;
  errorMessage?: string;
}

/**
 * Native `jira:workflowValidator` enforcement gate: prevents a PermitFlow-bound
 * Jira work item from transitioning into Resubmittal / Done while deterministic
 * engineering calculations, sheet citations, or design-pro stamps remain blocked.
 */
export async function workflowGateValidator(
  event: WorkflowValidatorEvent,
  deps?: { getProjectByIssueKey?: (issueKey: string) => Promise<PermitProject | null> },
): Promise<WorkflowValidatorResponse> {
  const issueKey = event?.issue?.key?.trim().toUpperCase();
  if (!issueKey) {
    return { result: true };
  }

  const lookup =
    deps?.getProjectByIssueKey ??
    ((key: string) => new SqlPermitStore().getProjectByIssueKey(key));
  const boundProject = await lookup(issueKey);
  if (!boundProject) {
    // Only enforce on issues managed by PermitFlow so unrelated Jira workflows never break
    return { result: true };
  }

  const readiness = evaluatePermitReadiness(boundProject);
  if (readiness.canResubmit) {
    return { result: true };
  }

  const topBlockers = readiness.blockers.slice(0, 3).join(' | ');
  return {
    result: false,
    errorMessage: `PermitFlow Blocked (${readiness.permitNumber}, ${readiness.readinessScore}/100): ${readiness.blockerCount} item(s) still open: ${topBlockers}`,
  };
}
