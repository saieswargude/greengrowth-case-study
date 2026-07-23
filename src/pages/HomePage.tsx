import { useRole } from '../context/RoleContext'
import { ClientHomePage } from './ClientHomePage'
import { DashboardPage } from './DashboardPage'

/** Challenge 05 — same route, role-aware home. */
export function HomePage() {
  const { isClientLens } = useRole()
  return isClientLens ? <ClientHomePage /> : <DashboardPage />
}
