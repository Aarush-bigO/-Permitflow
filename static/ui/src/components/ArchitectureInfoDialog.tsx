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
                Automated permit review inside Jira &amp; Confluence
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
                Indexes every drawing page so comments only cite real sheets.
              </p>
            </div>
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <Cpu size={12} aria-hidden="true" /> 2. Run Code Math
                </span>
                <span className="cb-tag">Deterministic</span>
              </div>
              <p className="cb-body-muted">
                Verifies drain capacity, yard slopes, and patio fire protection with exact California rules.
              </p>
            </div>
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <Server size={12} aria-hidden="true" /> 3. Gate Jira Approval
                </span>
                <span className="cb-tag">Jira &amp; Rovo</span>
              </div>
              <p className="cb-body-muted">
                Creates team tasks and locks transition until readiness reaches 100/100.
              </p>
            </div>
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <Radio size={12} aria-hidden="true" /> 4. Export Signed Packet
                </span>
                <span className="cb-tag">Confluence</span>
              </div>
              <p className="cb-body-muted">
                Generates the response letter, revision diff, and signed proof for Confluence.
              </p>
            </div>
          </div>
        </div>

        <div className="cb-dialog-section">
          <div className="cb-icon-title">
            <CheckCircle2 size={16} className="cb-text-moss" aria-hidden="true" />
            <h2 className="heading-card">California ADU Standards</h2>
          </div>
          <div className="cb-mini-grid">
            <div className="cb-mini-stat">
              <strong>Max Height:</strong> 16 to 25 ft
            </div>
            <div className="cb-mini-stat">
              <strong>Max Size:</strong> 850 to 1,200 sq ft
            </div>
            <div className="cb-mini-stat">
              <strong>Setbacks:</strong> 4 ft side &amp; rear
            </div>
            <div className="cb-mini-stat">
              <strong>Impact Fees:</strong> Waived &le; 750 sq ft
            </div>
          </div>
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
