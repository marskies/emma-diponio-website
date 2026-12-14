// One line-drawn mark per series, used on article covers. Decorative only
// (aria-hidden): the series name is always printed next to it.

const PATHS = {
  // The Verdict: a balance
  verdict: (
    <>
      <path d="M32 10v44M18 54h28M12 20h40" />
      <path d="M12 20l-8 16h16zM52 20l-8 16h16z" />
      <circle cx="32" cy="10" r="2.5" />
    </>
  ),
  // Decoded: a lens over lines of text
  decoded: (
    <>
      <path d="M8 16h26M8 26h18M8 36h14" />
      <circle cx="38" cy="34" r="12" />
      <path d="M47 43l10 10" />
    </>
  ),
  // What Your Scan Knows: a cross-section, like an axial CT slice
  scans: (
    <>
      <ellipse cx="32" cy="32" rx="24" ry="20" />
      <ellipse cx="32" cy="32" rx="15" ry="12" />
      <circle cx="32" cy="32" r="4" />
      <path d="M32 8v6M32 50v6M4 32h6M54 32h6" />
    </>
  ),
  // Case Files: a file folder
  cases: (
    <>
      <path d="M6 18h18l5 6h29v28H6z" />
      <path d="M14 34h22M14 42h30" />
    </>
  ),
};

export default function SeriesGlyph({ series, size = 64, color = '#C4A265', opacity = 1 }) {
  const art = PATHS[series] || PATHS.decoded;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ opacity, flexShrink: 0 }}
    >
      {art}
    </svg>
  );
}
