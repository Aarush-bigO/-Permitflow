import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Cpu, FileText, Info, Layers, Radio, Server, X } from 'lucide-react';

interface ArchitectureInfoDialogProps {
  open: boolean;
  onClose: () => void;
  onTryLive: () => void;
}

const InnerArchitectureModal: React.FC<{
  onClose: () => void;
  onTryLive: () => void;
}> = ({ onClose, onTryLive }) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const prevFocus = document.activeElement as HTMLElement | null;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
    return () => {
      if (prevFocus && prevFocus.isConnected) {
        prevFocus.focus();
      }
    };
  }, []);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="arch-info-title"
      className="cb-sheet-dialog"
      onClick={handleBackdropClick}
      onClose={onClose}
    >
      <div className="cb-dialog-inner">
        <div className="cb-dialog-head">
          <div className="cb-icon-title cb-no-margin">
            <div className="cb-icon-tile">
              <Info size={18} aria-hidden="true" />
            </div>
            <div>
              <h1 id="arch-info-title" className="heading-card">
                How PermitFlow Works
              </h1>
              <p className="cb-meta-sub">
                A plain-English guide to how your permit is checked inside Jira &amp; Confluence
              </p>
            </div>
          </div>
          <form method="dialog">
            <button
              type="submit"
              className="cb-btn cb-btn-outline cb-btn-sm"
              aria-label="Close system guide"
              autoFocus
            >
              <X size={15} aria-hidden="true" />
              Close
            </button>
          </form>
        </div>

        <div className="cb-dialog-section">
          <div className="cb-icon-title">
            <Layers size={16} className="cb-text-moss" aria-hidden="true" />
            <h2 className="heading-card">4 Simple Steps</h2>
          </div>
          <div className="cb-markup-list">
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <FileText size={12} aria-hidden="true" /> 1. Read Your Drawings
                </span>
                <span className="cb-tag">15 Plan Sheets</span>
              </div>
              <p className="cb-body-muted">
                Every sheet in your permit set (Site Plan, Floor Plan, Elevations, Structural) is
                indexed so answers only point to real drawing pages.
              </p>
            </div>
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <Cpu size={12} aria-hidden="true" /> 2. Check Real Building Math
                </span>
                <span className="cb-tag">Zero AI Guessing</span>
              </div>
              <p className="cb-body-muted">
                Built-in calculators check drain pipe capacity, yard drainage slopes, and patio fire
                protection automatically using exact California building rules.
              </p>
            </div>
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <Server size={12} aria-hidden="true" /> 3. Assign &amp; Track Fixes in Jira
                </span>
                <span className="cb-tag">Jira &amp; Rovo AI</span>
              </div>
              <p className="cb-body-muted">
                Turns city comments into Jira tasks for your builder and engineer, and holds approval
                until every required fix hits 100/100.
              </p>
            </div>
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <Radio size={12} aria-hidden="true" /> 4. Build Your Ready City Packet
                </span>
                <span className="cb-tag">Confluence Export</span>
              </div>
              <p className="cb-body-muted">
                Creates your city response letter, scope checklist, and tamper-proof change history
                for instant download or sharing in Confluence.
              </p>
            </div>
          </div>
        </div>

        <div className="cb-dialog-section">
          <div className="cb-icon-title">
            <CheckCircle2 size={16} className="cb-text-moss" aria-hidden="true" />
            <h2 className="heading-card">California ADU Key Rules Checked Automatically</h2>
          </div>
          <div className="cb-mini-grid">
            <div className="cb-mini-stat">
              <strong>Max Height:</strong> 16&ndash;25 ft by type
            </div>
            <div className="cb-mini-stat">
              <strong>Max Size:</strong> 850&ndash;1,200 sq ft
            </div>
            <div className="cb-mini-stat">
              <strong>Lot Setbacks:</strong> 4 ft side &amp; rear
            </div>
            <div className="cb-mini-stat">
              <strong>City Fees:</strong> Waived &le; 750 sq ft
            </div>
          </div>
          <p className="cb-body-muted cb-mt-2">
            Runs 100% privately inside Atlassian Cloud (<strong>41 local rule guides</strong>,
            zero external servers, and built-in security screening against bad inputs).
          </p>
        </div>

        <div className="cb-dialog-foot">
          <form method="dialog">
            <button type="submit" className="cb-btn cb-btn-outline cb-btn-sm">
              Close Guide
            </button>
          </form>
          <button
            type="button"
            className="cb-btn cb-btn-primary cb-btn-sm cb-btn-ledge"
            onClick={() => {
              onClose();
              onTryLive();
            }}
          >
            Try Live Demo &rarr;
          </button>
        </div>
      </div>
    </dialog>
  );
};

export const ArchitectureInfoDialog: React.FC<ArchitectureInfoDialogProps> = ({
  open,
  onClose,
  onTryLive,
}) => {
  if (!open) return null;
  return <InnerArchitectureModal onClose={onClose} onTryLive={onTryLive} />;
};
