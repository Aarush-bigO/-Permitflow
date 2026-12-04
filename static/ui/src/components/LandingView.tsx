import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Database,
  DollarSign,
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
  ShieldCheck,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import type { BootstrapPayload } from '../types';

interface LandingViewProps {
  data: BootstrapPayload;
  onEnterWorkspace: () => void;
  onRunLiveDemo: () => void;
  onOpenShowcaseResults: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  data,
  onEnterWorkspace,
  onRunLiveDemo,
  onOpenShowcaseResults,
}) => {
  const { project, readiness } = data;

  return (
    <div className="cb-landing">
      {/* Hero — faithful to CrossBeam Feb 2026 Magic Dirt layout */}
      <section className="cb-hero animate-fade-up">
        <p className="cb-eyebrow">
          AI-Powered ADU Permit Review &amp; Jira Compliance Gate
        </p>
        <h1 className="heading-display cb-hero-title">
          AI Agent Architecture for
          <br />
          ADU Permit Review
        </h1>
        <p className="cb-hero-lead">
          A builder friend got a 10-item 2nd-review corrections letter from the City
          of Placentia. His engineer took days to parse it. PermitFlow checks
          hydraulics, grading, fire separation, and state law directly inside Jira
          &amp; Rovo MCP.
        </p>
        <p className="cb-hero-sub">
          Skills-first design. Deterministic TypeScript physics. Full 15-sheet
          traceability &amp; SHA-256 tamper-proof audit trail running natively on
          Atlassian Forge.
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
            className="cb-btn cb-btn-primary cb-btn-lg"
            onClick={onEnterWorkspace}
          >
            <Play size={16} aria-hidden="true" />
            Try It Live
          </button>
          <a href="#demo" className="cb-btn cb-btn-outline cb-btn-lg">
            See Demo Flow
          </a>
          <a
            href="https://github.com/Aarush-bigO/-Permitflow"
            target="_blank"
            rel="noopener noreferrer"
            className="cb-btn cb-btn-outline cb-btn-lg"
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

      {/* Interactive Live Scenario Theatre */}
      <section id="demo" className="cb-section cb-section-narrow animate-fade-up stagger-2">
        <h2 className="heading-section cb-center">See it in action</h2>
        <p className="cb-section-lead cb-center">
          Live permit desk for <strong>{project.permitNumber}</strong> ({project.address},{' '}
          {project.city}) &mdash; 10 correction items checked against{' '}
          {project.jurisdictionCode}, CPC Table 702.1, CRC R401.3 &amp; R302.1, and
          California Gov. Code &sect;&sect; 66310&ndash;66342.
        </p>

        <div className="cb-card cb-theatre-card">
          <div className="cb-theatre-grid">
            <div className="cb-theatre-visual">
              <img
                src="./images/adu/adu-interior-cutaway.png"
                alt="Isometric ADU floor plan cutaway showing plumbing, bath, kitchen, and structural framing"
                width={280}
                height={280}
                loading="lazy"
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
              <h3 className="heading-card">
                Placentia 2nd-Review Interactive Gate
              </h3>
              <p className="cb-body-muted">
                Inspect failing 3&quot; sewer DFU utilization ({readiness.plumbing.totalDfu}/
                {readiness.plumbing.drainCapacityDfu} DFU), negative drainage slope (
                {readiness.grading.minStepDownInches}&quot;), and unrated patio soffit, then apply
                Cameron&apos;s verified field package or test Jira workflow gating live.
              </p>
              <div className="cb-theatre-actions">
                <button
                  type="button"
                  className="cb-btn cb-btn-primary"
                  onClick={onRunLiveDemo}
                >
                  <Play size={14} aria-hidden="true" />
                  Launch Live Workspace
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-outline"
                  onClick={onOpenShowcaseResults}
                >
                  <Eye size={14} aria-hidden="true" />
                  View Response Dossier
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="cb-pill-strip">
          <span className="cb-chip">
            <Clock size={12} aria-hidden="true" /> Gate Check: &lt; 10ms deterministic
          </span>
          <span className="cb-chip">
            <Cpu size={12} aria-hidden="true" /> Engine: Pure TypeScript + Rovo MCP
          </span>
          <span className="cb-chip">
            <DollarSign size={12} aria-hidden="true" /> LLM API Fee: $0 (Runs on Atlassian)
          </span>
        </div>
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
                  can cite a sheet ID outside the verified manifest, eliminating hallucinated sheet
                  citations.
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
              Each item cites specific CPC, CRC, and local ordinance provisions. PermitFlow spawns
              discipline Jira tasks, validates verified site measurements with sheet citations, and
              drafts an inspection-ready resubmittal packet.
            </p>
          </article>
          <article className="cb-card cb-border-soil">
            <div className="cb-icon-title">
              <Landmark size={18} className="cb-text-soil" aria-hidden="true" />
              <h3 className="heading-card">The City Plan Checker</h3>
            </div>
            <p className="cb-body-muted">
              Understaffed municipal building departments spend weeks bouncing incomplete second
              submittals back and forth. PermitFlow&apos;s Jira workflow validator and deterministic
              pre-screen verify every DFU sum, grading slope, fire soffit rating, and SHA-256 audit
              event before resubmittal reaches city staff.
            </p>
          </article>
        </div>
      </section>

      {/* Skills Architecture */}
      <section className="cb-section">
        <h2 className="heading-section">41 Files, Not One Prompt</h2>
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
├── SKILL.md            ← Decision tree router
└── references/
    ├── california/
    │   ├── unit-types-*     (4 files)
    │   ├── standards-*      (7 files)
    │   ├── zoning-*         (3 files)
    │   ├── ownership-*      (3 files)
    │   ├── permit-*         (3 files)
    │   └── compliance-*     (4 files)
    ├── placentia/           (checklists + ordinances)
    └── crossbeam/           (intake & corrections guides)`}</pre>
        </div>
      </section>

      {/* Targeted Sheet Review & Trust Guards */}
      <section className="cb-section cb-section-narrow">
        <h2 className="heading-section">Zero-Hallucination &amp; Tamper Guards</h2>
        <p className="cb-section-lead">
          AEC permitting fails when AI fabricates sheet callouts or blindly trusts untrusted
          contractor input. PermitFlow enforces deterministic guardrails at every mutation boundary.
        </p>
        <div className="cb-grid-2">
          <article className="cb-card">
            <div className="cb-icon-title">
              <AlertTriangle size={18} className="cb-text-coral" aria-hidden="true" />
              <h3 className="heading-card">Prompt-Injection Firewall</h3>
            </div>
            <p className="cb-body-muted">
              Every untrusted correction text or field note passes through{' '}
              <code>inspectUntrustedText()</code>. Instruction overrides, script tags, and
              system-prompt spoofing trigger immediate <code>SECURITY_GUARD_REFUSED</code> rejection
              and Realtime security broadcasts.
            </p>
          </article>
          <article className="cb-card">
            <div className="cb-icon-title">
              <ShieldCheck size={18} className="cb-text-moss" aria-hidden="true" />
              <h3 className="heading-card">Manifest Citation Gate</h3>
            </div>
            <p className="cb-body-muted">
              Correction verifications must reference valid sheet IDs in the 15-sheet project
              manifest (e.g., <code>A1</code>, <code>S2</code>, <code>T-1</code>). Citing an
              invented sheet like <code>Z99</code> raises <code>INVALID_SHEET_CITATION</code>.
            </p>
          </article>
        </div>
      </section>

      {/* Infrastructure on Forge */}
      <section className="cb-section">
        <h2 className="heading-section cb-center">Runs 100% on Atlassian</h2>
        <p className="cb-section-lead cb-center">
          No external database, no third-party container hosting, and zero external egress scopes.
        </p>
        <div className="cb-grid-3">
          <article className="cb-card">
            <Globe size={20} className="cb-text-moss" aria-hidden="true" />
            <h3 className="heading-card">Forge SQL &amp; Consumer</h3>
            <p className="cb-body-muted">
              Auto-migrating <code>permit_projects</code> schema via{' '}
              <code>avi:forge:installed:app</code> stores JSON state + tamper-evident SHA-256 hash
              chains cleanly inside Atlassian infrastructure.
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
              <li>Jira workflow validator &amp; subtask triggers</li>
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
    </div>
  );
};
