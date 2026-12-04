import { evaluatePermitReadiness } from '../engine/closureGate';
import { evaluateFireSeparation } from '../engine/fireSeparation';
import { evaluateGradingDrainage } from '../engine/gradingDrainage';
import { evaluatePlumbingHydraulics } from '../engine/plumbingHydraulic';
import { wrapUntrustedData } from '../engine/security';
import { PermitDomainError, PermitService, type PermitStorePort } from '../engine/service';
import type { CorrectionStatus, PipeSizeInches, WaterMeterInches } from '../engine/types';
import { canUserViewIssue } from './jiraService';
import { broadcastPermitEvent } from './realtime';
import { SqlPermitStore } from './sqlStore';

export interface ActionPayload {
  issueKey?: string;
  projectId?: string;
  existingDrainSizeInches?: number;
  existingDfuLoad?: number;
  waterClosets?: number;
  showers?: number;
  lavatories?: number;
  kitchenSinks?: number;
  clothesWashers?: number;
  waterMeterInches?: string;
  finishedFloorElevationFt?: number;
  neElevationFt?: number;
  nwElevationFt?: number;
  seElevationFt?: number;
  swElevationFt?: number;
  wallDistanceFt?: number;
  patioProjectionDistanceFt?: number;
  underside1HrRated?: boolean;
  primaryHasFireSprinklers?: boolean;
  itemNumber?: string;
  status?: string;
  resolutionNotes?: string;
  citedSheets?: string | string[];
  context?: {
    jira?: { issueKey?: string };
  };
}

export interface ActionContext {
  principal?: { accountId?: string };
  extension?: { jira?: { issueKey?: string } };
}

/**
 * Normalizes Forge action payloads across direct Rovo Agent invocations,
 * Rovo Studio external MCP calls (`event.payload`), and unit tests.
 */
export function unwrapActionArgs(event: unknown): ActionPayload {
  if (!event || typeof event !== 'object') {
    return {};
  }
  const obj = event as Record<string, unknown>;
  if (obj.payload && typeof obj.payload === 'object') {
    return obj.payload as ActionPayload;
  }
  return obj as ActionPayload;
}

function defaultStore(): PermitStorePort & {
  getProjectByIssueKey?: (issueKey: string) => Promise<any>;
} {
  return new SqlPermitStore();
}

async function resolveProjectId(
  payload: ActionPayload,
  context: ActionContext | undefined,
  store: PermitStorePort & { getProjectByIssueKey?: (issueKey: string) => Promise<any> },
  viewChecker: (key: string) => Promise<boolean>,
): Promise<{
  projectId: string;
  checkedIssueKey?: string;
}> {
  const issueKey = (
    payload.issueKey?.trim() ||
    payload.context?.jira?.issueKey?.trim() ||
    context?.extension?.jira?.issueKey?.trim() ||
    ''
  ).toUpperCase();

  if (issueKey) {
    const allowed = await viewChecker(issueKey);
    if (!allowed) {
      throw new PermitDomainError(
        'FORBIDDEN',
        `Issue ${issueKey} does not exist or caller lacks permission.`,
      );
    }
    if (store.getProjectByIssueKey) {
      const byIssue = await store.getProjectByIssueKey(issueKey);
      if (byIssue) {
        return { projectId: byIssue.projectId, checkedIssueKey: issueKey };
      }
    }
  }

  return {
    projectId: payload.projectId?.trim() || 'placentia-j25-434',
    checkedIssueKey: issueKey || undefined,
  };
}

