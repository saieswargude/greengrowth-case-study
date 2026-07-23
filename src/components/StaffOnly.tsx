import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useRole } from '../context/RoleContext'

/** Blocks firm-only tools while the session is in a client portal / personal-return lens. */
export function StaffOnly({ children }: { children: ReactNode }) {
  const { isClientLens } = useRole()
  const location = useLocation()

  if (isClientLens) {
    return (
      <Navigate
        to="/"
        replace
        state={{ fromStaffRoute: location.pathname + location.search }}
      />
    )
  }

  return children
}
