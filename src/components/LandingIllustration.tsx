export default function LandingIllustration() {
  return (
    <svg
      className="landing-illustration"
      viewBox="0 0 480 440"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="illus-accent" cx="330" cy="140" r="112" />

      <g transform="rotate(8 260 270)">
        <rect
          className="illus-page-back"
          x="150"
          y="120"
          width="230"
          height="290"
          rx="14"
        />
      </g>

      <g transform="rotate(-6 225 265)">
        <rect
          className="illus-page"
          x="110"
          y="110"
          width="230"
          height="290"
          rx="14"
        />
        <rect className="illus-ink" x="138" y="146" width="130" height="14" rx="7" />
        <rect className="illus-muted" x="138" y="178" width="174" height="8" rx="4" />
        <rect className="illus-muted" x="138" y="198" width="160" height="8" rx="4" />
        <rect className="illus-accent" x="138" y="228" width="174" height="84" rx="8" />
        <rect className="illus-muted" x="138" y="330" width="170" height="8" rx="4" />
        <rect className="illus-muted" x="138" y="350" width="120" height="8" rx="4" />
      </g>

      <path
        className="illus-line"
        d="M24 70 C 130 6, 214 112, 168 186 S 52 300, 142 346 S 318 330, 388 410"
      />
      <circle className="illus-ink" cx="24" cy="70" r="6" />
      <circle className="illus-ink" cx="388" cy="410" r="6" />
      <circle className="illus-dot" cx="438" cy="262" r="5" />
      <circle className="illus-dot" cx="410" cy="318" r="3" />
      <circle className="illus-dot" cx="452" cy="330" r="4" />
      <circle className="illus-dot" cx="64" cy="402" r="4" />
      <circle className="illus-dot" cx="36" cy="346" r="3" />
    </svg>
  );
}