export async function auditPermitCycleAction(
  event: unknown,
  context?: ActionContext,
  deps?: {
    store?: PermitStorePort & { getProjectByIssueKey?: (k: string) => Promise<any> };
    viewChecker?: (k: string) => Promise<boolean>;
  },
) {
  try {
    const payload = unwrapActionArgs(event);
    const store = deps?.store ?? defaultStore();
    const viewChecker = deps?.viewChecker ?? canUserViewIssue;
    const { projectId, checkedIssueKey } = await resolveProjectId(
      payload,
      context,
      store,
      viewChecker,
    );
    const { project, readiness } = await new PermitService(store).getOrSeedDefault(
      projectId,
      checkedIssueKey,
    );

    return {
      permitNumber: project.permitNumber,
      address: project.address,
      jurisdiction: project.jurisdictionCode,
      readinessScore: readiness.readinessScore,
      canResubmit: readiness.canResubmit,
      blockerCount: readiness.blockerCount,
      blockers: readiness.blockers,
      warnings: readiness.warnings,
      auditChainValid: readiness.auditChainValid,
      auditEventCount: project.auditChain.length,
      availableSheets: project.sheets.map((s) => s.sheetId),
      corrections: project.corrections.map((c) => ({
        itemNumber: c.itemNumber,
        title: c.title,
        status: c.status,
        assignedRole: c.assignedRole,
        affectedSheets: c.affectedSheets,
        untrustedOriginalWording: wrapUntrustedData(
          'municipal_correction',
          c.originalWording,
        ),
      })),
    };
  } catch (err) {
    return {
      error: err instanceof PermitDomainError ? err.message : String(err),
    };
  }
}

export async function verifyPlumbingDfuAction(
  event: unknown,
  context?: ActionContext,
  deps?: {
    store?: PermitStorePort & { getProjectByIssueKey?: (k: string) => Promise<any> };
    viewChecker?: (k: string) => Promise<boolean>;
  },
) {
  const payload = unwrapActionArgs(event);
  let basePlumbing = null;
  try {
    const store = deps?.store ?? defaultStore();
    const { projectId } = await resolveProjectId(
      payload,
      context,
      store,
      deps?.viewChecker ?? canUserViewIssue,
    );
    const existing = await store.getProject(projectId);
    basePlumbing = existing?.plumbing ?? null;
  } catch {
    basePlumbing = null;
  }

  const rawPipe = Number(
    payload.existingDrainSizeInches ?? basePlumbing?.existingDrainSizeInches ?? 4,
  );
  const pipeSize: PipeSizeInches = rawPipe === 3 || rawPipe === 6 ? rawPipe : 4;
  const meterRaw = String(
    payload.waterMeterInches ?? basePlumbing?.waterMeterInches ?? '3/4',
  );
  const waterMeterInches: WaterMeterInches =
    meterRaw === '5/8' || meterRaw === '1' || meterRaw === '1.5'
      ? meterRaw
      : '3/4';

  return evaluatePlumbingHydraulics({
    existingDrainSizeInches: pipeSize,
    existingDrainSlopePct: basePlumbing?.existingDrainSlopePct ?? 2.0,
    existingDfuLoad: Number(
      payload.existingDfuLoad ?? basePlumbing?.existingDfuLoad ?? 22,
    ),
    aduFixtures: {
      water_closet: Number(
        payload.waterClosets ?? basePlumbing?.aduFixtures.water_closet ?? 1,
      ),
      shower: Number(payload.showers ?? basePlumbing?.aduFixtures.shower ?? 1),
      lavatory: Number(
        payload.lavatories ?? basePlumbing?.aduFixtures.lavatory ?? 1,
      ),
      kitchen_sink: Number(
        payload.kitchenSinks ?? basePlumbing?.aduFixtures.kitchen_sink ?? 1,
      ),
      clothes_washer: Number(
        payload.clothesWashers ?? basePlumbing?.aduFixtures.clothes_washer ?? 1,
      ),
    },
    waterMeterInches,
    supplyLineInches: `${waterMeterInches}"`,
    aduEstimatedPeakGpm: basePlumbing?.aduEstimatedPeakGpm ?? 6,
    isConversionFromExistingSpace:
      basePlumbing?.isConversionFromExistingSpace ?? false,
    utilityRoutingShownOnPlan: basePlumbing?.utilityRoutingShownOnPlan ?? true,
    pointOfConnectionShown: basePlumbing?.pointOfConnectionShown ?? true,
  });
}

