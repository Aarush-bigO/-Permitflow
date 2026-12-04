import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Cpu,
  Database,
  Eye,
  FileText,
  GitBranch,
  Info,
  Landmark,
  Play,
  Search,
  ShieldCheck,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import type { BootstrapPayload, SheetEntry } from '../types';

const ArchitectureInfoDialog = lazy(() =>
  import('./ArchitectureInfoDialog').then((m) => ({ default: m.ArchitectureInfoDialog })),
);
const SheetInspectorDialog = lazy(() =>
  import('./SheetInspectorDialog').then((m) => ({ default: m.SheetInspectorDialog })),
);

interface LandingViewProps {
  data: BootstrapPayload;
  onEnterWorkspace: () => void;
  onRunLiveDemo: () => void;
  onOpenShowcaseResults: () => void;
}

const LOOP_STAGES = [
  { id: 0, label: '1. Reading sheets' },
  { id: 1, label: '2. Checking code' },
  { id: 2, label: '3. Drafting findings' },
  { id: 3, label: '4. Jira & Round 2' },
] as const;

export const LandingView: React.FC<LandingViewProps> = ({
  data,
  onEnterWorkspace,
  onRunLiveDemo,
  onOpenShowcaseResults,
}) => {
  const { project, readiness } = data;
  const [loopStage, setLoopStage] = useState<number>(2);
  const [manualOverride, setManualOverride] = useState(false);
  const [loopHovered, setLoopHovered] = useState(false);
  const [promotedFlag, setPromotedFlag] = useState(true);
  const [inspectedSheetId, setInspectedSheetId] = useState<string | null>(null);
  const [sheetModalLoaded, setSheetModalLoaded] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoModalLoaded, setInfoModalLoaded] = useState(false);

  const openSheet = (id: string) => {
    setSheetModalLoaded(true);
    setInspectedSheetId(id);
  };

  const openInfo = () => {
    setInfoModalLoaded(true);
    setInfoOpen(true);
  };
  const scrubRef = useRef<HTMLElement | null>(null);
  const inspectedSheet: SheetEntry | null = inspectedSheetId
    ? project.sheets.find((s) => s.sheetId === inspectedSheetId) ?? null
    : null;

  // Scroll-linked subtle progress indicator driving the 4-stage inspection loop
  useEffect(() => {
    const el = scrubRef.current;
    if (!el || manualOverride || loopHovered || infoOpen || inspectedSheetId !== null) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const progress = Math.max(0, Math.min(1, (vh * 0.72 - rect.top) / (vh * 0.95)));
        el.style.setProperty('--marketing-progress', progress.toFixed(4));
        const nextStage = progress < 0.25 ? 0 : progress < 0.5 ? 1 : progress < 0.78 ? 2 : 3;
        setLoopStage(nextStage);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [manualOverride, loopHovered, infoOpen, inspectedSheetId]);

  const selectStage = (idx: number) => {
    setManualOverride(true);
    setLoopStage(idx);
  };

  return (
    <div className="cb-landing">
      {/* Hero */}
      <section className="cb-hero animate-fade-up">
        <p className="cb-eyebrow">Home &amp; ADU Permit Review</p>
        <h1 className="heading-display cb-hero-title">
          Get ADU Permits{' '}
          <span className="cb-text-moss">Approved Faster</span>
        </h1>
        <p className="cb-hero-lead">
          Check plumbing, yard slopes, and fire safety rules before you apply so your permit
          passes inside Jira.
        </p>

        <div className="cb-hero-metrics">
          <span>
            <strong>41</strong> local rule guides
          </span>
          <span className="cb-sep" aria-hidden="true">
            |
          </span>
          <span>
            <strong>3</strong> automatic math checks
          </span>
          <span className="cb-sep" aria-hidden="true">
            |
          </span>
          <span>
            <strong>15</strong> plan sheets verified
          </span>
        </div>

        <div className="cb-cta-row">
          <button
            type="button"
            className="cb-btn cb-btn-primary cb-btn-ledge cb-btn-lg"
            onClick={onEnterWorkspace}
          >
            <Play size={16} aria-hidden="true" />
            Try It Live
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-outline cb-btn-squeeze cb-btn-lg"
            onClick={() => {
              scrubRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            See Demo Loop
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-outline cb-btn-squeeze cb-btn-lg"
            aria-label="Learn how PermitFlow works in plain English"
            onClick={openInfo}
          >
            <Info size={16} aria-hidden="true" />
            How It Works
          </button>
          <a
            href="https://github.com/Aarush-bigO/-Permitflow"
            target="_blank"
            rel="noopener noreferrer"
            className="cb-btn cb-btn-outline cb-btn-squeeze cb-btn-lg"
          >
            <GitBranch size={16} aria-hidden="true" />
            GitHub
          </a>
        </div>
      </section>

      {/* Hero ADU Miniature Centerpiece */}
      <section className="cb-miniature-stage animate-fade-up stagger-1" aria-label="ADU architectural showcase">
        <img
          src="./images/adu/adu-modern-exterior.png"
          alt="Isometric concrete and glass Accessory Dwelling Unit miniature on soil platform"
          width={420}
          height={420}
          fetchPriority="high"
          className="cb-hero-img"
        />
      </section>

      {/* Interactive 4-Stage Plan-Check Loop */}
      <section
        id="loop-showcase"
        ref={scrubRef}
        className="cb-section cb-section-narrow animate-fade-up stagger-2"
      >
        <h2 className="heading-section cb-center">
          Hundreds of pages. Checked in seconds.
        </h2>
        <p className="cb-section-lead cb-center">
          Follow Placentia Permit <strong>{project.permitNumber}</strong> ({project.address})
          from city notes to ready for approval.
        </p>

        <article
          className="cb-card cb-loop-card"
          onMouseEnter={() => setLoopHovered(true)}
          onMouseLeave={() => setLoopHovered(false)}
        >
          <div className="cb-loop-header">
            <div>
              <h3 className="heading-card">
                600 sq ft ADU + Covered Patio [{project.city} &middot; {project.permitNumber}]
              </h3>
              <p className="cb-meta-sub">
                Interactive 4-step review &middot; {project.sheets.length} plan sheets
              </p>
            </div>
            <div className="cb-loop-stages" role="tablist" aria-label="Plan check workflow stages">
              {LOOP_STAGES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={loopStage === st.id}
                  className={`cb-stage-pill ${loopStage === st.id ? 'active' : ''}`}
                  onClick={() => selectStage(st.id)}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {loopStage === 0 && (
            <div className="cb-loop-panel">
              <div className="cb-sheet-tabs-row">
                {[
                  { id: 'A1', label: 'A1 Site Plan' },
                  { id: 'A2', label: 'A2 Floor Plan' },
                  { id: 'A3', label: 'A3 Elevations' },
                  { id: 'S1', label: 'S1 Framing' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className="cb-sheet-chip"
                    onClick={() => openSheet(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
                <span className="cb-meta-sub cb-ml-auto">Click any sheet &middot; 15 indexed</span>
              </div>
              <div className="cb-dashed-intake">
                <FileText size={26} className="cb-text-moss" aria-hidden="true" />
                <p className="cb-meta-strong">Builder plans uploaded &middot; 15 sheets &middot; PDF</p>
                <p className="cb-meta-sub">
                  2nd-Review-Corrections-1232-Jefferson-St-Placentia.pdf + Binder-1232-N-Jefferson.pdf
                </p>
              </div>
            </div>
          )}

          {loopStage === 1 && (
            <div className="cb-loop-panel cb-loop-grid">
              <div className="cb-wireframe-box">
                <svg
                  viewBox="0 0 420 260"
                  role="img"
                  aria-label="Property setback, pipe, and yard slope diagram for Placentia J25-434"
                  className="cb-wireframe-svg"
                >
                  <rect x="10" y="10" width="400" height="240" rx="6" fill="none" stroke="#c6d9c0" strokeWidth="1.2" />
                  <line x1="26" y1="226" x2="340" y2="226" stroke="#c6d9c0" strokeWidth="1" strokeDasharray="3 3" />
                  <text x="180" y="241" fontSize="9.5" textAnchor="middle" fill="#64748b" fontFamily="monospace">
                    PLUMBING &middot; YARD SLOPE &middot; FIRE CHECK
                  </text>
                  <rect x="44" y="42" width="210" height="150" fill="rgba(45,106,79,0.08)" stroke="#2e6b50" strokeWidth="1.5" />
                  <text x="64" y="88" fontSize="10.5" fontWeight="700" fill="#1c1917">
                    600 SQ FT DETACHED ADU
                  </text>
                  <text x="64" y="110" fontSize="9.5" fill="#2e6b50" fontFamily="monospace">
                    Height: 14.5 ft (&le; 16 ft max)
                  </text>
                  <text x="64" y="128" fontSize="9.5" fill="#2e6b50" fontFamily="monospace">
                    Drain Load: 22 + 12 = 34 units
                  </text>
                  <text x="64" y="146" fontSize="9.5" fill="#dc2626" fontFamily="monospace">
                    SE Corner Drop: -0.6&quot; (&lt; +2.4&quot;)
                  </text>
                  <rect x="254" y="64" width="66" height="92" fill="rgba(242,139,110,0.12)" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="4 2" />
                  <text x="287" y="105" textAnchor="middle" fontSize="9" fontWeight="700" fill="#991b1b">
                    PATIO
                  </text>
                  <text x="287" y="118" textAnchor="middle" fontSize="8" fill="#991b1b">
                    3.5 ft (&lt;5&apos;)
                  </text>
                </svg>
              </div>

              <div className="cb-findings-stack">
                <div className="cb-finding-row cb-finding-fail">
                  <span className="cb-pin-badge cb-pin-fail">PIPE</span>
                  <div className="cb-finding-text">
                    <strong>Drain pipe: 34 / 42 units on 3&quot; line</strong>
                    <span>Confirm 4&quot; drain pipe and 3/4&quot; water meter size</span>
                  </div>
                  <span className="cb-badge cb-badge-coral">Blocked</span>
                </div>
                <div className="cb-finding-row cb-finding-fail">
                  <span className="cb-pin-badge cb-pin-fail">YARD</span>
                  <div className="cb-finding-text">
                    <strong>Yard slope: SE corner drains toward home</strong>
                    <span>Yard must slope away from foundation (2% paved, 5% soil)</span>
                  </div>
                  <span className="cb-badge cb-badge-coral">Blocked</span>
                </div>
                <div className="cb-finding-row cb-finding-warn">
                  <span className="cb-pin-badge cb-pin-warn">FIRE</span>
                  <div className="cb-finding-text">
                    <strong>Patio roof sits 3.5 ft from property line</strong>
                    <span>Needs a 1-hour fire-rated ceiling under the patio roof</span>
                  </div>
                  <span className="cb-badge cb-badge-soil">Check</span>
                </div>
                <div className="cb-finding-row cb-finding-pass">
                  <span className="cb-pin-badge cb-pin-pass">LAW</span>
                  <div className="cb-finding-text">
                    <strong>California State ADU Rules</strong>
                    <span>Impact fees waived (&le;750 sq ft) &middot; 4 ft setbacks OK</span>
                  </div>
                  <span className="cb-badge cb-badge-moss">Pass</span>
                </div>
              </div>
            </div>
          )}

          {loopStage === 2 && (
            <div className="cb-loop-panel cb-loop-grid">
              {/* Architectural CAD Wireframe SVG */}
              <div className="cb-wireframe-box">
                <svg
                  viewBox="0 0 420 260"
                  role="img"
                  aria-label="Architectural site and ADU findings pin map for Placentia J25-434"
                  className="cb-wireframe-svg"
                >
                  <rect x="10" y="10" width="400" height="240" rx="6" fill="none" stroke="#c6d9c0" strokeWidth="1.2" />
                  <line x1="26" y1="226" x2="340" y2="226" stroke="#c6d9c0" strokeWidth="1" strokeDasharray="3 3" />
                  <text x="180" y="241" fontSize="9.5" textAnchor="middle" fill="#64748b" fontFamily="monospace">
                    42&apos;-0&quot; OVERALL PARCEL REAR YARD (4&apos; MIN SETBACK)
                  </text>

                  {/* ADU Main Floorplan */}
                  <rect x="44" y="42" width="210" height="150" fill="rgba(45,106,79,0.05)" stroke="#1c1917" strokeOpacity="0.6" strokeWidth="1.5" />
                  <line x1="146" y1="42" x2="146" y2="192" stroke="#1c1917" strokeOpacity="0.32" strokeWidth="1.2" />
                  <line x1="146" y1="115" x2="254" y2="115" stroke="#1c1917" strokeOpacity="0.32" strokeWidth="1.2" />
                  <text x="64" y="88" fontSize="10" fontWeight="700" fill="#1c1917">
                    LIVING / KITCHEN
                  </text>
                  <text x="166" y="82" fontSize="9.5" fontWeight="700" fill="#1c1917">
                    BEDROOM
                  </text>
                  <text x="168" y="154" fontSize="9.5" fontWeight="700" fill="#1c1917">
                    BATH (12 UNITS)
                  </text>

                  {/* Patio overhang */}
                  <rect x="254" y="64" width="66" height="92" fill="rgba(242,139,110,0.12)" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="4 2" />
                  <text x="287" y="105" textAnchor="middle" fontSize="9" fontWeight="700" fill="#991b1b">
                    6&apos;x4&apos; PATIO
                  </text>
                  <text x="287" y="118" textAnchor="middle" fontSize="8" fill="#991b1b">
                    &lt;5&apos; prop line
                  </text>

                  {/* Interactive Pins */}
                  <g transform="translate(290, 74)">
                    <circle cx="0" cy="0" r="10" fill="#dc2626" />
                    <text x="0" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                      1
                    </text>
                  </g>
                  <g transform="translate(198, 172)">
                    <circle cx="0" cy="0" r="10" fill={promotedFlag ? '#dc2626' : '#d97706'} />
                    <text x="0" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                      2
                    </text>
                  </g>
                  <g transform="translate(36, 56)">
                    <circle cx="0" cy="0" r="10" fill="#2d6a4f" />
                    <text x="0" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                      3
                    </text>
                  </g>

                  {/* Title block */}
                  <rect x="330" y="190" width="72" height="52" fill="#f8f5ef" stroke="#8b6914" strokeWidth="1" />
                  <text x="366" y="212" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1c1917" fontFamily="monospace">
                    A-1 / A-3
                  </text>
                  <text x="366" y="229" textAnchor="middle" fontSize="8" fill="#5c6676">
                    REV 1
                  </text>
                </svg>
              </div>

              {/* Color-coded Fail / Flag / Pass findings */}
              <div className="cb-findings-stack">
                <div className="cb-finding-row cb-finding-fail">
                  <span className="cb-pin-badge cb-pin-fail">1</span>
                  <div className="cb-finding-text">
                    <strong>Patio fire ceiling &amp; bolt details missing</strong>
                    <span>Fire &amp; Structural rules &middot; Sheets A3, S3</span>
                  </div>
                  <span className="cb-badge cb-badge-coral">Correction</span>
                </div>

                <div className="cb-finding-row cb-finding-warn">
                  <span className="cb-pin-badge cb-pin-warn">2</span>
                  <div className="cb-finding-text">
                    <strong>3&quot; sewer pipe &amp; 5/8&quot; water meter sizing check</strong>
                    <span>Sheet A1 &middot; 34 / 42 drain units (81% full)</span>
                  </div>
                  <button
                    type="button"
                    className={`cb-badge ${promotedFlag ? 'cb-badge-coral' : 'cb-badge-soil'}`}
                    onClick={() => setPromotedFlag((p) => !p)}
                  >
                    {promotedFlag ? 'Flagged' : 'Needs Review'}
                  </button>
                </div>

                <div className="cb-finding-row cb-finding-pass">
                  <span className="cb-pin-badge cb-pin-pass">3</span>
                  <div className="cb-finding-text">
                    <strong>Small ADU (&le;750 sq ft) &amp; 4&apos; yard setback</strong>
                    <span>California ADU Law &middot; Impact fees waived</span>
                  </div>
                  <span className="cb-badge cb-badge-moss">Pass</span>
                </div>

                <div className="cb-finding-row cb-finding-fail">
                  <span className="cb-pin-badge cb-pin-fail">4</span>
                  <div className="cb-finding-text">
                    <strong>SE yard slopes toward house (-0.6&quot;)</strong>
                    <span>Sheet A1 &middot; Needs slope draining away from walls</span>
                  </div>
                  <span className="cb-badge cb-badge-coral">Correction</span>
                </div>
              </div>
            </div>
          )}

          {loopStage === 3 && (
            <div className="cb-loop-panel cb-grid-2">
              <div className="cb-round-card">
                <div className="cb-step-head cb-mb-3">
                  <strong className="cb-meta-strong">City of Placentia Building Division</strong>
                  <span className="cb-badge cb-badge-moss">Round 2</span>
                </div>
                <p className="cb-body-muted">
                  All checks pass with <code>100/100</code> readiness and zero remaining issues. Jira
                  automatically unlocks <strong>Ready to Resubmit</strong>.
                </p>
                <div className="cb-status-chip cb-chip-moss cb-mt-2">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Ready to Share on Confluence &middot; Verified History</span>
                </div>
              </div>

              <div className="cb-round-card">
                <div className="cb-step-head cb-mb-3">
                  <strong className="cb-meta-strong">What PermitFlow Verified</strong>
                  <span className="cb-badge cb-badge-outline">Ready for Round 2</span>
                </div>
                <ul className="cb-plain-list">
                  <li>
                    <CheckCircle2 size={13} className="cb-text-moss" aria-hidden="true" /> 4&quot;
                    drain &amp; water line sizing confirmed on <strong>Sheet A1</strong>
                  </li>
                  <li>
                    <CheckCircle2 size={13} className="cb-text-moss" aria-hidden="true" /> 1-hour
                    fire-safe patio ceiling detail added on <strong>Sheet A3</strong>
                  </li>
                  <li>
                    <CheckCircle2 size={13} className="cb-text-moss" aria-hidden="true" /> Patio
                    posts &amp; wind safety calcs signed on <strong>Sheets S1 / S3</strong>
                  </li>
                </ul>
              </div>
            </div>
          )}

          <div className="cb-loop-footer">
            <span>
              15 plan sheets &middot; 10 city items checked &middot; Every fix verified against real
              drawings
            </span>
          </div>
        </article>
      </section>

      {/* Interactive Live Scenario Theatre */}
      <section id="demo" className="cb-section cb-section-narrow">
        <div className="cb-card cb-theatre-card">
          <div className="cb-theatre-grid">
            <div className="cb-theatre-visual">
              <img
                src="./images/adu/adu-interior-cutaway.png"
                alt="Isometric ADU floor plan cutaway showing plumbing, bath, kitchen, and structural framing"
                width={240}
                height={240}
                loading="lazy"
                decoding="async"
                className="cb-cutaway-img"
              />
            </div>
            <div className="cb-theatre-body">
              <div className="cb-badge-row">
                <span className="cb-badge cb-badge-moss">
                  {project.permitNumber} &middot; Cycle {project.reviewCycle}
                </span>
                <span
                  className={`cb-badge ${
                    readiness.canResubmit ? 'cb-badge-moss' : 'cb-badge-coral'
                  }`}
                >
                  {readiness.canResubmit
                    ? `READY (${readiness.readinessScore}/100)`
                    : `${readiness.blockerCount} OPEN BLOCKERS (${readiness.readinessScore}/100)`}
                </span>
              </div>
              <h2 className="heading-card">
                Placentia ADU Plan Check Example
              </h2>
              <p className="cb-body-muted">
                {readiness.canResubmit ? (
                  <>
                    Pipe sizes ({readiness.plumbing.totalDfu}/{readiness.plumbing.drainCapacityDfu}{' '}
                    units), yard slope (+{readiness.grading.minStepDownInches}&quot; drop), and
                    patio fire safety all pass and are ready to share.
                  </>
                ) : (
                  <>
                    Inspect undersized 3&quot; sewer line ({readiness.plumbing.totalDfu}/
                    {readiness.plumbing.drainCapacityDfu} units), backward slope (
                    {readiness.grading.minStepDownInches}&quot;), and unrated patio ceiling.
                  </>
                )}
              </p>
              <div className="cb-theatre-actions">
                <button
                  type="button"
                  className="cb-btn cb-btn-primary cb-btn-ledge"
                  onClick={onRunLiveDemo}
                >
                  <Play size={14} aria-hidden="true" />
                  Try Live Workspace
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-outline cb-btn-squeeze"
                  onClick={onOpenShowcaseResults}
                >
                  <Eye size={14} aria-hidden="true" />
                  View Ready Packet
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* One Plan Set, Two Timelines Visual Comparison */}
      <section className="cb-section cb-section-narrow">
        <h2 className="heading-section cb-center">One Plan Set, Two Timelines</h2>
        <p className="cb-section-lead cb-center">
          Catch missing notes and math errors before you apply instead of waiting months at city
          hall.
        </p>

        <article className="cb-card cb-timeline-card">
          <div className="cb-timeline-track">
            <div className="cb-track-label cb-text-coral">AT THE COUNTER TODAY</div>
            <div className="cb-track-nodes">
              <div className="cb-t-node cb-t-fail">1st Application (Week 1)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-fail">Returned with Fixes (Mo 3)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-fail">Missing Stamp / Slope (Mo 5)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-fail">Approved ~ Month 6</div>
            </div>
          </div>

          <div className="cb-timeline-track cb-mt-3">
            <div className="cb-track-label cb-text-moss">WITH PERMITFLOW PRE-CHECK</div>
            <div className="cb-track-nodes">
              <div className="cb-t-node cb-t-pass">Instant Code Check (&lt;1s)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-pass">All Checks Passed (100/100)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-pass">Smooth Approval (Mo 1 to 2)</div>
            </div>
          </div>
        </article>
      </section>

      {/* Built for Both Sides */}
      <section className="cb-section cb-section-narrow">
        <div className="cb-grid-2">
          <article className="cb-card cb-border-moss">
            <div className="cb-icon-title">
              <Wrench size={18} className="cb-text-moss" aria-hidden="true" />
              <h3 className="heading-card">Builders &amp; Contractors</h3>
            </div>
            <p className="cb-body-muted">
              Double-check field measurements, assign team tasks in Jira, and prepare a clean city
              reply letter.
            </p>
          </article>
          <article className="cb-card cb-border-soil">
            <div className="cb-icon-title">
              <Landmark size={18} className="cb-text-soil" aria-hidden="true" />
              <h3 className="heading-card">City Plan Reviewers</h3>
            </div>
            <p className="cb-body-muted">
              Check pipe capacity, drainage slopes, fire details, and edit history in one clear
              screen.
            </p>
          </article>
        </div>
      </section>

      {/* Core Platform Capabilities */}
      <section className="cb-section cb-section-narrow">
        <div className="cb-grid-3">
          <article className="cb-card">
            <Cpu size={20} className="cb-text-moss" aria-hidden="true" />
            <h3 className="heading-card">Real Math, Zero Guessing</h3>
            <p className="cb-body-muted">
              Pipe sizes, yard slopes, and fire spacing use real building formulas, never AI
              guesswork.
            </p>
          </article>
          <article className="cb-card">
            <ShieldCheck size={20} className="cb-text-moss" aria-hidden="true" />
            <h3 className="heading-card">Built-In Approval Lock</h3>
            <p className="cb-body-muted">
              Keeps your Jira task locked until every drawing note, slope check, and stamp reaches
              100/100.
            </p>
          </article>
          <article className="cb-card">
            <Database size={20} className="cb-text-moss" aria-hidden="true" />
            <h3 className="heading-card">100% Inside Atlassian</h3>
            <p className="cb-body-muted">
              Runs right inside Jira, Confluence, and Rovo with no external servers or extra AI fees.
            </p>
          </article>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="cb-section cb-section-narrow">
        <div className="cb-stats-4">
          <div>
            <TrendingUp size={20} className="cb-text-moss cb-stat-icon" aria-hidden="true" />
            <p className="cb-stat-num">429,503</p>
            <p className="cb-stat-label">CA ADU permits since 2018</p>
          </div>
          <div>
            <AlertTriangle size={20} className="cb-text-coral cb-stat-icon" aria-hidden="true" />
            <p className="cb-stat-num">90%+</p>
            <p className="cb-stat-label">get sent back for fixes</p>
          </div>
          <div>
            <Search size={20} className="cb-text-soil cb-stat-icon" aria-hidden="true" />
            <p className="cb-stat-num">24 / 24</p>
            <p className="cb-stat-label">verified safety checks</p>
          </div>
          <div>
            <Compass size={20} className="cb-text-moss cb-stat-icon" aria-hidden="true" />
            <p className="cb-stat-num">100% Private</p>
            <p className="cb-stat-label">zero outside data sharing</p>
          </div>
        </div>
      </section>

      {sheetModalLoaded && (
        <Suspense fallback={null}>
          <SheetInspectorDialog
            sheet={inspectedSheet}
            corrections={project.corrections}
            allSheets={project.sheets}
            onClose={() => setInspectedSheetId(null)}
            onSelectSheet={setInspectedSheetId}
          />
        </Suspense>
      )}

      {infoModalLoaded && (
        <Suspense fallback={null}>
          <ArchitectureInfoDialog
            open={infoOpen}
            onClose={() => setInfoOpen(false)}
            onTryLive={onEnterWorkspace}
          />
        </Suspense>
      )}
    </div>
  );
};
