import {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
  type ReactNode,
} from 'react'
import type { RoleId, RoleProfile } from '../types'
import { getRole, isRoleId } from '../data/roles'

interface RoleContextValue {
  role: RoleProfile
  roleId: RoleId
  setRoleId: (id: RoleId) => void
  /** Seasonal staff viewing personal return as taxpayer */
  personalMode: boolean
  setPersonalMode: (v: boolean) => void
  clientOnboarded: boolean
  completeOnboarding: () => void
  resetOnboarding: () => void
  isClientLens: boolean
}

const RoleContext = createContext<RoleContextValue | null>(null)

const ROLE_KEY = 'gg-role'

function onboardStorageKey(roleId: RoleId, personalMode: boolean) {
  if (personalMode) return 'gg-client-onboarded:seasonal-personal'
  return `gg-client-onboarded:${roleId}`
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [roleId, setRoleIdState] = useState<RoleId>(() => {
    const saved = localStorage.getItem(ROLE_KEY)
    return isRoleId(saved) ? saved : 'preparer'
  })
  const [personalMode, setPersonalMode] = useState(false)
  const [clientOnboarded, setClientOnboarded] = useState(false)

  const role = useMemo(() => getRole(roleId), [roleId])

  useEffect(() => {
    const key = onboardStorageKey(roleId, personalMode)
    setClientOnboarded(localStorage.getItem(key) === '1')
  }, [roleId, personalMode])

  function setRoleId(id: RoleId) {
    setRoleIdState(id)
    localStorage.setItem(ROLE_KEY, id)
    setPersonalMode(false)
  }

  function completeOnboarding() {
    const key = onboardStorageKey(roleId, personalMode)
    setClientOnboarded(true)
    localStorage.setItem(key, '1')
  }

  function resetOnboarding() {
    const key = onboardStorageKey(roleId, personalMode)
    setClientOnboarded(false)
    localStorage.removeItem(key)
  }

  // Clear personal context when switching away from dual-hat roles.
  useEffect(() => {
    if (!role.alsoHasPersonalReturn) setPersonalMode(false)
  }, [role.alsoHasPersonalReturn])

  const isClientLens = role.kind === 'client' || personalMode

  const value: RoleContextValue = {
    role,
    roleId,
    setRoleId,
    personalMode,
    setPersonalMode,
    clientOnboarded,
    completeOnboarding,
    resetOnboarding,
    isClientLens,
  }

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>
}

export function useRole() {
  const ctx = useContext(RoleContext)
  if (!ctx) throw new Error('useRole must be used within RoleProvider')
  return ctx
}
