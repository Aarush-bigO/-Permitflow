import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Cpu, FileText, Info, Layers, Radio, Server, X } from 'lucide-react';

interface ArchitectureInfoDialogProps {
  open: boolean;
  onClose: () => void;
  onTryLive: () => void;
}

export const ArchitectureInfoDialog: React.FC<ArchitectureInfoDialogProps> = ({
  open,
  onClose,
  onTryLive,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleNativeClose = () => {
    if (dialogRef.current) dialogRef.current.returnValue = '';
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="arch-info-title"
      className="cb-sheet-dialog"
      onClose={handleNativeClose}
    >
      {open && (
        <div className="cb-dialog-inner">
        <div className="cb-dialog-head">
          <div className="cb-icon-title cb-no-margin">
            <div className="cb-icon-tile">
              <Info size={18} aria-hidden="true" />
            </div>
            <div>
              <h1 id="arch-info-title" className="heading-card">
                How PermitFlow Works &mdash; System Guide
              </h1>
              <p className="cb-meta-sub">
                Deterministic municipal plan-check architecture running 100% on Atlassian Forge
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
            <h2 className="heading-card">4-Stage Compliance Pipeline</h2>
          </div>
          <div className="cb-markup-list">
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <FileText size={12} aria-hidden="true" /> 1. Sheet Manifest &amp; SHA-256
                </span>
                <span className="cb-tag">Forge SQL</span>
              </div>
              <p className="cb-body-muted">
                Indexes all 15 architectural, structural, CalGreen, and Title 24 sheets (<code>CS</code>{' '}
                to <code>T-3</code>) in <code>@forge/sql</code>. Any citation outside the manifest is
                automatically rejected.
              </p>
            </div>
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <Cpu size={12} aria-hidden="true" /> 2. Deterministic Code Physics
                </span>
                <span className="cb-tag">jira:workflowValidator</span>
              </div>
              <p className="cb-body-muted">
                Pure TypeScript computes CPC Table 702.1 DFU fixture loads, CRC R401.3 corner
                drainage slopes, CRC R302.1 fire ratings, and PE stamp gates &mdash; never guessed by
                an LLM.
              </p>
            </div>
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <Server size={12} aria-hidden="true" /> 3. Statutory Skill &amp; MCP Tools
                </span>
                <span className="cb-tag">rovo:skill + rovo:mcp</span>
              </div>
              <p className="cb-body-muted">
                Bundles 41 California HCD &amp; Placentia checklists inside{' '}
                <code>skills/permit-code-auditor/</code> and exposes 6 verified MCP tools with zero
                external LLM egress.
              </p>
            </div>
            <div className="cb-markup-item">
              <div className="cb-markup-top">
                <span className="cb-badge cb-badge-moss">
                  <Radio size={12} aria-hidden="true" /> 4. Realtime &amp; Confluence Export
                </span>
                <span className="cb-tag">@forge/realtime + Confluence</span>
              </div>
              <p className="cb-body-muted">
                Sub-task triggers push signed Realtime events to Jira panels and lock transitions
                until Readiness hits <code>100/100</code>, then publish cited resubmittal packets.
              </p>
            </div>
          </div>
        </div>

        <div className="cb-dialog-section">
          <div className="cb-icon-title">
            <CheckCircle2 size={16} className="cb-text-moss" aria-hidden="true" />
            <h2 className="heading-card">California ADU Preemption Floor &amp; Security</h2>
          </div>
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
          <pre className="cb-tree-pre cb-mt-2">{`skills/permit-code-auditor/
├── SKILL.md                  ← 4-step decision tree router
└── references/               (41 statutory files)
    ├── common-building-codes.md  (CPC / CRC / ASCE core)
    ├── california/           (28 HCD Handbook files)
    └── placentia/            (12 checklists & ordinances)`}</pre>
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
              dialogRef.current?.close();
              onTryLive();
            }}
          >
            Try Live Demo &rarr;
          </button>
        </div>
        </div>
      )}
    </dialog>
  );
};
