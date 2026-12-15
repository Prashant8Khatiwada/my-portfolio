import React from "react";

/**
 * PK, with the sky in it: the hole in the P is a sun by day and a crescent moon by night.
 * The name beside it is set as two lines of equal length, which trade widths on hover.
 */
export default function Logo() {
  return (
    <a href="#home" className="logo" aria-label="Prashant Khatiwada, back to the start">
      <svg viewBox="0 0 106 64" aria-hidden="true" className="logo-mark">
        <mask id="logo-sky">
          <rect width="106" height="64" fill="#fff" />
          <circle cx="24" cy="23" r="11.5" fill="#000" />
          <circle cx="24" cy="23" r="11.5" fill="#fff" className="logo-shade" />
        </mask>
        <g fill="currentColor">
          <path mask="url(#logo-sky)" d="M0 0h24a23 23 0 0 1 0 46h-9v18H0Z" />
          <path d="M53 0h15v64H53Z" />
          <path d="M72 30 88 0h18L88.5 32 106 64H88L72 34Z" />
        </g>
      </svg>
      <span aria-hidden="true" className="logo-name">
        <span>PRASHANT</span>
        <span>KHATIWADA</span>
      </span>
    </a>
  );
}
