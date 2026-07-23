import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useRole } from '../context/RoleContext'
import { OPENABLE_RETURN_IDS } from '../data/mock'
import { statusSnapshots } from '../data/status'
import { StatusTimeline } from '../components/StatusAndContext'
import type { StatusSnapshot } from '../types'

function uploadKey(returnId: string) {
  return `gg-doc-uploaded:${returnId}`
}

function completeKey(returnId: string) {
  return `gg-return-complete:${returnId}`
}

/** Reflect simulated review/upload progress stored in localStorage. */
function withSessionOverrides(snap: StatusSnapshot): StatusSnapshot {
  const uploaded = localStorage.getItem(uploadKey(snap.returnId)) === '1'
  const complete = localStorage.getItem(completeKey(snap.returnId)) === '1'

  if (snap.returnId === 'ret-nguyen' && uploaded && !complete) {
    return {
      ...snap,
      stage: 'preparer-review',
      blocked: false,
      blockReason: null,
      nextOwner: 'preparer',
      sharedHeadline: 'Thanks — your Form 1098 arrived. Your preparer is reviewing it.',
      nextActionClient: 'No action needed unless we message you.',
      nextActionStaff: 'Review extracted mortgage interest and accept Schedule A.',
      percentComplete: Math.max(snap.percentComplete, 58),
    }
  }

  if (complete) {
    return {
      ...snap,
      stage: 'partner-review',
      blocked: false,
      blockReason: null,
      nextOwner: 'partner',
      sharedHeadline: 'Preparer review is complete — a partner is doing the final check.',
      nextActionClient: 'Nothing to do. We’ll notify you when it’s ready to sign.',
      nextActionStaff: 'Partner review: confirm settled fields and sign off.',
      percentComplete: Math.max(snap.percentComplete, 88),
    }
  }

  return snap
}

export function StatusPage() {
  const { isClientLens, role, personalMode } = useRole()

  const list = useMemo(() => {
    const base = isClientLens
      ? statusSnapshots.filter((s) => {
          if (role.id === 'business-owner') return s.returnId === 'ret-hale-2025'
          if (personalMode) return s.returnId === 'ret-ortiz-personal'
          return s.returnId === 'ret-chen-2025'
        })
      : statusSnapshots
    return base.map(withSessionOverrides)
  }, [isClientLens, role.id, personalMode])

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Return status</h1>
          <p>
            A shared progress model for clients and staff. Labels adapt by audience while
            stages and next ownership stay aligned.
          </p>
        </div>
      </div>

      <div className="status-grid">
        {list.map((snap) => (
          <div key={snap.returnId} className="status-wrap">
            <div className="status-wrap-head">
              <h2>{snap.clientName}</h2>
              {OPENABLE_RETURN_IDS.has(snap.returnId) &&
                (isClientLens ? (
                  <Link
                    to={`/returns/${snap.returnId}/messages`}
                    className="cta-chip"
                  >
                    Open messages →
                  </Link>
                ) : (
                  <Link to={`/returns/${snap.returnId}`} className="cta-chip">
                    Open return →
                  </Link>
                ))}
            </div>
            <StatusTimeline snapshot={snap} />
          </div>
        ))}
      </div>
    </div>
  )
}
