import type { SVGProps } from "react";

/**
 * Custom geometric D2R Farm emblem:
 * Faceted Soulstone crystal with a carved Horadric/High-Rune sigil core.
 */
export function D2RLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      {/* Outer faceted Soulstone diamond */}
      <path
        d="M16 2.5L26 11.5L16 29.5L6 11.5L16 2.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="miter"
      />
      {/* Upper crown facet ridge */}
      <path
        d="M6.5 11.5H25.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Central vertical runic spine */}
      <path
        d="M16 2.8V29.2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Inner faceted core diamond */}
      <path
        d="M16 7.5L20.5 13.5L16 22.5L11.5 13.5L16 7.5Z"
        fill="currentColor"
      />
      {/* Twin side rune ticks (II / Resurrected motif) */}
      <path
        d="M2.5 14.5L5.5 17.5M29.5 14.5L26.5 17.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
}
