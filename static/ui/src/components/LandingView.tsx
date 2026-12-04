import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Database,
  Eye,
  FileText,
  GitBranch,
  Globe,
  Landmark,
  Layers,
  Play,
  Radio,
  Search,
  Server,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import type { BootstrapPayload, SheetEntry } from '../types';
import { SheetInspectorDialog } from './SheetInspectorDialog';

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
  const scrubRef = useRef<HTMLElement | null>(null);
  const inspectedSheet: SheetEntry | null = inspectedSheetId
    ? project.sheets.find((s) => s.sheetId === inspectedSheetId) ?? null
    : null;

  // Scroll-linked subtle progress indicator driving the 4-stage inspection loop
  useEffect(() => {
    const el = scrubRef.current;
    if (!el || manualOverride || loopHovered) return;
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
  }, [manualOverride, loopHovered]);

  const selectStage = (idx: number) => {
    setManualOverride(true);
    setLoopStage(idx);
  };

  return (
    <div className="cb-landing">
      {/* Hero */}
      <section className="cb-hero animate-fade-up">
        <p className="cb-eyebrow">
          AI-Powered ADU Permit Review &amp; Jira Compliance Gate
        </p>
        <h1 className="heading-display cb-hero-title">
          AI Agent Architecture for{' '}
          <span className="cb-text-moss">ADU Permit</span> Review
        </h1>
        <p className="cb-hero-lead">
          A builder received a 10-item 2nd-review corrections letter from the City of
          Placentia. His engineer took days to parse it. PermitFlow checks hydraulics,
          grading, fire separation, and state preemption directly inside Jira &amp; Rovo MCP.
        </p>
        <p className="cb-hero-sub">
          Move your pointer anywhere across the survey canvas to inspect live contour elevation,
          or launch the interactive Placentia plan-check workspace below.
        </p>

        <div className="cb-hero-metrics">
          <span>
            <strong>41</strong> statutory reference files
          </span>
          <span className="cb-sep" aria-hidden="true">
            |
          </span>
          <span>
            <strong>3</strong> physics calculators
          </span>
          <span className="cb-sep" aria-hidden="true">
            |
          </span>
          <span>
            <strong>15</strong> indexed plan sheets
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
          <a
            href="https://github.com/Aarush-bigO/-Permitflow"
            target="_blank"
            rel="noopener noreferrer"
            className="cb-btn cb-btn-outline cb-btn-squeeze cb-btn-lg"
          >
            <GitBranch size={16} aria-hidden="true" />
            View Source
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
          Hundreds of pages. Months of work. Checked in seconds.
        </h2>
        <p className="cb-section-lead cb-center">
          Step through Placentia Permit <strong>{project.permitNumber}</strong> ({project.address})
          from plan ingestion and CAD wireframe verification to deterministic Jira workflow gating.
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
                Interactive multi-sheet review loop &middot; {project.sheets.length} indexed sheets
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
                    onClick={() => setInspectedSheetId(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
                <span className="cb-meta-sub cb-ml-auto">Click any sheet &middot; 15 indexed</span>
              </div>
              <div className="cb-dashed-intake">
                <FileText size={26} className="cb-text-moss" aria-hidden="true" />
                <p className="cb-meta-strong">Builder submittal received &middot; 15 sheets &middot; PDF</p>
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
                  aria-label="Deterministic engineering envelope and property setback checks for Placentia J25-434"
                  className="cb-wireframe-svg"
                >
                  <rect x="10" y="10" width="400" height="240" rx="6" fill="none" stroke="#c6d9c0" strokeWidth="1.2" />
                  <line x1="26" y1="226" x2="340" y2="226" stroke="#c6d9c0" strokeWidth="1" strokeDasharray="3 3" />
                  <text x="180" y="241" fontSize="9.5" textAnchor="middle" fill="#64748b" fontFamily="monospace">
                    CPC TABLE 702.1 · CRC R401.3 · CRC R302.1 PHYSICS SWEEP
                  </text>
                  <rect x="44" y="42" width="210" height="150" fill="rgba(45,106,79,0.08)" stroke="#2e6b50" strokeWidth="1.5" />
                  <text x="64" y="88" fontSize="10.5" fontWeight="700" fill="#1c1917">
                    600 SQ FT DETACHED ADU
                  </text>
                  <text x="64" y="110" fontSize="9.5" fill="#2e6b50" fontFamily="monospace">
                    Height: 14.5 ft (&le; 16 ft max)
                  </text>
                  <text x="64" y="128" fontSize="9.5" fill="#2e6b50" fontFamily="monospace">
                    DFU: 22 ex + 12 ADU = 34 DFU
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
                  <span className="cb-pin-badge cb-pin-fail">CPC</span>
                  <div className="cb-finding-text">
                    <strong>Drainage Load: 34 / 42 DFU on 3&quot; (1.5% slope)</strong>
                    <span>Verify 4&quot; ABS lateral &amp; 3/4&quot; water meter margin</span>
                  </div>
                  <span className="cb-badge cb-badge-coral">Blocked</span>
                </div>
                <div className="cb-finding-row cb-finding-fail">
                  <span className="cb-pin-badge cb-pin-fail">CRC</span>
                  <div className="cb-finding-text">
                    <strong>Grading: SE Corner +103.15&apos; vs FFE 103.10&apos;</strong>
                    <span>CRC R401.3 requires &ge;2% hardscape &amp; &ge;5% landscape fall</span>
                  </div>
                  <span className="cb-badge cb-badge-coral">Blocked</span>
                </div>
                <div className="cb-finding-row cb-finding-warn">
                  <span className="cb-pin-badge cb-pin-warn">FIRE</span>
                  <div className="cb-finding-text">
                    <strong>Patio Eave Projection at 3.5 ft (&lt;5 ft line)</strong>
                    <span>CRC R302.1 requires 1-hr Type X soffit rating</span>
                  </div>
                  <span className="cb-badge cb-badge-soil">Check</span>
                </div>
                <div className="cb-finding-row cb-finding-pass">
                  <span className="cb-pin-badge cb-pin-pass">GOV</span>
                  <div className="cb-finding-text">
                    <strong>Gov. Code &sect;&sect; 66311.5 &amp; 66314 State Floor</strong>
                    <span>Impact fees EXEMPT (&le;750 sq ft) &middot; 4&apos; setback compliant</span>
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
                    BATH (12 DFU)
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
                    <strong>Patio soffit 1-hr rating &amp; lag bolts missing</strong>
                    <span>CRC R302.1 &middot; ASCE 7-16 &sect;30.11 &middot; Sheets A3, S3</span>
                  </div>
                  <span className="cb-badge cb-badge-coral">Correction</span>
                </div>

                <div className="cb-finding-row cb-finding-warn">
                  <span className="cb-pin-badge cb-pin-warn">2</span>
                  <div className="cb-finding-text">
                    <strong>3&quot; sewer lateral &amp; 5/8&quot; water meter capacity check</strong>
                    <span>CPC Table 702.1 &middot; Sheet A1 &middot; 34 / 42 DFU (81%)</span>
                  </div>
                  <button
                    type="button"
                    className={`cb-badge ${promotedFlag ? 'cb-badge-coral' : 'cb-badge-soil'}`}
                    onClick={() => setPromotedFlag((p) => !p)}
                  >
                    {promotedFlag ? 'Flag -> Promoted' : 'Needs Review'}
                  </button>
                </div>

                <div className="cb-finding-row cb-finding-pass">
                  <span className="cb-pin-badge cb-pin-pass">3</span>
                  <div className="cb-finding-text">
                    <strong>Detached ADU (&le;750 sq ft) &amp; 4&apos; setback</strong>
                    <span>Gov. Code &sect;&sect; 66314, 66324 &middot; Impact fees EXEMPT</span>
                  </div>
                  <span className="cb-badge cb-badge-moss">Pass</span>
                </div>

                <div className="cb-finding-row cb-finding-fail">
                  <span className="cb-pin-badge cb-pin-fail">4</span>
                  <div className="cb-finding-text">
                    <strong>SE corner pad slope (-0.6&quot;) fails min drop</strong>
                    <span>CRC R401.3 &middot; Sheet A1 &middot; Requires positive drainage</span>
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
                  <strong className="cb-meta-strong">City of Placentia &mdash; Building Division</strong>
                  <span className="cb-badge cb-badge-moss">Round 2</span>
                </div>
                <p className="cb-body-muted">
                  Resubmittal dossier verified with <code>100/100</code> readiness and zero open
                  blockers. Jira workflow validator transitions issue to{' '}
                  <strong>Ready for Resubmittal</strong>.
                </p>
                <div className="cb-status-chip cb-chip-moss cb-mt-2">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Approved to Export on Confluence &middot; SHA-256 Chain Intact</span>
                </div>
              </div>

              <div className="cb-round-card">
                <div className="cb-step-head cb-mb-3">
                  <strong className="cb-meta-strong">PermitFlow Corrections Analysis</strong>
                  <span className="cb-badge cb-badge-outline">Between rounds</span>
                </div>
                <ul className="cb-plain-list">
                  <li>
                    <CheckCircle2 size={13} className="cb-text-moss" aria-hidden="true" /> 4&quot; ABS
                    lateral &amp; 3/4&quot; Cu POC justified on <strong>Sheet A1</strong>
                  </li>
                  <li>
                    <CheckCircle2 size={13} className="cb-text-moss" aria-hidden="true" /> 5/8&quot;
                    Type X soffit detail scheduled on <strong>Sheet A3</strong>
                  </li>
                  <li>
                    <CheckCircle2 size={13} className="cb-text-moss" aria-hidden="true" /> 6&apos;x4&apos;
                    patio framing &amp; C&amp;C wind calcs on <strong>Sheets S1 / S3</strong>
                  </li>
                </ul>
              </div>
            </div>
          )}

          <div className="cb-loop-footer">
            <span>
              15 sheets indexed &middot; 10 items tracked &middot; Zero-hallucination sheet gate
              enforced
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
                Placentia 2nd-Review Interactive Workspace
              </h2>
              <p className="cb-body-muted">
                {readiness.canResubmit ? (
                  <>
                    Verified 4&quot; sewer capacity ({readiness.plumbing.totalDfu}/
                    {readiness.plumbing.drainCapacityDfu} DFU), positive perimeter drainage fall (+
                    {readiness.grading.minStepDownInches}&quot;), and 1-hour Type X patio soffit
                    detail &mdash; ready to inspect sheets or publish to Confluence.
                  </>
                ) : (
                  <>
                    Inspect failing 3&quot; sewer DFU utilization ({readiness.plumbing.totalDfu}/
                    {readiness.plumbing.drainCapacityDfu} DFU), negative drainage slope (
                    {readiness.grading.minStepDownInches}&quot;), and unrated patio soffit, click
                    any cited sheet chip to inspect its markups, or publish to Confluence.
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
                  Launch Live Workspace
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-outline cb-btn-squeeze"
                  onClick={onOpenShowcaseResults}
                >
                  <Eye size={14} aria-hidden="true" />
                  View Response Dossier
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
          Most permit delays aren&apos;t construction time &mdash; they&apos;re avoidable
          correction rounds caused by missing sheet cross-references and unverified physics.
        </p>

        <article className="cb-card cb-timeline-card">
          <div className="cb-timeline-track">
            <div className="cb-track-label cb-text-coral">AT THE COUNTER TODAY</div>
            <div className="cb-track-nodes">
              <div className="cb-t-node cb-t-fail">1st Submittal (Week 1)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-fail">Redlined Round 2 (Mo 3)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-fail">Missing Stamp / Slope (Mo 5)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-fail">Approved ~ Month 6</div>
            </div>
          </div>

          <div className="cb-timeline-track cb-mt-3">
            <div className="cb-track-label cb-text-moss">WITH PERMITFLOW PRE-CHECK</div>
            <div className="cb-track-nodes">
              <div className="cb-t-node cb-t-pass">Physics &amp; Skill Check (&lt;1s)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-pass">Jira Gate Verified (100/100)</div>
              <span className="cb-t-arrow" aria-hidden="true">&rarr;</span>
              <div className="cb-t-node cb-t-pass">Clean Submittal (Mo 1–2)</div>
            </div>
          </div>
        </article>
      </section>

      {/* The Pipeline — Anatomy of a Corrections Flow */}
      <section className="cb-section cb-section-narrow">
        <h2 className="heading-section cb-center">Anatomy of a Corrections Flow</h2>
        <p className="cb-section-lead cb-center">
          From city correction letter to signed Confluence resubmittal dossier &mdash;
          four deterministic stages running completely inside Atlassian Forge.
        </p>

        <div className="cb-pipeline">
          <article className="cb-card cb-step-card">
            <div className="cb-step-row">
              <div className="cb-icon-tile">
                <FileText size={20} aria-hidden="true" />
              </div>
              <div className="cb-step-content">
                <div className="cb-step-head">
                  <h3 className="heading-card">1. Plan Manifest &amp; Correction Intake</h3>
                  <span className="cb-tag">Forge SQL + SHA-256</span>
                </div>
                <p className="cb-body-muted">
                  Indexes every architectural &amp; structural sheet (<code>CS</code>,{' '}
                  <code>A1</code>&ndash;<code>A3</code>, <code>SN1</code>&ndash;<code>S3</code>,{' '}
                  <code>T-1</code>&ndash;<code>T-3</code>) in <code>@forge/sql</code>. No response
                  can cite a sheet ID outside the verified manifest.
                </p>
              </div>
            </div>
          </article>

          <div className="cb-connector" aria-hidden="true" />

          <article className="cb-card cb-step-card">
            <div className="cb-step-row">
              <div className="cb-icon-tile">
                <Layers size={20} aria-hidden="true" />
              </div>
              <div className="cb-step-content">
                <div className="cb-step-head">
                  <h3 className="heading-card">2. Statutory Skill Router</h3>
                  <span className="cb-tag">rovo:skill (41 files)</span>
                </div>
                <p className="cb-body-muted">
                  The bundled <code>permit-code-auditor</code> skill packages the California HCD ADU
                  Handbook, Gov. Code &sect;&sect; 66310&ndash;66342, and Placentia checklists with
                  a 4-step decision tree router so Rovo or external MCP agents load only the exact
                  governing clauses.
                </p>
              </div>
            </div>
          </article>

          <div className="cb-connector" aria-hidden="true" />

          <article className="cb-card cb-step-card">
            <div className="cb-step-row">
              <div className="cb-icon-tile">
                <Cpu size={20} aria-hidden="true" />
              </div>
              <div className="cb-step-content">
                <div className="cb-step-head">
                  <h3 className="heading-card">3. Deterministic Physics &amp; Jira Validator</h3>
                  <span className="cb-tag">jira:workflowValidator</span>
                </div>
                <p className="cb-body-muted">
                  Pure TypeScript engines compute CPC Table 702.1 DFU fixture capacity, CRC R401.3
                  pad grading elevation steps, CRC R302.1 fire-rating setbacks, and PE stamp gates.
                  Jira transitions stay locked until <code>readinessScore === 100</code>.
                </p>
                <div className="cb-code-line">
                  evaluatePermitReadiness(project) &rarr; {'{ canResubmit, blockerCount, readinessScore }'}
                </div>
              </div>
            </div>
          </article>

          <div className="cb-connector" aria-hidden="true" />

          <article className="cb-card cb-step-card">
            <div className="cb-step-row">
              <div className="cb-icon-tile">
                <Database size={20} aria-hidden="true" />
              </div>
              <div className="cb-step-content">
                <div className="cb-step-head">
                  <h3 className="heading-card">4. Live Realtime &amp; Confluence Resubmittal</h3>
                  <span className="cb-tag">@forge/realtime + Confluence</span>
                </div>
                <p className="cb-body-muted">
                  Discipline Jira sub-tasks auto-recompute permit readiness via issue triggers and
                  push signed Realtime events to the browser. Once clear, PermitFlow publishes the
                  citation-backed Response Letter, Scope of Work, and Corrections Report to Confluence.
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Built for Real People — Builder vs City */}
      <section className="cb-section">
        <div className="cb-grid-2">
          <article className="cb-card cb-border-moss">
            <div className="cb-icon-title">
              <Wrench size={18} className="cb-text-moss" aria-hidden="true" />
              <h3 className="heading-card">The Builder &amp; Expediter</h3>
            </div>
            <p className="cb-body-muted">
              Cameron receives a 10-item 2nd-review corrections letter from the City of Placentia.
              PermitFlow spawns discipline Jira tasks, validates verified site measurements with
              sheet citations, and drafts an inspection-ready resubmittal packet.
            </p>
          </article>
          <article className="cb-card cb-border-soil">
            <div className="cb-icon-title">
              <Landmark size={18} className="cb-text-soil" aria-hidden="true" />
              <h3 className="heading-card">The City Plan Checker</h3>
            </div>
            <p className="cb-body-muted">
              Understaffed building departments use the exact same deterministic validator and
              state-preemption engine to verify DFU sums, drainage slopes, fire soffit details, and
              SHA-256 audit chains before approving resubmittal.
            </p>
          </article>
        </div>
      </section>

      {/* Skills Architecture & Guards */}
      <section className="cb-section">
        <h2 className="heading-section">41 Reference Files, Not One Prompt</h2>
        <p className="cb-section-lead">
          The California ADU &amp; Plan-Check skill encodes the HCD ADU Handbook, Government Code
          &sect;&sect; 66310&ndash;66342, and Placentia checklists directly inside the Forge bundle.
        </p>
        <div className="cb-grid-2 cb-align-start">
          <div className="cb-prose-list">
            <p>
              <strong>Decision tree, not keyword guessing.</strong> Every review item routes
              through lot type &rarr; construction type &rarr; state preemption &rarr; city
              ordinance so engineers and AI tools read only governing clauses.
            </p>
            <p>
              <strong>Zero external LLM cost or egress.</strong> Exposed natively via{' '}
              <code>rovo:mcp</code>, <code>rovo:agent</code>, and <code>rovo:skill</code> on the
              host site&apos;s enterprise Rovo quota with zero external permissions in{' '}
              <code>manifest.yml</code>.
            </p>
            <div className="cb-mini-grid">
              <div className="cb-mini-stat">
                <strong>Height:</strong> 16&ndash;25 ft by type
              </div>
              <div className="cb-mini-stat">
                <strong>Size:</strong> 850&ndash;1,200 sq ft
              </div>
              <div className="cb-mini-stat">
                <strong>Setbacks:</strong> 4 ft max side/rear
              </div>
              <div className="cb-mini-stat">
                <strong>Impact Fees:</strong> Exempt &le; 750 sq ft
              </div>
            </div>
          </div>
          <pre className="cb-tree-pre">{`skills/permit-code-auditor/
├── SKILL.md                  ← Decision tree router
└── references/               (41 statutory files)
    ├── common-building-codes.md  (CPC / CRC / ASCE core)
    ├── california/           (28 HCD Handbook files)
    └── placentia/            (12 checklists & ordinances)`}</pre>
        </div>
      </section>

      {/* Infrastructure on Forge */}
      <section className="cb-section">
        <h2 className="heading-section cb-center">Runs 100% on Atlassian</h2>
        <div className="cb-grid-3">
          <article className="cb-card">
            <Globe size={20} className="cb-text-moss" aria-hidden="true" />
            <h3 className="heading-card">Forge SQL &amp; Consumer</h3>
            <p className="cb-body-muted">
              Auto-migrating <code>permit_projects</code> schema via{' '}
              <code>avi:forge:installed:app</code> stores JSON state + SHA-256 hash chains cleanly
              inside Atlassian infrastructure.
            </p>
          </article>
          <article className="cb-card">
            <Radio size={20} className="cb-text-moss" aria-hidden="true" />
            <h3 className="heading-card">Forge Realtime &amp; Jira</h3>
            <p className="cb-body-muted">
              Matched project-scoped publish/subscribe tokens push live calculations and
              sub-task reconciliation events across Jira issue panels without polling.
            </p>
          </article>
          <article className="cb-card">
            <Server size={20} className="cb-text-moss" aria-hidden="true" />
            <h3 className="heading-card">Rovo MCP &amp; Teamwork Graph</h3>
            <p className="cb-body-muted">
              Six <code>rovo:mcp</code> tools + persisted/curated Teamwork Graph team queries let
              Claude, Cursor, Antigravity, and Rovo Chat verify permit readiness directly.
            </p>
          </article>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="cb-section">
        <div className="cb-stats-4">
          <div>
            <TrendingUp size={20} className="cb-text-moss cb-stat-icon" aria-hidden="true" />
            <p className="cb-stat-num">429,503</p>
            <p className="cb-stat-label">ADU permits in CA since 2018</p>
          </div>
          <div>
            <AlertTriangle size={20} className="cb-text-coral cb-stat-icon" aria-hidden="true" />
            <p className="cb-stat-num">90%+</p>
            <p className="cb-stat-label">require corrections on first submittal</p>
          </div>
          <div>
            <Search size={20} className="cb-text-soil cb-stat-icon" aria-hidden="true" />
            <p className="cb-stat-num">24 / 24</p>
            <p className="cb-stat-label">passing Vitest &amp; fuzz invariants</p>
          </div>
          <div>
            <Compass size={20} className="cb-text-moss cb-stat-icon" aria-hidden="true" />
            <p className="cb-stat-num">0 External</p>
            <p className="cb-stat-label">egress permissions declared</p>
          </div>
        </div>
      </section>

      {/* Where It Stands */}
      <section className="cb-section">
        <h2 className="heading-section cb-center">Where It Stands</h2>
        <div className="cb-grid-3">
          <article className="cb-card cb-border-moss">
            <div className="cb-icon-title">
              <CheckCircle2 size={18} className="cb-text-moss" aria-hidden="true" />
              <h3 className="heading-card">Working End-to-End</h3>
            </div>
            <ul className="cb-plain-list">
              <li>CPC Table 702.1 DFU &amp; meter engine</li>
              <li>CRC R401.3 corner slope &amp; R302.1 fire</li>
              <li>Gov. Code preemption + 30/60-day clocks</li>
              <li>Clickable 15-sheet markup inspector</li>
              <li>SHA-256 tamper-evident audit ledger</li>
              <li>rovo:mcp + Rovo Co-Pilot + Confluence export</li>
            </ul>
          </article>
          <article className="cb-card cb-border-soil">
            <div className="cb-icon-title">
              <Clock size={18} className="cb-text-soil" aria-hidden="true" />
              <h3 className="heading-card">Demo Modes Ready</h3>
            </div>
            <ul className="cb-plain-list">
              <li>Localhost Vite + SSE simulator (`:4173`)</li>
              <li>Atlassian Forge Jira Issue &amp; Global Page</li>
              <li>City Reviewer vs Contractor flows</li>
              <li>1-click blocked &harr; reconciled state</li>
            </ul>
          </article>
          <article className="cb-card cb-border-info">
            <div className="cb-icon-title">
              <Compass size={18} className="cb-text-info" aria-hidden="true" />
              <h3 className="heading-card">Next Release</h3>
            </div>
            <ul className="cb-plain-list">
              <li>Attach Forge site via <code>forge register</code></li>
              <li>Publish Confluence Space auto-folders</li>
              <li>Expand rulesets beyond California ADUs</li>
              <li>Submit Codegeist 2026 live demo video</li>
            </ul>
          </article>
        </div>
      </section>

      <SheetInspectorDialog
        sheet={inspectedSheet}
        corrections={project.corrections}
        allSheets={project.sheets}
        onClose={() => setInspectedSheetId(null)}
        onSelectSheet={setInspectedSheetId}
      />
    </div>
  );
};