export async function verifyGradingDrainageAction(
  event: unknown,
  context?: ActionContext,
  deps?: {
    store?: PermitStorePort & { getProjectByIssueKey?: (k: string) => Promise<any> };
    viewChecker?: (k: string) => Promise<boolean>;
  },
) {
  const payload = unwrapActionArgs(event);
  let baseGrading = null;
  try {
    const store = deps?.store ?? defaultStore();
    const { projectId } = await resolveProjectId(
      payload,
      context,
      store,
      deps?.viewChecker ?? canUserViewIssue,
    );
    const existing = await store.getProject(projectId);
    baseGrading = existing?.grading ?? null;
  } catch {
    baseGrading = null;
  }

  const findGrade = (c: 'NE' | 'NW' | 'SE' | 'SW', fallback: number) =>
    baseGrading?.corners.find((x) => x.corner === c)?.gradeElevationFt ?? fallback;

  const ffe = Number(
    payload.finishedFloorElevationFt ?? baseGrading?.finishedFloorElevationFt ?? 103.1,
  );
  return evaluateGradingDrainage({
    finishedFloorElevationFt: ffe,
    corners: [
      {
        corner: 'NE',
        gradeElevationFt: Number(payload.neElevationFt ?? findGrade('NE', 102.6)),
        surface: 'landscape',
        runDistanceFt: 10,
      },
      {
        corner: 'NW',
        gradeElevationFt: Number(payload.nwElevationFt ?? findGrade('NW', 102.6)),
        surface: 'landscape',
        runDistanceFt: 10,
      },
      {
        corner: 'SE',
        gradeElevationFt: Number(payload.seElevationFt ?? findGrade('SE', 102.5)),
        surface: 'hardscape',
        runDistanceFt: 10,
      },
      {
        corner: 'SW',
        gradeElevationFt: Number(payload.swElevationFt ?? findGrade('SW', 102.3)),
        surface: 'landscape',
        runDistanceFt: 10,
      },
    ],
    overallDrainageDirection:
      baseGrading?.overallDrainageDirection ?? 'Southwest toward alley swale',
    forReferenceOnlyStated: baseGrading?.forReferenceOnlyStated ?? true,
    gradingShownOnPlan: baseGrading?.gradingShownOnPlan ?? true,
  });
}

export async function verifyFireSeparationAction(
  event: unknown,
  context?: ActionContext,
  deps?: {
    store?: PermitStorePort & { getProjectByIssueKey?: (k: string) => Promise<any> };
    viewChecker?: (k: string) => Promise<boolean>;
  },
) {
  const payload = unwrapActionArgs(event);
  let baseFire = null;
  try {
    const store = deps?.store ?? defaultStore();
    const { projectId } = await resolveProjectId(
      payload,
      context,
      store,
      deps?.viewChecker ?? canUserViewIssue,
    );
    const existing = await store.getProject(projectId);
    baseFire = existing?.fire ?? null;
  } catch {
    baseFire = null;
  }

  const underside1HrRated =
    payload.underside1HrRated !== undefined
      ? Boolean(payload.underside1HrRated)
      : (baseFire?.projectionUnderside1HrRated ?? false);

  return evaluateFireSeparation({
    wallDistanceToPropertyLineFt: Number(
      payload.wallDistanceFt ?? baseFire?.wallDistanceToPropertyLineFt ?? 4.0,
    ),
    hasPatioOrEaveProjection: baseFire?.hasPatioOrEaveProjection ?? true,
    projectionDistanceToLineFt: Number(
      payload.patioProjectionDistanceFt ??
        baseFire?.projectionDistanceToLineFt ??
        3.5,
    ),
    exteriorWall1HrRated: baseFire?.exteriorWall1HrRated ?? true,
    projectionUnderside1HrRated: underside1HrRated,
    undersideAssemblySpec: underside1HrRated
      ? '5/8" Type X gypsum board at 12" O.C.'
      : 'Unrated soffit',
    openingPct: baseFire?.openingPct ?? 18,
    openingsFireRated: baseFire?.openingsFireRated ?? true,
    primaryHasFireSprinklers:
      payload.primaryHasFireSprinklers !== undefined
        ? Boolean(payload.primaryHasFireSprinklers)
        : (baseFire?.primaryHasFireSprinklers ?? false),
  });
}

