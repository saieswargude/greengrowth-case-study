import type { RoleProfile, RoleId } from '../types'

export const ROLE_IDS: RoleId[] = [
  'taxpayer',
  'business-owner',
  'preparer',
  'reviewer',
  'firm-admin',
  'seasonal-staff',
]

export function isRoleId(value: string | null | undefined): value is RoleId {
  return !!value && ROLE_IDS.includes(value as RoleId)
}

/** Default return for Messages / Return review nav by role context. */
export function primaryReturnId(roleId: RoleId, personalMode: boolean): string {
  if (personalMode) return 'ret-ortiz-personal'
  if (roleId === 'business-owner') return 'ret-hale-2025'
  if (roleId === 'taxpayer') return 'ret-chen-2025'
  return 'ret-chen-2025'
}

export const ROLES: RoleProfile[] = [
  {
    id: 'taxpayer',
    label: 'Client (individual)',
    personName: 'Maya Chen',
    description: 'Client portal with prioritized next actions and return progress.',
    kind: 'client',
  },
  {
    id: 'business-owner',
    label: 'Client (business)',
    personName: 'Jordan Hale',
    description: 'Business client view for entity return status and requests.',
    kind: 'client',
  },
  {
    id: 'preparer',
    label: 'Tax preparer',
    personName: 'Sai Gude',
    description: 'Preparation queue, return review, and AI-assisted field validation.',
    kind: 'staff',
  },
  {
    id: 'reviewer',
    label: 'Reviewer',
    personName: 'Alex Rivera',
    description: 'Quality review queue with verification-focused permissions.',
    kind: 'staff',
  },
  {
    id: 'firm-admin',
    label: 'Firm administrator',
    personName: 'Priya Shah',
    description: 'Firm-wide workload visibility and staffing oversight.',
    kind: 'staff',
  },
  {
    id: 'seasonal-staff',
    label: 'Seasonal staff',
    personName: 'Sam Ortiz',
    description: 'Guided staff tools, including a personal return context switch.',
    kind: 'staff',
    alsoHasPersonalReturn: true,
    personalReturnId: 'ret-ortiz-personal',
  },
]

export function getRole(id: RoleId): RoleProfile {
  return ROLES.find((r) => r.id === id) ?? ROLES[2]
}

export const STAFF_NAV = [
  { to: '/guide', label: 'Overview' },
  { to: '/', label: 'Work queue' },
  { to: '/status', label: 'Return status' },
  { to: '/library', label: 'Documents' },
] as const

export const CLIENT_NAV = [
  { to: '/guide', label: 'Overview' },
  { to: '/', label: 'Home' },
  { to: '/status', label: 'My return' },
] as const
