/** M-OS mark: an "M" whose centre joint is a node — every module connected through one system. */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label="M-OS" role="img">
      <defs>
        <linearGradient id="mos-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6366F1" /><stop offset="1" stopColor="#A855F7" /></linearGradient>
        <linearGradient id="mos-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#mos-g)" />
      <rect width="64" height="32" rx="16" fill="url(#mos-s)" />
      <path d="M15 45V21l17 16 17-16v24" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="37" r="5.5" fill="#fff" />
      <circle cx="32" cy="37" r="2.4" fill="#7C5CF2" />
    </svg>
  )
}
