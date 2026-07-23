import { Link, useNavigate } from 'react-router-dom'
import { useRole } from '../context/RoleContext'
import { ROLES } from '../data/roles'
import type { RoleId } from '../types'

const STEPS = [
  {
    n: 1,
    title: 'Prioritized work queue',
    plain:
      'The home queue ranks returns by deadline pressure, blockers, and open AI flags so preparers know what to open first.',
    who: 'staff' as const,
    to: '/',
    cta: 'Open work queue',
  },
  {
    n: 2,
    title: 'Source document traceability',
    plain:
      'Open a return and select a field to see the source document region and transformation steps that produced the value.',
    who: 'staff' as const,
    to: '/returns/ret-chen-2025?field=f-wages',
    cta: 'Open return review',
  },
  {
    n: 3,
    title: 'AI confidence and correction',
    plain:
      'The trust panel shows confidence, rationale, evidence, and uncertainty, with Accept or Correct actions in place.',
    who: 'staff' as const,
    to: '/returns/ret-chen-2025?field=f-lt-gain',
    cta: 'Inspect low-confidence field',
  },
  {
    n: 4,
    title: 'Contextual collaboration',
    plain:
      'Threads are anchored to documents or issues, with client-visible messages separated from internal firm notes.',
    who: 'both' as const,
    to: '/returns/ret-chen-2025/messages?thread=thr-1099b',
    cta: 'Open messages',
  },
  {
    n: 5,
    title: 'Shared return status',
    plain:
      'Clients and staff share one progress model, with audience-appropriate labels and a clear next owner.',
    who: 'both' as const,
    to: '/status',
    cta: 'View return status',
  },
  {
    n: 6,
    title: 'Document library at scale',
    plain:
      'Search and filter a large document set, then move from summary to detail without losing context.',
    who: 'staff' as const,
    to: '/library',
    cta: 'Browse documents',
  },
  {
    n: 7,
    title: 'Field state affordances',
    plain:
      'Consistent badges communicate AI-suggested, needs-review, verified, corrected, and read-only states.',
    who: 'staff' as const,
    to: '/labels',
    cta: 'View field states',
  },
  {
    n: 8,
    title: 'Client first-run experience',
    plain:
      'Enter Client (individual) below. Inside the portal, firm tools and role switching stay locked until you leave.',
    who: 'tip' as const,
    to: '/',
    cta: 'Go to home',
  },
]

export function GuidePage() {
  const { setRoleId, roleId, isClientLens, personalMode } = useRole()
  const navigate = useNavigate()

  function enterRole(id: RoleId) {
    setRoleId(id)
    navigate('/')
  }

  const visibleSteps = STEPS.filter((step) => {
    if (!isClientLens) return true
    return step.who === 'both' || step.who === 'tip'
  }).map((step) => {
    if (!isClientLens) return step
    if (step.to.startsWith('/returns/') && !step.to.includes('/messages')) {
      return { ...step, to: '/status', cta: 'View return status' }
    }
    if (step.to.includes('/messages')) {
      return {
        ...step,
        to: `/returns/${roleId === 'business-owner' ? 'ret-hale-2025' : personalMode ? 'ret-ortiz-personal' : 'ret-chen-2025'}/messages`,
      }
    }
    return step
  })

  return (
    <div className="guide-page">
      <div className="guide-hero">
        <p className="eyebrow">GreenGrowth CPAs · product prototype</p>
        <h1>
          Tax platform
          <br />
          product overview
        </h1>
        <p className="lede">
          Interactive prototype covering collaboration, traceability, role-aware workflows,
          and trustworthy AI presentation. Branding mark and imagery are original stand-ins;
          sample clients and documents are simulated.
        </p>
        <div className="guide-quick">
          <button type="button" className="btn primary" onClick={() => enterRole('preparer')}>
            Enter preparer view
          </button>
          <button
            type="button"
            className="btn"
            style={{ background: 'var(--forest)', color: 'white' }}
            onClick={() => enterRole('taxpayer')}
          >
            Enter client portal
          </button>
        </div>
        <p className="muted tip-line">
          Current session:{' '}
          <strong>
            {personalMode ? 'personal return' : isClientLens ? 'client portal' : 'firm workspace'}
          </strong>
          . Client portals lock firm routes (not just the nav); switch roles here or with Leave
          portal.
        </p>
      </div>

      <section className="guide-roles" aria-label="Demo role switcher">
        <div className="page-head" style={{ marginBottom: '0.75rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Demo control room</h2>
            <p style={{ margin: '0.35rem 0 0' }}>
              This prototype has no real login. Choose a persona here. Once you enter a{' '}
              <strong>client</strong> role, firm tools are route-guarded until you leave —
              mirroring how auth would separate clients from staff.
            </p>
          </div>
        </div>
        <div className="role-picker-grid">
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`role-picker-card ${roleId === r.id && !personalMode ? 'active' : ''}`}
              onClick={() => enterRole(r.id)}
            >
              <span className="role-picker-kind">{r.kind === 'client' ? 'Client' : 'Firm'}</span>
              <strong>{r.label}</strong>
              <span className="muted">{r.personName}</span>
            </button>
          ))}
        </div>
      </section>

      <ol className="guide-steps">
        {visibleSteps.map((step) => (
          <li key={step.n} className="guide-step">
            <div className="guide-num">{step.n}</div>
            <div className="guide-body">
              <h2>{step.title}</h2>
              <p>{step.plain}</p>
              {step.who === 'tip' ? (
                <p className="guide-hint">
                  {isClientLens ? (
                    <>
                      You are already in a client session. Use <strong>Leave portal</strong> in
                      the header to return here and switch personas.
                    </>
                  ) : (
                    <>
                      Use <strong>Enter client portal</strong> above, or pick{' '}
                      <strong>Client (individual)</strong> in the demo control room.
                    </>
                  )}
                </p>
              ) : (
                <Link to={step.to} className="btn primary guide-cta">
                  {step.cta} →
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="guide-footer-card">
        <h2>Implementation scope</h2>
        <ul className="friendly-list">
          <li>
            <strong>Implemented:</strong> navigation, prioritization logic, field review,
            accept/correct persistence, messaging, and client/firm session separation
            (nav + route guards).
          </li>
          <li>
            <strong>Simulated:</strong> OCR/extraction, LLM outputs, real authentication, and
            persistence services beyond local browser storage.
          </li>
        </ul>
      </div>

      <div className="guide-footer-card decisions-card">
        <h2>Design decisions</h2>
        <ul className="friendly-list">
          <li>
            <strong>Queue ranking:</strong> Surface deadline risk, blockers, and AI flags —
            not vanity metrics — so the first click is the next real action.
          </li>
          <li>
            <strong>Internal notes:</strong> Keep firm discussion on the same document
            thread without exposing it to clients.
          </li>
          <li>
            <strong>AI trust:</strong> Show summary, rationale, evidence, and uncertainty
            with Accept/Correct in place — not a dump of model internals.
          </li>
          <li>
            <strong>Permissions:</strong> Client portals lock firm role switching and staff
            routes; Overview is the demo control room. Real product = auth + org membership.
          </li>
        </ul>
      </div>
    </div>
  )
}
