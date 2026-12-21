import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { BookOpen, Eye, LayoutGrid, Wrench } from 'lucide-react';
import {
  callPermitResolver,
  enableHostTheme,
  openRovoCopilot,
  subscribePermitChannel,
} from './forgeClient';
import type {
  AppView,
  BootstrapPayload,
  DossierBundle,
  DossierDocTab,
  PermitProject,
  PerspectiveMode,
  ProjectSubTab,
  ReadinessReport,
} from './types';
import { PermitLogo } from './components/PermitLogo';
import { LandingView } from './components/LandingView';
import { TopographicCanvas } from './components/TopographicCanvas';

const loadWorkspaceView = () =>
  import('./components/WorkspaceView').then((m) => ({ default: m.WorkspaceView }));
const loadProjectWorkspaceView = () =>
  import('./components/ProjectWorkspaceView').then((m) => ({ default: m.ProjectWorkspaceView }));

const WorkspaceView = lazy(loadWorkspaceView);
const ProjectWorkspaceView = lazy(loadProjectWorkspaceView);

type ProjectStage = 'ready' | 'analyzing' | 'active' | 'results';

function emitTopoPulse() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('permitflow:topo-pulse', {
        detail: { x: window.innerWidth * 0.5, y: Math.min(260, window.innerHeight * 0.35) },
      }),
    );
  }
}

