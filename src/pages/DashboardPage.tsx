import { Link } from 'react-router-dom'
import {
  STAGE_LABEL,
  OPENABLE_RETURN_IDS,
  prioritizedQueue,
  scoreUrgency,
  urgencyLabel,
} from '../data/mock'
import { useEffect, useMemo, useState } from 'react'
import type { Urgency } from '../types'
import { useRole } from '../context/RoleContext'
import { FriendlyTip } from '../components/FriendlyTip'

function nextAction(item: {
  blockingIssue: string | null
  stage: keyof typeof STAGE_LABEL
  aiFlags: number
  openQuestions: number
}): string {
  if (item.blockingIssue) return item.blockingIssue
  if (item.stage === 'client-questions') return 'Follow up on open client requests'
  if (item.aiFlags > 0) return `Review ${item.aiFlags} AI flag${item.aiFlags > 1 ? 's' : ''}`
  if (item.openQuestions > 0)
    return `Resolve ${item.openQuestions} open question${item.openQuestions > 1 ? 's' : ''}`
  if (item.stage === 'ready-to-file') return 'Complete sign-off and e-file'
  return `Continue ${STAGE_LABEL[item.stage].toLowerCase()}`
}

const DETAIL_IDS = OPENABLE_RETURN_IDS

export function DashboardPage() {
  const { role } = useRole()
  const defaultScope =
    role.id === 'firm-admin' || role.id === 'reviewer' ? 'all' : 'mine'
  const [scope, setScope] = useState<'mine' | 'all'>(defaultScope)

  useEffect(() => {
    setScope(defaultScope)
  }, [defaultScope])

  const queue = useMemo(() => {
    let list = prioritizedQueue(scope).map((item) => {
      const uploaded = localStorage.getItem(`gg-doc-uploaded:${item.id}`) === '1'
      const complete = localStorage.getItem(`gg-return-complete:${item.id}`) === '1'
      if (item.id === 'ret-nguyen' && uploaded && !complete) {
        return {
          ...item,
          blockingIssue: null,
          stage: 'preparer-review' as const,
          score: scoreUrgency({
            ...item,
            blockingIssue: null,
            stage: 'preparer-review',
          }),
        }
      }
      if (complete) {
        return {
          ...item,
          blockingIssue: null,
          stage: 'partner-review' as const,
          score: scoreUrgency({
            ...item,
            blockingIssue: null,
            stage: 'partner-review',
          }),
        }
      }
      return item
    })
    if (role.id === 'reviewer') {
      list = list.filter(
        (q) =>
          q.stage === 'partner-review' || q.stage === 'preparer-review' || q.aiFlags > 0,
      )
    }
    if (role.id === 'seasonal-staff') {
      list = list.filter(
        (q) => q.stage === 'intake' || q.stage === 'extraction' || q.preparer === 'You',
      )
    }
    return [...list].sort((a, b) => b.score - a.score)
  }, [scope, role.id])

  const critical = queue.filter((q) => urgencyLabel(q.score) === 'critical').length
  const dueSoon = queue.filter((q) => {
    const days =
      (new Date(q.dueDate).getTime() - new Date('2026-07-23T12:00:00').getTime()) /
      (1000 * 60 * 60 * 24)
    return days <= 3
  }).length
  const aiFlags = queue.reduce((sum, q) => sum + q.aiFlags, 0)
  const blocked = queue.filter((q) => q.blockingIssue).length

  const title =
    role.id === 'reviewer'
      ? 'Review queue'
      : role.id === 'firm-admin'
        ? 'Firm workload'
        : role.id === 'seasonal-staff'
          ? 'Assigned work queue'
          : 'Work queue'

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          <p>
            Ranked by deadline risk, blockers, AI flags, and idle time. Open a return to
            review source traces and AI confidence.
          </p>
        </div>
        <div className="segmented" role="group" aria-label="Queue scope">
          <button
            type="button"
            aria-pressed={scope === 'mine'}
            onClick={() => setScope('mine')}
          >
            My assignments
          </button>
          <button
            type="button"
            aria-pressed={scope === 'all'}
            onClick={() => setScope('all')}
          >
            Firm queue
          </button>
        </div>
      </div>

      <FriendlyTip title="Suggested starting points">
        Open <Link to="/returns/ret-chen-2025">Maya Chen</Link> (AI confidence),{' '}
        <Link to="/returns/ret-nguyen">Priya Nguyen</Link> (blocked request),{' '}
        <Link to="/returns/ret-weiss">Elena Weiss</Link> (reviewer-friendly flags), or{' '}
        <Link to="/returns/ret-ortiz-personal">Sam Ortiz</Link> (personal return).
      </FriendlyTip>

      <div className="stats">
        <div className="stat">
          <div className="stat-label">Critical</div>
          <div className="stat-value">{critical}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Due ≤ 3 days</div>
          <div className="stat-value">{dueSoon}</div>
        </div>
        <div className="stat">
          <div className="stat-label">AI flags</div>
          <div className="stat-value">{aiFlags}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Blocked</div>
          <div className="stat-value">{blocked}</div>
        </div>
      </div>

      <div className="queue">
        {queue.map((item, index) => {
          const urgency = urgencyLabel(item.score) as Urgency
          const clickable = DETAIL_IDS.has(item.id)
          const body = (
            <>
              <div className={`urgency ${urgency}`}>{urgency}</div>
              <div className="work-main">
                <h2>{item.clientName}</h2>
                <div className="work-meta">
                  <span>{STAGE_LABEL[item.stage]}</span>
                  <span>Due {item.dueDate}</span>
                  <span>
                    {item.preparer === 'You' ? 'Assigned to you' : item.preparer}
                  </span>
                  <span>~{item.estimatedHoursLeft}h remaining</span>
                </div>
                <div className="work-next">{nextAction(item)}</div>
              </div>
              <div className="work-aside">
                <div className="score">
                  {item.score}
                  <span>priority</span>
                </div>
                {clickable ? (
                  <span className="cta-chip">Open review →</span>
                ) : (
                  <span className="muted" title="Included for prioritization volume; full review is demo’d on five returns">
                    Prioritization only
                  </span>
                )}
              </div>
            </>
          )

          if (clickable) {
            return (
              <Link
                key={item.id}
                to={`/returns/${item.id}`}
                className="work-card"
                style={{ animationDelay: `${index * 0.04}s` }}
              >
                {body}
              </Link>
            )
          }

          return (
            <div
              key={item.id}
              className="work-card work-card-static"
              style={{ animationDelay: `${index * 0.04}s` }}
              aria-disabled="true"
            >
              {body}
            </div>
          )
        })}
        {queue.length === 0 && (
          <div className="empty">No items match this role’s queue filters.</div>
        )}
      </div>
    </div>
  )
}
