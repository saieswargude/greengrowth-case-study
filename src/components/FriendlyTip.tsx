import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

/** Contextual guidance callout */
export function FriendlyTip({
  title,
  children,
  to,
  cta,
}: {
  title: string
  children: ReactNode
  to?: string
  cta?: string
}) {
  return (
    <aside className="friendly-tip" role="note">
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
      {to && cta && (
        <Link to={to} className="btn tip-btn">
          {cta}
        </Link>
      )}
    </aside>
  )
}
