import { Link, useLocation } from 'react-router-dom'
import type { StatusSnapshot } from '../types'
import { STATUS_CLIENT_LABEL, STATUS_STAFF_LABEL } from '../data/status'
import { useRole } from '../context/RoleContext'

export function StatusTimeline({
  snapshot,
  compact = false,
}: {
  snapshot: StatusSnapshot
  compact?: boolean
}) {
  const { isClientLens } = useRole()

  return (
    <div className={`status-card ${compact ? 'compact' : ''}`}>
      <div className="status-head">
        <div>
          <div className="status-kicker">
            {isClientLens
              ? STATUS_CLIENT_LABEL[snapshot.stage]
              : STATUS_STAFF_LABEL[snapshot.stage]}
          </div>
          <h2>{snapshot.sharedHeadline}</h2>
          <p className="muted">
            Next up:{' '}
            <strong>
              {isClientLens ? snapshot.nextActionClient : snapshot.nextActionStaff}
            </strong>
            {' · '}
            Owner: {snapshot.nextOwner}
          </p>
        </div>
        <div className="status-ring" aria-label={`${snapshot.percentComplete}% complete`}>
          <strong>{snapshot.percentComplete}%</strong>
          <span>complete</span>
        </div>
      </div>

      {snapshot.blocked && (
        <div className="block-banner">
          Blocked{snapshot.blockReason ? `: ${snapshot.blockReason}` : ''}
        </div>
      )}

      <ol className="timeline">
        {snapshot.events.map((ev) => (
          <li key={ev.id} className={ev.done ? 'done' : 'pending'}>
            <span className="tl-dot" />
            <div>
              <strong>{isClientLens ? ev.clientLabel : ev.staffLabel}</strong>
              <div className="muted">
                {ev.owner}
                {ev.at ? ` · ${ev.at}` : ' · upcoming'}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function ContextBar({
  crumbs,
  related,
}: {
  crumbs: Array<{ label: string; to?: string }>
  related: Array<{ label: string; to: string; hint?: string }>
}) {
  const location = useLocation()

  return (
    <div className="context-bar">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        {crumbs.map((c, i) => (
          <span key={`${c.label}-${i}`} className="crumb">
            {i > 0 && <span className="crumb-sep">/</span>}
            {c.to ? <Link to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
          </span>
        ))}
      </nav>
      <div className="related-links">
        <span className="related-label">Related</span>
        {related.map((r) => (
          <Link
            key={r.to}
            to={r.to}
            className={`related-chip ${location.pathname + location.search === r.to || location.pathname === r.to.split('?')[0] ? 'active' : ''}`}
            title={r.hint}
          >
            {r.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
