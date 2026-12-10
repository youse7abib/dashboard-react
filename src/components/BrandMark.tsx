export const BrandMark = ({ size = 32 }: { size?: number }) => (
  <svg
    className="brand-mark"
    width={size}
    height={size}
    viewBox="0 0 32 32"
    role="img"
    aria-label="Meridian"
    focusable="false"
  >
    <rect width="32" height="32" rx="7.5" fill="var(--accent)" />
    <path
      d="M9 22.6V10.2L16 17.4L23 10.2V22.6"
      fill="none"
      stroke="var(--accent-ink)"
      strokeWidth="3.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
