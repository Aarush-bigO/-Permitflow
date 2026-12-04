import { Queue } from '@forge/events';

export {
  resolverHandler,
  runMigrationsConsumer,
} from './forge/resolver';

export {
  auditPermitCycleAction,
  verifyPlumbingDfuAction,
  verifyGradingDrainageAction,
  verifyFireSeparationAction,
  resolveCorrectionItemAction,
  generateResubmittalDossierAction,
} from './forge/rovoActions';

export { workflowGateValidator } from './forge/workflowValidator';
export { issueUpdatedTrigger } from './forge/triggers';

export async function onAppInstalledTrigger(): Promise<void> {
  try {
    const migrationQueue = new Queue({ key: 'permitflow-migrations' });
    await migrationQueue.push({ body: { reason: 'install-or-upgrade' } });
  } catch (err) {
    console.warn('Queue push skipped cleanly (will migrate lazily on first request):', err);
  }
}
