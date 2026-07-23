import { Link } from 'react-router-dom'
import { useRole } from '../context/RoleContext'
import { clientTasksMaya } from '../data/collaboration'
import { getStatus } from '../data/status'
import { StatusTimeline } from '../components/StatusAndContext'

export function ClientHomePage() {
  const { role, clientOnboarded, completeOnboarding, personalMode } = useRole()
  const returnId =
    role.id === 'business-owner'
      ? 'ret-hale-2025'
      : personalMode
        ? 'ret-ortiz-personal'
        : 'ret-chen-2025'
  const status = getStatus(returnId) ?? getStatus('ret-chen-2025')
  const tasks =
    role.id === 'business-owner'
      ? [
          {
            ...clientTasksMaya[0],
            id: 'bo1',
            title: 'Nothing blocking you',
            detail: 'Partner review is in progress — we’ll message if needed.',
            status: 'done' as const,
            linkedPath: '/status',
          },
        ]
      : personalMode
        ? [
            {
              ...clientTasksMaya[0],
              id: 'sam1',
              title: 'Upload your W-2',
              detail: 'Personal return for Sam Ortiz (staff with dual context).',
              status: 'todo' as const,
              linkedPath: '/returns/ret-ortiz-personal/messages?thread=thr-ortiz-w2',
            },
          ]
        : clientTasksMaya
  const next = tasks.find((t) => t.status !== 'done')

  if (!clientOnboarded) {
    return (
      <div className="first-run">
        <p className="eyebrow">Welcome to GreenGrowth</p>
        <h1>
          {role.personName.split(' ')[0]}, your next required action is ready.
        </h1>
        <p className="lede">
          Complete this step first. Additional portal sections appear as they become
          relevant to your return.
        </p>

        <div className="hero-action">
          <div>
            <div className="muted">Primary action</div>
            <h2>{next?.title ?? 'Review return status'}</h2>
            <p>{next?.detail ?? status?.nextActionClient}</p>
            <div className="actions" style={{ marginTop: '1rem', maxWidth: 360 }}>
              <Link
                to={next?.linkedPath ?? '/status'}
                className="btn primary"
                onClick={completeOnboarding}
                style={{ textAlign: 'center', textDecoration: 'none' }}
              >
                Continue →
              </Link>
              <button type="button" className="btn" onClick={completeOnboarding}>
                Go to home
              </button>
            </div>
          </div>
          <ul className="deferred">
            <li>
              <strong>Deferred for now</strong>
              <span>Advanced menus, prior-year archives, and filing settings</span>
            </li>
            <li>
              <strong>Available when needed</strong>
              <span>Messages from your preparer and return progress</span>
            </li>
          </ul>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Welcome, {role.personName.split(' ')[0]}</h1>
          <p>
            Items that require your attention appear here. Remaining work stays with your
            tax team until review or signature is needed.
          </p>
        </div>
      </div>

      <div className="client-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Required actions</h2>
            <span className="muted">{tasks.filter((t) => t.status !== 'done').length} open</span>
          </div>
          <div className="panel-body field-list">
            {tasks.map((task) => (
              <Link
                key={task.id}
                to={task.linkedPath}
                className={`field-row task-${task.status}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div className="field-top">
                  <div>
                    <div className="field-label">{task.urgency} · {task.linkedType}</div>
                    <div className="field-name">{task.title}</div>
                  </div>
                  <span className={`state-badge ${task.status === 'done' ? 'verified' : 'needs-review'}`}>
                    {task.status}
                  </span>
                </div>
                <p className="muted" style={{ margin: 0 }}>
                  {task.detail}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section>{status && <StatusTimeline snapshot={status} compact />}</section>
      </div>
    </div>
  )
}
