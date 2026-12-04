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
        <h1 className="heading-display">Who are you testing as?</h1>
        <p className="cb-section-lead">
          Pick a view to try PermitFlow on{' '}
          <strong>{project.permitNumber}</strong> ({project.address}, {project.city})
        </p>
      </div>

      {/* Dual Role Perspective Cards */}
      <div className="cb-persona-grid">
        <article className="cb-card cb-persona-card hover-lift">
          <div className="cb-persona-img-wrap">
            <img
              src="./images/adu/adu-porch-exterior.png"
              alt="Single-story cottage ADU with covered porch"
              width={160}
              height={160}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="cb-icon-title">
            <Building2 size={18} className="cb-text-moss" aria-hidden="true" />
            <h2 className="heading-card">City Reviewer</h2>
          </div>
          <p className="cb-body-muted">
            Check building math, review state ADU rules, and hold final approval until fixes pass.
          </p>
          <div className="cb-persona-meta">
            <p className="cb-meta-strong">1232 N Jefferson ADU &middot; {project.permitNumber}</p>
            <p className="cb-meta-sub">{project.city}, CA &middot; City Building Dept</p>
          </div>
          <div className="cb-dual-cta">
            <button
              type="button"
              className="cb-btn cb-btn-outline cb-flex-1"
              disabled={busy}
              onClick={() => onShowcase('city')}
            >
              <Eye size={15} aria-hidden="true" />
              See Finished Demo
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-primary cb-flex-1"
              disabled={busy}
              onClick={() => onRunLive('city')}
            >
              <Play size={15} aria-hidden="true" />
              Try Live Check
            </button>
          </div>
        </article>

        <article className="cb-card cb-persona-card hover-lift">
          <div className="cb-persona-img-wrap">
            <img
              src="./images/adu/adu-cottage-exterior.png"
              alt="Architectural ADU exterior model"
              width={160}
              height={160}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="cb-icon-title">
            <HardHat size={18} className="cb-text-soil" aria-hidden="true" />
            <h2 className="heading-card">Contractor</h2>
          </div>
          <p className="cb-body-muted">
            Confirm yard slopes &amp; pipe sizes, fix city notes, and download your ready reply packet.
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
              See Finished Demo
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-primary cb-flex-1"
              disabled={busy}
              onClick={() => onRunLive('contractor')}
            >
              <Play size={15} aria-hidden="true" />
              Try Live Check
            </button>
          </div>
        </article>
      </div>

      {/* Active Forge SQL Project Card */}
      <section className="cb-projects-strip" aria-labelledby="active-projects-heading">
        <div className="cb-strip-head">
          <div className="cb-icon-tile-round">
            <ShieldCheck size={18} className="cb-text-moss" aria-hidden="true" />
          </div>
          <div>
            <h2 id="active-projects-heading" className="heading-card">
              Open Permit File
            </h2>
            <p className="cb-meta-sub">
              {project.sheets.length} plan sheets &middot; {project.corrections.length}{' '}
              city items &middot;{' '}
              {data.issueKey ? `Jira: ${data.issueKey}` : 'Ready to link Jira'}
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
            width={56}
            height={56}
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
