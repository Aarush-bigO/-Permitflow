import React from 'react';

export const PermitLogo: React.FC<{ subtitle?: string }> = ({ subtitle }) => (
  <span className="cb-brand-lockup">
    <svg
      width="24"
      height="24"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="cb-brand-mark"
    >
      <path
        d="M4 13L14 5L24 13"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 11.5V22H21V11.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 22V15.5H17V22"
        stroke="#8B6914"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <span className="cb-brand-words">
      <span className="heading-card cb-brand-title">PermitFlow</span>
      {subtitle && <span className="cb-brand-sub">{subtitle}</span>}
    </span>
  </span>
);
