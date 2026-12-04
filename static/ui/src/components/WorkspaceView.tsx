import React from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  HardHat,
  Play,
  ShieldCheck,
} from 'lucide-react';
import type { BootstrapPayload, PerspectiveMode } from '../types';

interface WorkspaceViewProps {
  data: BootstrapPayload;
  busy: boolean;
  onShowcase: (perspective: PerspectiveMode) => void;
  onRunLive: (perspective: PerspectiveMode) => void;
  onOpenProjectDirect: () => void;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  data,
  busy,
  onShowcase,
  onRunLive,
  onOpenProjectDirect,
}) => {
  const { project, readiness } = data;

  return (
    <div className="cb-workspace-wrap animate-fade-up">
      <div className="cb-center-head">
        <h1 className="heading-display">Choose your perspective</h1>
        <p className="cb-section-lead">
          Select a demo scenario to run PermitFlow live on{' '}
          <strong>{project.permitNumber}</strong> ({project.address}, {project.city})
        </p>
      </div>

      {/* Exact CrossBeam Dual PersonaCards */}
      <div className="cb-persona-grid">
        <article className="cb-card cb-persona-card hover-lift">
          <div className="cb-persona-img-wrap">
            <img
              src="./images/adu/adu-porch-exterior.png"
              alt="Single-story cottage ADU with covered porch"
              width={220}
              height={170}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="cb-icon-title">
            <Building2 size={18} className="cb-text-moss" aria-hidden="true" />
            <h2 className="heading-card">City Reviewer</h2>
          </div>
          <p className="cb-body-muted">
            I&apos;m reviewing a 2nd-round permit submission. Help me verify engineering calcs,
            enforce Jira transition locks, and check CA Gov. Code preemption.
          </p>
          <div className="cb-persona-meta">
            <p className="cb-meta-strong">1232 N Jefferson ADU &middot; {project.permitNumber}</p>
            <p className="cb-meta-sub">{project.city}, CA &middot; {project.jurisdictionCode}</p>
          </div>
          <div className="cb-dual-cta">
            <button
              type="button"
              className="cb-btn cb-btn-outline cb-flex-1"
              disabled={busy}
              onClick={() => onShowcase('city')}
            >
              <Eye size={15} aria-hidden="true" />
              Showcase
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-primary cb-flex-1"
              disabled={busy}
              onClick={() => onRunLive('city')}
            >
              <Play size={15} aria-hidden="true" />
              Run Live
            </button>
          </div>
        </article>

        <article className="cb-card cb-persona-card hover-lift">
          <div className="cb-persona-img-wrap">
            <img
              src="./images/adu/adu-cottage-exterior.png"
              alt="Architectural ADU exterior model"
              width={220}
              height={170}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="cb-icon-title">
            <HardHat size={18} className="cb-text-soil" aria-hidden="true" />
            <h2 className="heading-card">Contractor</h2>
          </div>
          <p className="cb-body-muted">
            I got a corrections letter back from Placentia. Help me answer field questions,
            verify lateral sizing &amp; pad elevations, and build the Confluence package.
          </p>
          <div className="cb-persona-meta">
            <p className="cb-meta-strong">1232 N Jefferson ADU &middot; {project.permitNumber}</p>
            <p className="cb-meta-sub">Contractor: {project.contractor}</p>
          </div>
          <div className="cb-dual-cta">
            <button
              type="button"
              className="cb-btn cb-btn-outline cb-flex-1"
              disabled={busy}
              onClick={() => onShowcase('contractor')}
            >
              <Eye size={15} aria-hidden="true" />
              Showcase
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-primary cb-flex-1"
              disabled={busy}
              onClick={() => onRunLive('contractor')}
            >
              <Play size={15} aria-hidden="true" />
              Run Live
            </button>
          </div>
        </article>
      </div>

      {/* Active Forge SQL Project Card — matches CrossBeam ContractorDashboard card */}
      <section className="cb-projects-strip" aria-labelledby="active-projects-heading">
        <div className="cb-strip-head">
          <div className="cb-icon-tile-round">
            <ShieldCheck size={18} className="cb-text-moss" aria-hidden="true" />
          </div>
          <div>
            <h2 id="active-projects-heading" className="heading-card">
              Active Permit in Forge SQL
            </h2>
            <p className="cb-meta-sub">
              {project.sheets.length} sheets indexed &middot; {project.corrections.length}{' '}
              correction items &middot;{' '}
              {data.issueKey ? `Bound Jira: ${data.issueKey}` : 'Global Desk Mode'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="cb-card cb-project-row hover-lift"
          onClick={onOpenProjectDirect}
        >
          <img
            src="./images/adu/adu-modern-exterior.png"
            alt="Placentia ADU miniature"
            width={68}
            height={68}
            loading="lazy"
            decoding="async"
            className="cb-row-thumb"
          />
          <div className="cb-row-info">
            <span className="cb-row-title">
              {project.permitNumber} &mdash; {project.address}, {project.city}
            </span>
            <span className="cb-meta-sub">{project.aduSummary}</span>
          </div>
          <span
            className={`cb-badge ${
              readiness.canResubmit ? 'cb-badge-moss' : 'cb-badge-coral'
            }`}
          >
            {readiness.canResubmit
              ? `READY ${readiness.readinessScore}/100`
              : `BLOCKED · ${readiness.blockerCount} ITEMS`}
          </span>
          <ArrowRight size={16} className="cb-text-muted" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
};
