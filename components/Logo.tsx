/** Mohr mark: an emerald-cut gem set in gold, which doubles as a seal. */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <polygon
        points="9,3 23,3 29,9 29,23 23,29 9,29 3,23 3,9"
        fill="#0b6b4d"
        stroke="#b8892b"
        strokeWidth="1.4"
      />
      <polygon
        points="12,9 20,9 23,12 23,20 20,23 12,23 9,20 9,12"
        fill="#1a8a66"
      />
      <g stroke="#064a36" strokeWidth="0.9">
        <line x1="9" y1="3" x2="12" y2="9" />
        <line x1="23" y1="3" x2="20" y2="9" />
        <line x1="29" y1="9" x2="23" y2="12" />
        <line x1="29" y1="23" x2="23" y2="20" />
        <line x1="23" y1="29" x2="20" y2="23" />
        <line x1="9" y1="29" x2="12" y2="23" />
        <line x1="3" y1="23" x2="9" y2="20" />
        <line x1="3" y1="9" x2="9" y2="12" />
      </g>
    </svg>
  );
}
