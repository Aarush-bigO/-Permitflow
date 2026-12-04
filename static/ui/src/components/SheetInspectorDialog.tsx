import React, { useEffect, useRef } from 'react';
import { FileText, Layers, ShieldCheck, X } from 'lucide-react';
import { PLACENTIA_SHEET_ANNOTATIONS } from '../data/placentiaAnnotations';
import type { CorrectionItem, SheetEntry } from '../types';

interface SheetInspectorDialogProps {
  sheet: SheetEntry | null;
  corrections: CorrectionItem[];
  onClose: () => void;
  onSelectSheet: (sheetId: string) => void;
  allSheets: SheetEntry[];
}

export const SheetInspectorDialog: React.FC<SheetInspectorDialogProps> = ({
  sheet,
  corrections,
  onClose,
  onSelectSheet,
  allSheets,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (sheet && !dialog.open) {
      dialog.showModal();
    } else if (!sheet && dialog.open) {
      dialog.close();
    }
  }, [sheet]);

  // Progressive backdrop click-outside fallback when closedby="any" is unavailable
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

  const annotations = sheet ? PLACENTIA_SHEET_ANNOTATIONS[sheet.sheetId] ?? [] : [];
  const linkedCorrections = sheet
    ? corrections.filter((c) => c.affectedSheets.includes(sheet.sheetId))
    : [];
  const curIdx = sheet ? allSheets.findIndex((s) => s.sheetId === sheet.sheetId) : -1;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="sheet-inspector-title"
      className="cb-sheet-dialog"
      onClose={handleNativeClose}
    >
      {sheet && (
        <div className="cb-dialog-inner">
          <div className="cb-dialog-head">
            <div className="cb-icon-title cb-no-margin">
              <div className="cb-icon-tile">
                <FileText size={18} aria-hidden="true" />
              </div>
              <div>
                <h1 id="sheet-inspector-title" className="heading-card">
                  Sheet {sheet.sheetId} &mdash; {sheet.title}
                </h1>
                <p className="cb-meta-sub">
                  Page {sheet.pageNumber} of {allSheets.length} &middot; Discipline:{' '}
                  {sheet.discipline}
                </p>
              </div>
            </div>
            <form method="dialog">
              <button
                type="submit"
                className="cb-btn cb-btn-outline cb-btn-sm"
                aria-label="Close sheet inspector"
                autoFocus
              >
                <X size={15} aria-hidden="true" />
                Close
              </button>
            </form>
          </div>

          {/* Architectural Drawing Wireframe Schematic Preview */}
          <div className="cb-sheet-schematic">
            <div className="cb-sheet-wireframe-header">
              <span className="cb-badge cb-badge-moss">VERIFIED MANIFEST SHEET</span>
              <span className="cb-meta-sub">1232 N Jefferson St, Placentia &middot; J25-434</span>
            </div>
            <svg
              viewBox="0 0 640 210"
              role="img"
              aria-label={`Architectural plan markup wireframe for Sheet ${sheet.sheetId}`}
              className="cb-sheet-svg"
            >
              <rect x="8" y="8" width="624" height="194" rx="6" fill="none" stroke="#c6d9c0" strokeWidth="1.5" />
              {/* Title block bottom-right */}
              <rect x="470" y="138" width="154" height="56" fill="#f8f5ef" stroke="#8b6914" strokeWidth="1" />
              <text x="480" y="158" fontSize="11" fontWeight="700" fill="#1c1917" fontFamily="monospace">
                SHEET {sheet.sheetId} (PG {sheet.pageNumber})
              </text>
              <text x="480" y="175" fontSize="9.5" fill="#5c6676" fontFamily="sans-serif">
                {sheet.discipline}
              </text>
              <text x="480" y="188" fontSize="8.5" fill="#2d6a4f" fontFamily="sans-serif">
                PERMIT #J25-434
              </text>

              {/* ADU plan box & patio projection outline */}
              <rect x="44" y="34" width="240" height="136" fill="rgba(45,106,79,0.04)" stroke="#2d6a4f" strokeWidth="1.4" strokeDasharray={sheet.sheetId === 'A1.1' ? '5 3' : undefined} />
              <rect x="284" y="64" width="54" height="72" fill="rgba(242,139,110,0.08)" stroke="#f28b6e" strokeWidth="1.4" strokeDasharray="4 2" />
              <text x="64" y="60" fontSize="10.5" fontWeight="700" fill="#2d6a4f" fontFamily="sans-serif">
                600 SQ FT DETACHED ADU
              </text>
              <text x="64" y="78" fontSize="9" fill="#5c6676" fontFamily="monospace">
                FFE = 103.10&apos; · 4&quot; ABS LATERAL (34 DFU)
              </text>
              <text x="292" y="103" fontSize="9" fontWeight="700" fill="#8b6914" fontFamily="sans-serif">
                6&apos;x4&apos; PATIO
              </text>
              {annotations.slice(0, 3).map((ann, idx) => (
                <g key={ann.itemNumber + idx} transform={`translate(${76 + idx * 124}, ${126 + (idx % 2) * 18})`}>
                  <circle cx="0" cy="0" r="10" fill="#2d6a4f" />
                  <text x="0" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                    {ann.itemNumber}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {annotations.length > 0 ? (
            <div className="cb-dialog-section">
              <div className="cb-icon-title">
                <Layers size={16} className="cb-text-moss" aria-hidden="true" />
                <h2 className="heading-card">Placentia Revision Markups ({annotations.length})</h2>
              </div>
              <div className="cb-markup-list">
                {annotations.map((ann, idx) => (
                  <div key={`${ann.itemNumber}-${idx}`} className="cb-markup-item">
                    <div className="cb-markup-top">
                      <span className="cb-badge cb-badge-moss">Item #{ann.itemNumber}</span>
                      <span className="cb-meta-sub">{ann.area}</span>
                    </div>
                    <p className="cb-meta-strong">{ann.action}</p>
                    <p className="cb-body-muted">{ann.specification}</p>
                    <p className="cb-meta-sub">
                      <strong>Stamp / Revision Note:</strong> <code>{ann.revisionNote}</code> (
                      {ann.professional})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="cb-dialog-section">
              <div className="cb-icon-title">
                <ShieldCheck size={16} className="cb-text-moss" aria-hidden="true" />
                <h2 className="heading-card">Linked Correction Items ({linkedCorrections.length})</h2>
              </div>
              {linkedCorrections.length === 0 ? (
                <p className="cb-body-muted">
                  Supporting discipline reference sheet indexed in the verified 15-sheet manifest
                  (zero active redline exceptions on this sheet).
                </p>
              ) : (
                <ul className="cb-plain-list">
                  {linkedCorrections.map((c) => (
                    <li key={c.itemNumber}>
                      <strong>
                        #{c.itemNumber} ({c.status}):
                      </strong>{' '}
                      {c.title} &mdash; {c.resolutionNotes}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="cb-dialog-foot">
            <button
              type="button"
              className="cb-btn cb-btn-outline cb-btn-sm"
              disabled={curIdx <= 0}
              onClick={() => curIdx > 0 && onSelectSheet(allSheets[curIdx - 1].sheetId)}
            >
              &larr; Prev Sheet ({curIdx > 0 ? allSheets[curIdx - 1].sheetId : '—'})
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-outline cb-btn-sm"
              disabled={curIdx < 0 || curIdx >= allSheets.length - 1}
              onClick={() =>
                curIdx >= 0 &&
                curIdx < allSheets.length - 1 &&
                onSelectSheet(allSheets[curIdx + 1].sheetId)
              }
            >
              Next Sheet (
              {curIdx >= 0 && curIdx < allSheets.length - 1
                ? allSheets[curIdx + 1].sheetId
                : '—'}
              ) &rarr;
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};