export const App: React.FC = () => {
  const [view, setView] = useState<AppView>('landing');
  const [perspective, setPerspective] = useState<PerspectiveMode>('contractor');
  const [stage, setStage] = useState<ProjectStage>('ready');
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [subTab, setSubTab] = useState<ProjectSubTab>('gate');
  const [dossierTab, setDossierTab] = useState<DossierDocTab>('letter');

  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{
    kind: 'ok' | 'err' | 'warn';
    text: string;
  } | null>(null);
  const [realtimeEvents, setRealtimeEvents] = useState<string[]>([]);
  const [dossierPreview, setDossierPreview] = useState<DossierBundle | null>(null);

  const [editItemNumber, setEditItemNumber] = useState('4');
  const [editSheets, setEditSheets] = useState('A1,A2');
  const [editNotes, setEditNotes] = useState(
    'Verified 4" ABS drain pipe (34 of 216 units) & 3/4" copper water tee (~30 GPM meter).',
  );

  const [drainSize, setDrainSize] = useState<3 | 4 | 6>(4);
  const [drainSlope, setDrainSlope] = useState(2.0);
  const [waterMeter, setWaterMeter] = useState<'5/8' | '3/4' | '1' | '1.5'>('3/4');
  const [existingDfu, setExistingDfu] = useState(22);
  const [wcCount, setWcCount] = useState(1);
  const [ffe, setFfe] = useState(103.1);
  const [neGrade, setNeGrade] = useState(102.6);
  const [nwGrade, setNwGrade] = useState(102.6);
  const [seGrade, setSeGrade] = useState(102.5);
  const [swGrade, setSwGrade] = useState(102.3);
  const [patioDist, setPatioDist] = useState(3.5);
  const [soffit1Hr, setSoffit1Hr] = useState(true);

  const lastLocalMutationRef = useRef<number>(0);
  const analysisTimersRef = useRef<number[]>([]);

  const round2 = (n: number) => Math.round(n * 100) / 100;

  const navigateView = (nextView: AppView, keepBanner = false) => {
    setView(nextView);
    if (!keepBanner) {
      setBanner(null);
    }
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const clearAnalysisTimers = () => {
    for (const id of analysisTimersRef.current) {
      window.clearTimeout(id);
    }
    analysisTimersRef.current = [];
  };

  const syncFormFields = (boot: BootstrapPayload) => {
    setDrainSize(boot.project.plumbing.existingDrainSizeInches);
    setDrainSlope(round2(boot.project.plumbing.existingDrainSlopePct));
    setWaterMeter(boot.project.plumbing.waterMeterInches);
    setExistingDfu(boot.project.plumbing.existingDfuLoad);
    setWcCount(boot.project.plumbing.aduFixtures.water_closet ?? 1);
    setFfe(round2(boot.project.grading.finishedFloorElevationFt));
    const ne = boot.project.grading.corners.find((c) => c.corner === 'NE');
    const nw = boot.project.grading.corners.find((c) => c.corner === 'NW');
    const se = boot.project.grading.corners.find((c) => c.corner === 'SE');
    const sw = boot.project.grading.corners.find((c) => c.corner === 'SW');
    if (ne) setNeGrade(round2(ne.gradeElevationFt));
    if (nw) setNwGrade(round2(nw.gradeElevationFt));
    if (se) setSeGrade(round2(se.gradeElevationFt));
    if (sw) setSwGrade(round2(sw.gradeElevationFt));
    setPatioDist(round2(boot.project.fire.projectionDistanceToLineFt));
    setSoffit1Hr(boot.project.fire.projectionUnderside1HrRated);
  };

  const loadBootstrap = async (syncInputs = true) => {
    const boot = await callPermitResolver<BootstrapPayload>('getBootstrap', {
      projectId: 'placentia-j25-434',
    });
    setData(boot);
    if (syncInputs) {
      syncFormFields(boot);
    }
    return boot;
  };

  const handleSelectEditItem = (nextItemNumber: string) => {
    setEditItemNumber(nextItemNumber);
    const found = data?.project.corrections.find((c) => c.itemNumber === nextItemNumber);
    if (found) {
      setEditSheets(found.affectedSheets.join(','));
      const isVerified = found.status === 'VERIFIED' || found.status === 'CLOSED';
      setEditNotes(
        isVerified
          ? found.resolutionNotes
          : `Verified ${found.title} on Sheet(s) ${found.affectedSheets.join(', ')} per ${found.citedCodes.join(' / ')}.`,
      );
    }
  };

  useEffect(() => {
    enableHostTheme();
    let unsubscribe: (() => Promise<void>) | null = null;
    loadBootstrap(true)
      .then(async (boot) => {
        if (boot.issueKey && boot.teamworkGraph?.source === 'TEAMWORK_GRAPH') {
          setView('project');
          setStage('active');
        } else {
          // Warm secondary route chunks gently after landing view renders
          const warm = () => {
            void loadWorkspaceView();
            void loadProjectWorkspaceView();
          };
          if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(warm, { timeout: 1500 });
          } else {
            window.setTimeout(warm, 600);
          }
        }
        try {
          unsubscribe = await subscribePermitChannel(
            boot.realtime?.channel ?? 'default',
            boot.realtime?.token ?? null,
            (payload) => {
              const msg =
                typeof payload === 'string'
                  ? payload
                  : `${String(payload.eventType ?? 'EVENT')}: ${String(payload.summary ?? '')}`;
              setRealtimeEvents((prev) => [msg, ...prev].slice(0, 8));
              if (Date.now() - lastLocalMutationRef.current > 1500) {
                loadBootstrap(false).catch(() => undefined);
              }
            },
          );
        } catch {
          // Realtime optional in isolated preview
        }
      })
      .catch((err) => {
        setBanner({ kind: 'err', text: `Failed to load PermitFlow: ${String(err)}` });
      });

    return () => {
      clearAnalysisTimers();
      if (unsubscribe) {
        unsubscribe().catch(() => undefined);
      }
    };
  }, []);

  const handleSeed = async (mode: 'blocked' | 'reconciled') => {
    setBusy(true);
    lastLocalMutationRef.current = Date.now();
    try {
      const res = await callPermitResolver<{ project: PermitProject; readiness: ReadinessReport }>(
        'seedSampleScenario',
        { mode },
      );
      setDossierPreview(null);
      setData((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...res };
        syncFormFields(next);
        return next;
      });
      setBanner({
        kind: mode === 'reconciled' ? 'ok' : 'warn',
        text:
          mode === 'reconciled'
            ? 'Loaded verified Placentia J25-434 fixes (100/100 Ready).'
            : 'Reset to starting state so you can test each fix.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleApplyFieldPackage = async () => {
    setBusy(true);
    lastLocalMutationRef.current = Date.now();
    try {
      const res = await callPermitResolver<{ project: PermitProject; readiness: ReadinessReport }>(
        'applyVerifiedFieldPackage',
        { projectId: data?.project.projectId ?? 'placentia-j25-434' },
      );
      setData((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...res };
        syncFormFields(next);
        return next;
      });
      const dos = await callPermitResolver<{
        published: boolean;
        note: string;
        dossier: DossierBundle;
      }>('publishConfluenceDossier', {
        projectId: data?.project.projectId ?? 'placentia-j25-434',
      });
      setDossierPreview(dos.dossier);
      setBanner({
        kind: 'ok',
        text: `Applied contractor measurements and engineer stamps. Readiness is now ${res.readiness.readinessScore}/100.`,
      });
      emitTopoPulse();
    } finally {
      setBusy(false);
    }
  };

  const handleBindPermitIssue = async () => {
    setBusy(true);
    lastLocalMutationRef.current = Date.now();
    try {
      const res = await callPermitResolver<{ ok: boolean; note: string }>(
        'bindOrCreatePermitIssue',
        { projectId: data?.project.projectId ?? 'placentia-j25-434' },
      );
      await loadBootstrap(false);
      setBanner({ kind: res.ok ? 'ok' : 'warn', text: res.note });
    } finally {
      setBusy(false);
    }
  };

  const handleSpawnSubtasks = async () => {
    setBusy(true);
    try {
      const res = await callPermitResolver<{
        created: Array<{ itemNumber: string; subtaskKey: string }>;
        note: string;
        project?: PermitProject;
      }>('spawnJiraSubtasks', {
        projectId: data?.project.projectId ?? 'placentia-j25-434',
        issueKey: data?.issueKey ?? undefined,
      });
      if (res.project || res.created.length > 0) {
        await loadBootstrap(false);
      }
      setBanner({
        kind: res.created.length > 0 ? 'ok' : 'warn',
        text: res.note,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCorrection = async (customNotes?: string, customSheets?: string[]) => {
    setBusy(true);
    lastLocalMutationRef.current = Date.now();
    try {
      const sheets =
        customSheets ??
        editSheets
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      const res = await callPermitResolver<{
        ok: boolean;
        code?: string;
        error?: string;
        project?: PermitProject;
        readiness?: ReadinessReport;
      }>('updateCorrectionItem', {
        projectId: data?.project.projectId ?? 'placentia-j25-434',
        itemNumber: editItemNumber,
        status: 'VERIFIED',
        resolutionNotes: customNotes ?? editNotes,
        citedSheets: sheets,
      });
      if (!res.ok) {
        const prefix =
          res.code === 'SECURITY_GUARD_REFUSED'
            ? 'Safety Block'
            : res.code === 'INVALID_SHEET_CITATION'
              ? 'Invalid Page'
              : 'Blocked';
        setBanner({
          kind: 'err',
          text: `${prefix}: ${res.error ?? 'Could not save this update.'}`,
        });
        emitTopoPulse();
        await loadBootstrap(false);
      } else if (res.project && res.readiness) {
        setData((prev) =>
          prev ? { ...prev, project: res.project!, readiness: res.readiness! } : prev,
        );
        setBanner({
          kind: 'ok',
          text: `Saved fix for item #${editItemNumber} on sheet(s) ${sheets.join(', ')}.`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCalculators = async () => {
    if (!data) return;
    setBusy(true);
    lastLocalMutationRef.current = Date.now();
    try {
      const nextPlumbing = {
        ...data.project.plumbing,
        existingDrainSizeInches: drainSize,
        existingDrainSlopePct: round2(drainSlope),
        waterMeterInches: waterMeter,
        supplyLineInches: `${waterMeter}"`,
        existingDfuLoad: existingDfu,
        aduFixtures: { ...data.project.plumbing.aduFixtures, water_closet: wcCount },
        utilityRoutingShownOnPlan: true,
        pointOfConnectionShown: true,
      };
      const nextGrading = {
        ...data.project.grading,
        finishedFloorElevationFt: round2(ffe),
        gradingShownOnPlan: true,
        forReferenceOnlyStated: true,
        corners: data.project.grading.corners.map((c) => {
          if (c.corner === 'NE') return { ...c, gradeElevationFt: round2(neGrade) };
          if (c.corner === 'NW') return { ...c, gradeElevationFt: round2(nwGrade) };
          if (c.corner === 'SE') return { ...c, gradeElevationFt: round2(seGrade) };
          if (c.corner === 'SW') return { ...c, gradeElevationFt: round2(swGrade) };
          return c;
        }),
      };
      const nextFire = {
        ...data.project.fire,
        projectionDistanceToLineFt: round2(patioDist),
        projectionUnderside1HrRated: soffit1Hr,
        exteriorWall1HrRated: true,
        undersideAssemblySpec: soffit1Hr
          ? '5/8" Type X gypsum board at 12" O.C.'
          : 'Unrated soffit',
      };
      const res = await callPermitResolver<{ project: PermitProject; readiness: ReadinessReport }>(
        'updateEngineeringSpecs',
        {
          projectId: data.project.projectId,
          plumbing: nextPlumbing,
          grading: nextGrading,
          fire: nextFire,
        },
      );
      setData((prev) => (prev ? { ...prev, ...res } : prev));
      setBanner({
        kind: res.readiness.canResubmit ? 'ok' : 'warn',
        text: `Saved updated measurements. Readiness score: ${res.readiness.readinessScore}/100.`,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleTamperDrill = async () => {
    setBusy(true);
    try {
      const res = await callPermitResolver<{ intact: boolean; brokenAtSeq?: number }>(
        'simulateTamperCheck',
        { projectId: data?.project.projectId ?? 'placentia-j25-434' },
      );
      setBanner({
        kind: res.intact ? 'ok' : 'err',
        text: res.intact
          ? 'Change history verified and intact.'
          : `Change test caught an unauthorized edit at entry #${res.brokenAtSeq}. Your saved records remain safe.`,
      });
      emitTopoPulse();
    } finally {
      setBusy(false);
    }
  };

  const handlePublishDossier = async (options?: { silent?: boolean }) => {
    const silent = options?.silent === true;
    setBusy(true);
    try {
      const res = await callPermitResolver<{
        published: boolean;
        note: string;
        dossier: DossierBundle;
      }>('publishConfluenceDossier', {
        projectId: data?.project.projectId ?? 'placentia-j25-434',
      });
      setDossierPreview(res.dossier);
      if (!silent) {
        const stamp = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        setBanner({ kind: res.published ? 'ok' : 'warn', text: `${res.note} [${stamp}]` });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAskRovo = async () => {
    try {
      const res = await openRovoCopilot(data?.project.permitNumber ?? 'J25-434');
      if (!res.ok && res.note) {
        setBanner({ kind: 'warn', text: res.note });
      }
    } catch (err) {
      setBanner({ kind: 'warn', text: `Rovo drawer note: ${String(err)}` });
    }
  };

  const handleOpenShowcase = async (targetPerspective: PerspectiveMode) => {
    setPerspective(targetPerspective);
    navigateView('project', true);
    setBusy(true);
    try {
      // Preserve bound Jira issue + spawned sub-tasks when reconciling showcase
      const res = await callPermitResolver<{ project: PermitProject; readiness: ReadinessReport }>(
        'applyVerifiedFieldPackage',
        { projectId: data?.project.projectId ?? 'placentia-j25-434' },
      );
      setData((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...res };
        syncFormFields(next);
        return next;
      });
      const dos = await callPermitResolver<{
        published: boolean;
        note: string;
        dossier: DossierBundle;
      }>('publishConfluenceDossier', {
        projectId: res.project.projectId,
      });
      setDossierPreview(dos.dossier);
      setStage('results');
      setBanner({
        kind: 'ok',
        text: `Loaded finished demo for ${res.project.permitNumber} (${res.readiness.readinessScore}/100 Ready).`,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleOpenDossierNav = async () => {
    if (view === 'project') {
      navigateView('project');
      setStage('results');
      await handlePublishDossier({ silent: true });
      return;
    }
    await handleOpenShowcase(perspective);
  };

  const handleRunLive = async (targetPerspective: PerspectiveMode) => {
    setPerspective(targetPerspective);
    navigateView('project', true);
    await handleSeed('blocked');
    setStage('ready');
  };

  const handleStartAnimatedAnalysis = () => {
    clearAnalysisTimers();
    setStage('analyzing');
    setPhaseIndex(0);
    analysisTimersRef.current = [
      window.setTimeout(() => setPhaseIndex(1), 420),
      window.setTimeout(() => setPhaseIndex(2), 840),
      window.setTimeout(() => setPhaseIndex(3), 1260),
      window.setTimeout(() => {
        setStage('active');
        setSubTab('gate');
      }, 1700),
    ];
  };

  const handleDownloadBundle = () => {
    if (!dossierPreview) return;
    const filename = `PermitFlow-${data?.project.permitNumber ?? 'J25-434'}-Resubmittal-Dossier.md`;
    const combined = [
      dossierPreview.responseLetterMd,
      '\n\n---\n\n',
      dossierPreview.professionalScopeMd,
      '\n\n---\n\n',
      dossierPreview.correctionsReportMd,
    ].join('');
    const blob = new Blob([combined], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setBanner({ kind: 'ok', text: `Downloaded ${filename} bundle.` });
  };

  const handleDownloadAttestation = () => {
    if (!dossierPreview?.attestation) return;
    const filename = `PermitFlow-${data?.project.permitNumber ?? 'J25-434'}-Attestation.json`;
    const blob = new Blob([JSON.stringify(dossierPreview.attestation, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setBanner({ kind: 'ok', text: `Downloaded signed proof ${filename}.` });
  };

  if (!data) {
    return (
      <div className="bg-permitflow-gradient bg-topo-lines">
        <div className="cb-loading-shell">
          <PermitLogo subtitle="Forge Workspace" />
          <p className="cb-body-muted">Loading your permit workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-permitflow-gradient bg-topo-lines">
      <TopographicCanvas />
      <a href="#main-content" className="visually-hidden skip-link">
        Skip to main content
      </a>

      {/* Glassmorphic Top Header */}
      <header className="cb-navbar">
        <div className="cb-navbar-inner">
          <button
            type="button"
            className="cb-brand-btn"
            onClick={() => navigateView('landing')}
          >
            <PermitLogo subtitle="Atlassian Forge" />
          </button>

          <nav aria-label="Primary" className="cb-nav-links">
            <button
              type="button"
              className={`cb-nav-item ${view === 'landing' ? 'active' : ''}`}
              onClick={() => navigateView('landing')}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>Home</span>
            </button>
            <button
              type="button"
              className={`cb-nav-item ${view === 'workspace' ? 'active' : ''}`}
              onClick={() => navigateView('workspace')}
            >
              <LayoutGrid size={15} aria-hidden="true" />
              <span>Choose Role</span>
            </button>
            <button
              type="button"
              className={`cb-nav-item ${
                view === 'project' && stage !== 'results' ? 'active' : ''
              }`}
              onClick={() => {
                navigateView('project');
                if (stage === 'results') setStage('active');
              }}
            >
              <Wrench size={15} aria-hidden="true" />
              <span>Permit Check ({data.readiness.readinessScore}/100)</span>
            </button>
            <button
              type="button"
              className={`cb-nav-item ${
                view === 'project' && stage === 'results' ? 'active' : ''
              }`}
              onClick={handleOpenDossierNav}
            >
              <Eye size={15} aria-hidden="true" />
              <span>Final Packet</span>
            </button>
          </nav>

          <div className="cb-nav-cta">
            <span
              className={`cb-badge ${
                data.readiness.canResubmit ? 'cb-badge-moss' : 'cb-badge-soil'
              }`}
            >
              {data.issueKey ? `Jira: ${data.issueKey}` : data.project.permitNumber}
            </span>
            <button
              type="button"
              className="cb-btn cb-btn-primary cb-btn-sm"
              onClick={() => navigateView('workspace')}
            >
              Try Demo
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="cb-main" tabIndex={-1}>
        {banner && (
          <div
            role={banner.kind === 'err' ? 'alert' : 'status'}
            aria-live={banner.kind === 'err' ? 'assertive' : 'polite'}
            className={`cb-banner cb-banner-${banner.kind}`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              className="cb-banner-close"
              aria-label="Dismiss notification"
              onClick={() => setBanner(null)}
            >
              &times;
            </button>
          </div>
        )}

        {view === 'landing' && (
          <LandingView
            data={data}
            onEnterWorkspace={() => navigateView('workspace')}
            onRunLiveDemo={() => handleRunLive('contractor')}
            onOpenShowcaseResults={() => handleOpenShowcase('contractor')}
          />
        )}

        {view === 'workspace' && (
          <Suspense fallback={<div className="cb-loading-shell"><p className="cb-body-muted">Loading roles...</p></div>}>
            <WorkspaceView
              data={data}
              busy={busy}
              onShowcase={handleOpenShowcase}
              onRunLive={handleRunLive}
              onOpenProjectDirect={() => {
                navigateView('project');
                setStage('active');
              }}
            />
          </Suspense>
        )}

        {view === 'project' && (
          <Suspense fallback={<div className="cb-loading-shell"><p className="cb-body-muted">Loading workspace...</p></div>}>
            <ProjectWorkspaceView
              data={data}
              perspective={perspective}
              stage={stage}
              subTab={subTab}
              dossierTab={dossierTab}
              dossierPreview={dossierPreview}
              realtimeEvents={realtimeEvents}
              busy={busy}
              banner={banner}
              editItemNumber={editItemNumber}
              editSheets={editSheets}
              editNotes={editNotes}
              drainSize={drainSize}
              drainSlope={drainSlope}
              waterMeter={waterMeter}
              existingDfu={existingDfu}
              wcCount={wcCount}
              ffe={ffe}
              neGrade={neGrade}
              nwGrade={nwGrade}
              seGrade={seGrade}
              swGrade={swGrade}
              patioDist={patioDist}
              soffit1Hr={soffit1Hr}
              phaseIndex={phaseIndex}
              onBackToWorkspace={() => navigateView('workspace')}
              onSetStage={(nextStage) => {
                setBanner(null);
                setStage(nextStage);
              }}
              onSetSubTab={setSubTab}
              onSetDossierTab={setDossierTab}
              onSelectEditItem={handleSelectEditItem}
              onChangeEditSheets={setEditSheets}
              onChangeEditNotes={setEditNotes}
              onChangeDrainSize={setDrainSize}
              onChangeDrainSlope={setDrainSlope}
              onChangeWaterMeter={setWaterMeter}
              onChangeExistingDfu={setExistingDfu}
              onChangeWcCount={setWcCount}
              onChangeFfe={setFfe}
              onChangeNeGrade={setNeGrade}
              onChangeNwGrade={setNwGrade}
              onChangeSeGrade={setSeGrade}
              onChangeSwGrade={setSwGrade}
              onChangePatioDist={setPatioDist}
              onChangeSoffit1Hr={setSoffit1Hr}
              onStartAnimatedAnalysis={handleStartAnimatedAnalysis}
              onApplyFieldPackage={handleApplyFieldPackage}
              onSeed={handleSeed}
              onBindPermitIssue={handleBindPermitIssue}
              onSpawnSubtasks={handleSpawnSubtasks}
              onAskRovo={handleAskRovo}
              onSaveCorrection={handleSaveCorrection}
              onSaveCalculators={handleSaveCalculators}
              onTamperDrill={handleTamperDrill}
              onPublishDossier={() => void handlePublishDossier()}
              onDownloadBundle={handleDownloadBundle}
              onDownloadAttestation={handleDownloadAttestation}
            />
          </Suspense>
        )}
      </main>

      <footer className="cb-footer">
        <p>
          <strong>PermitFlow</strong> &middot; Built by <strong>Aarush Bharti</strong> for
          Atlassian Codegeist 2026 &middot; Powered by Jira, Confluence &amp; Rovo
        </p>
        <p className="cb-meta-sub">
          Source:{' '}
          <a
            href="https://github.com/Aarush-bigO/-Permitflow"
            target="_blank"
            rel="noopener noreferrer"
          >
            github.com/Aarush-bigO/-Permitflow
          </a>{' '}
          &middot;{' '}
          <a
            href="https://github.com/Aarush-bigO/-Permitflow/blob/main/LICENSE"
            target="_blank"
            rel="noopener noreferrer"
          >
            MIT License
          </a>
        </p>
      </footer>
    </div>
  );
};
