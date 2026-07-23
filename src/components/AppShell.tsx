import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useRole } from '../context/RoleContext'
import { CLIENT_NAV, ROLES, STAFF_NAV, primaryReturnId } from '../data/roles'
import { BrandMark } from './BrandMark'
import type { RoleId } from '../types'

function permissionText(
  roleId: RoleId,
  kind: 'client' | 'staff',
  personalMode: boolean,
): string {
  if (kind === 'client' || personalMode) {
    return personalMode ? 'Personal return context' : 'Client portal'
  }
  if (roleId === 'reviewer') return 'Verify allowed · Edit restricted'
  return 'Accept & correct allowed'
}

export function AppShell() {
  const {
    role,
    roleId,
    setRoleId,
    isClientLens,
    personalMode,
    setPersonalMode,
    resetOnboarding,
  } = useRole()
  const navigate = useNavigate()
  const homeReturnId = primaryReturnId(roleId, personalMode)
  const nav = [
    ...(isClientLens ? CLIENT_NAV : STAFF_NAV),
    { to: `/returns/${homeReturnId}/messages`, label: 'Messages' },
  ]
  const [menuOpen, setMenuOpen] = useState(false)

  /** True client roles (not seasonal staff peeking at personal return). */
  const lockedInClientPortal = role.kind === 'client'

  function leaveClientPortal() {
    setRoleId('preparer')
    setMenuOpen(false)
    navigate('/guide')
  }

  function sessionControls(placement: 'desktop' | 'mobile') {
    const close = () => setMenuOpen(false)

    if (lockedInClientPortal) {
      return (
        <>
          {placement === 'desktop' && (
            <span
              className="pill portal-lock-pill"
              title="Role switching is disabled inside the client portal"
            >
              Signed in · client
            </span>
          )}
          <button
            type="button"
            className="pill"
            onClick={() => {
              resetOnboarding()
              close()
            }}
          >
            Reset onboarding
          </button>
          <button
            type="button"
            className="btn leave-portal-btn"
            onClick={() => {
              leaveClientPortal()
              close()
            }}
          >
            Leave portal
          </button>
        </>
      )
    }

    if (personalMode) {
      return (
        <button
          type="button"
          className="btn leave-portal-btn"
          onClick={() => {
            setPersonalMode(false)
            close()
            navigate('/')
          }}
        >
          Back to firm workspace
        </button>
      )
    }

    return (
      <>
        <label className="role-switch">
          <span className="role-switch-label">View as</span>
          <select
            value={roleId}
            onChange={(e) => {
              const next = e.target.value as RoleId
              setRoleId(next)
              close()
              navigate('/')
            }}
            aria-label="Switch firm role view"
          >
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label} — {r.personName}
              </option>
            ))}
          </select>
        </label>

        {role.alsoHasPersonalReturn && (
          <button
            type="button"
            className="pill toggle"
            onClick={() => {
              setPersonalMode(true)
              close()
              navigate('/')
            }}
          >
            Open personal return
          </button>
        )}
      </>
    )
  }

  return (
    <div className={`app-shell ${isClientLens ? 'client-lens' : 'staff-lens'}`}>
      <header className="topbar">
        <NavLink to="/guide" className="brand" aria-label="GreenGrowth home">
          <BrandMark />
        </NavLink>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav
          id="primary-nav"
          className={`main-nav ${menuOpen ? 'open' : ''}`}
          aria-label="Primary"
        >
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          {!isClientLens && (
            <NavLink
              to={`/returns/${homeReturnId}`}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              Return review
            </NavLink>
          )}
          {!isClientLens && (
            <NavLink
              to="/labels"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              Field states
            </NavLink>
          )}

          <div className="mobile-session-controls" aria-label="Session controls">
            <div className="mobile-session-label">Session</div>
            {sessionControls('mobile')}
          </div>
        </nav>

        <div className="topbar-meta desktop-session-controls">{sessionControls('desktop')}</div>
      </header>

      {lockedInClientPortal && (
        <div className="portal-lock-banner" role="status">
          <span>
            <strong>Client portal</strong> as {role.personName}. Firm tools stay hidden
            here.
          </span>
          <button type="button" className="portal-lock-link" onClick={leaveClientPortal}>
            Exit to overview →
          </button>
        </div>
      )}

      {personalMode && (
        <div className="portal-lock-banner personal-mode-banner" role="status">
          <span>
            <strong>Personal return</strong> view. Firm queue is paused until you return.
          </span>
          <button
            type="button"
            className="portal-lock-link"
            onClick={() => {
              setPersonalMode(false)
              navigate('/')
            }}
          >
            Back to firm →
          </button>
        </div>
      )}

      <div className="who-bar">
        <span className="who-bar-text">
          Signed in as <strong>{role.personName}</strong>
          <span className="who-bar-detail">
            {' '}
            ({role.label}) — {role.description}
          </span>
        </span>
        <span className="who-bar-actions">
          <span className="pill permission-pill">
            {permissionText(roleId, role.kind, personalMode)}
          </span>
          <NavLink to="/guide" className="who-bar-link">
            Overview →
          </NavLink>
        </span>
      </div>

      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
