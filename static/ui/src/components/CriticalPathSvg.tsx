import React from 'react';
import type { ReadinessReport } from '../types';

interface CriticalPathSvgProps {
  readiness: ReadinessReport;
}

export const CriticalPathSvg: React.FC<CriticalPathSvgProps> = React.memo(({ readiness }) => {
  const ready = readiness.canResubmit;
  const archReady = readiness.grading.passed && readiness.fire.passed;
  const engReady = readiness.plumbing.passed;

  const boxFill = (ok: boolean) => (ok ? '#edf9f2' : '#fffbeb');
  const boxStroke = (ok: boolean) => (ok ? '#2d6a4f' : '#d97706');

  return (
    <figure className="cb-critical-figure">
      <svg
        viewBox="0 0 820 190"
        role="img"
        aria-label="Step-by-step workflow showing how drawing fixes lead to city permit approval"
        className="cb-critical-svg"
      >
        <defs>
          <marker
            id="pf-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#2d6a4f" />
          </marker>
        </defs>

        {/* Connector Paths */}
        <path d="M 162 95 L 208 48" stroke="#2d6a4f" strokeWidth="1.6" fill="none" markerEnd="url(#pf-arrow)" />
        <path d="M 162 95 L 208 142" stroke="#2d6a4f" strokeWidth="1.6" fill="none" markerEnd="url(#pf-arrow)" />
        <path d="M 412 48 L 458 95" stroke="#2d6a4f" strokeWidth="1.6" fill="none" markerEnd="url(#pf-arrow)" />
        <path d="M 412 142 L 458 95" stroke="#2d6a4f" strokeWidth="1.6" fill="none" markerEnd="url(#pf-arrow)" />
        <path d="M 618 95 L 656 95" stroke="#2d6a4f" strokeWidth="1.6" fill="none" markerEnd="url(#pf-arrow)" />

        {/* Node 1: Contractor Field Data */}
        <g transform="translate(12, 58)">
          <rect
            width="150"
            height="74"
            rx="10"
            fill={boxFill(engReady && archReady)}
            stroke={boxStroke(engReady && archReady)}
            strokeWidth="1.5"
          />
          <text x="12" y="24" fontSize="11.5" fontWeight="700" fill="#1c1917">
            1. Site Measurements
          </text>
          <text x="12" y="42" fontSize="10" fill="#5c6676">
            Items #4 (Pipes) &amp;
          </text>
          <text x="12" y="57" fontSize="10" fill="#5c6676">
            #11 (Yard Slopes)
          </text>
        </g>

        {/* Node 2A: Designer Track */}
        <g transform="translate(212, 12)">
          <rect
            width="200"
            height="72"
            rx="10"
            fill={boxFill(archReady)}
            stroke={boxStroke(archReady)}
            strokeWidth="1.5"
          />
          <text x="12" y="23" fontSize="11.5" fontWeight="700" fill="#1c1917">
            2A. Designer Drawings
          </text>
          <text x="12" y="40" fontSize="10" fill="#5c6676">
            Sheets CS, A1, A1.1, A3
          </text>
          <text x="12" y="55" fontSize="10" fill="#2d6a4f">
            Fire ceiling, slopes &amp; notes
          </text>
        </g>

        {/* Node 2B: Structural PE Track */}
        <g transform="translate(212, 106)">
          <rect
            width="200"
            height="72"
            rx="10"
            fill={boxFill(engReady)}
            stroke={boxStroke(engReady)}
            strokeWidth="1.5"
          />
          <text x="12" y="23" fontSize="11.5" fontWeight="700" fill="#1c1917">
            2B. Structural Engineer
          </text>
          <text x="12" y="40" fontSize="10" fill="#5c6676">
            Sheets S1 &amp; S3 + Wind
          </text>
          <text x="12" y="55" fontSize="10" fill="#2d6a4f">
            6&apos;x4&apos; Canopy &amp; Bolt Details
          </text>
        </g>

        {/* Node 3: Stamps & Index */}
        <g transform="translate(462, 58)">
          <rect
            width="156"
            height="74"
            rx="10"
            fill={boxFill(ready)}
            stroke={boxStroke(ready)}
            strokeWidth="1.5"
          />
          <text x="12" y="24" fontSize="11.5" fontWeight="700" fill="#1c1917">
            3. Final Stamps &amp; Check
          </text>
          <text x="12" y="42" fontSize="10" fill="#5c6676">
            Items #3a, #3b, #3d
          </text>
          <text x="12" y="57" fontSize="10" fill={ready ? '#2d6a4f' : '#b45309'}>
            Score: {readiness.readinessScore}/100
          </text>
        </g>

        {/* Node 4: Jira & Confluence Resubmittal */}
        <g transform="translate(660, 58)">
          <rect
            width="148"
            height="74"
            rx="10"
            fill={ready ? '#2d6a4f' : '#f8f5ef'}
            stroke={ready ? '#1a4231' : '#8b6914'}
            strokeWidth="1.6"
          />
          <text x="12" y="25" fontSize="11.5" fontWeight="700" fill={ready ? '#f0fff4' : '#1c1917'}>
            4. Ready for City
          </text>
          <text x="12" y="43" fontSize="10" fill={ready ? '#d1fae5' : '#5c6676'}>
            {ready ? 'Jira Lock: Open' : 'Jira Lock: Held'}
          </text>
          <text x="12" y="58" fontSize="10" fill={ready ? '#d1fae5' : '#5c6676'}>
            Confluence Packet (#1, #2)
          </text>
        </g>
      </svg>
      <figcaption className="cb-meta-sub cb-center">
        Design and engineering fixes happen side by side before final stamps and Jira approval.
      </figcaption>
    </figure>
  );
});
