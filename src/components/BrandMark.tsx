/** Original product mark with GreenGrowth naming (no third-party logo artwork). */
export function BrandMark() {
  return (
    <span className="brand-mark-lockup">
      <span className="brand-mark-icon" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="8" fill="currentColor" />
          <path
            d="M16 7c-1.6 3.6-4.8 6-7.6 7 3.2.8 6.2 3 7.6 8.8 1.4-5.8 4.4-8 7.6-8.8C20.8 13 17.6 10.6 16 7Z"
            fill="#B7E0CF"
          />
          <circle cx="16" cy="24" r="2" fill="#F3E27A" />
        </svg>
      </span>
      <span className="brand-mark-words">
        <span className="brand-mark-title">GreenGrowth</span>
        <span className="brand-mark-sub">Tax platform prototype</span>
      </span>
    </span>
  )
}
