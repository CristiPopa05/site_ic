/** Logo provizoriu (monogramă IC) până primim logo-ul oficial în format vectorial. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect x="0.5" y="0.5" width="31" height="31" rx="8" fill="#0d1117" stroke="#ff7a1a" strokeOpacity="0.6" />
      <path d="M10 9v14" stroke="#ff7a1a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23 11.5a6 6 0 1 0 0 9" stroke="#e8edf3" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="23" cy="11.5" r="1.6" fill="#38e1ff" />
    </svg>
  );
}
