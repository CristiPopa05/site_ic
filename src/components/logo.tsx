/**
 * Logo ICA, refăcut ca SVG după logo-ul oficial (public/brand/ica-logo.png).
 * „I” și „A” argintii, „C” roșu, linia roșu-alb-roșu dedesubt.
 */
export const RED = "#e31b23";
export const SILVER = "#d2d4d9";
export const LOGO_C =
  "M244 0H118a44 44 0 0 0-44 44v72a44 44 0 0 0 44 44h126v-35H132a12 12 0 0 1-12-12V47a12 12 0 0 1 12-12h112z";
export const LOGO_A = "M264 158 350 2h36l86 156h-41l-19-31h-87l-16 31zM368 46l29 54h-57z";

export function Logo({
  height = 26,
  underline = true,
  className,
}: {
  height?: number;
  underline?: boolean;
  className?: string;
}) {
  const vbH = underline ? 194 : 160;
  return (
    <svg
      viewBox={`0 0 476 ${vbH}`}
      height={height}
      width={(height * 476) / vbH}
      role="img"
      aria-label="ICA – I.C. Automatizări"
      className={`shrink-0 ${className ?? ""}`}
    >
      {/* I */}
      <rect x="0" y="0" width="40" height="160" rx="2" fill={SILVER} />
      {/* C */}
      <path
        fill={RED}
        d={LOGO_C}
      />
      {/* A */}
      <path
        fill={SILVER}
        stroke={SILVER}
        strokeWidth="4"
        strokeLinejoin="round"
        fillRule="evenodd"
        d={LOGO_A}
      />
      {underline && (
        <>
          <rect x="0" y="186" width="156" height="5" fill={RED} />
          <rect x="156" y="186" width="162" height="5" fill={SILVER} />
          <rect x="318" y="186" width="156" height="5" fill={RED} />
        </>
      )}
    </svg>
  );
}