export async function resolveCorrectionItemAction(
  event: unknown,
  context?: ActionContext,
  deps?: {
    store?: PermitStorePort & { getProjectByIssueKey?: (k: string) => Promise<any> };
    viewChecker?: (k: string) => Promise<boolean>;
    skipBroadcast?: boolean;
  },
) {
  try {
    const payload = unwrapActionArgs(event);
    const store = deps?.store ?? defaultStore();
    const viewChecker = deps?.viewChecker ?? canUserViewIssue;
    const { projectId } = await resolveProjectId(payload, context, store, viewChecker);
    const service = new PermitService(store);
    await service.getOrSeedDefault(projectId);

    const actor = context?.principal?.accountId
      ? `rovo-user:${context.principal.accountId}`
      : 'Rovo/MCP Client';
    const rawSheets = payload.citedSheets ?? '';
    const citedSheets = Array.isArray(rawSheets)
      ? rawSheets.map((s) => String(s).trim()).filter(Boolean)
      : String(rawSheets)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const statusRaw = String(payload.status ?? 'VERIFIED').toUpperCase();
    const status: CorrectionStatus =
      statusRaw === 'OPEN' || statusRaw === 'AWAITING_INPUT' || statusRaw === 'CLOSED'
        ? statusRaw
        : 'VERIFIED';

    const { project, readiness } = await service.updateCorrectionItem({
      projectId,
      itemNumber: String(payload.itemNumber ?? ''),
      status,
      resolutionNotes: String(payload.resolutionNotes ?? ''),
      citedSheets,
      actor,
    });

    if (!deps?.skipBroadcast) {
      await broadcastPermitEvent({
        projectId: project.projectId,
        eventType: 'CORRECTION_UPDATED',
        summary: `MCP/Rovo updated Item #${payload.itemNumber} -> ${status}`,
        readinessScore: readiness.readinessScore,
        canResubmit: readiness.canResubmit,
      });
    }

    return {
      ok: true,
      itemNumber: payload.itemNumber,
      readinessScore: readiness.readinessScore,
      canResubmit: readiness.canResubmit,
      blockerCount: readiness.blockerCount,
    };
  } catch (err) {
    return {
      ok: false,
      code: err instanceof PermitDomainError ? err.code : 'ERROR',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function generateResubmittalDossierAction(
  event: unknown,
  context?: ActionContext,
  deps?: {
    store?: PermitStorePort & { getProjectByIssueKey?: (k: string) => Promise<any> };
    viewChecker?: (k: string) => Promise<boolean>;
  },
) {
  try {
    const payload = unwrapActionArgs(event);
    const store = deps?.store ?? defaultStore();
    const viewChecker = deps?.viewChecker ?? canUserViewIssue;
    const { projectId, checkedIssueKey } = await resolveProjectId(
      payload,
      context,
      store,
      viewChecker,
    );
    const service = new PermitService(store);
    const { project } = await service.getOrSeedDefault(projectId, checkedIssueKey);
    const dossier = await service.buildResubmittalDossier(project.projectId);
    const gate = evaluatePermitReadiness(project);
    return {
      permitNumber: project.permitNumber,
      canResubmit: gate.canResubmit,
      readinessScore: gate.readinessScore,
      blockerCount: gate.blockerCount,
      responseLetterMd: dossier.responseLetterMd,
      professionalScopeMd: dossier.professionalScopeMd,
      correctionsReportMd: dossier.correctionsReportMd,
    };
  } catch (err) {
    return {
      error: err instanceof PermitDomainError ? err.message : String(err),
    };
  }
}
