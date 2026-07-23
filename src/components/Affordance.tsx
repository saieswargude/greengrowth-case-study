import type { FieldState } from '../types'

export const AFFORDANCE_LABEL: Record<FieldState, string> = {
  'ai-suggested': 'AI suggested',
  'needs-review': 'Needs review',
  verified: 'Verified',
  corrected: 'Corrected',
  locked: 'Read-only',
}

export const AFFORDANCE_HINT: Record<FieldState, string> = {
  'ai-suggested': 'Review source evidence, then accept or edit',
  'needs-review': 'Requires preparer or reviewer decision',
  verified: 'Accepted — reopen to inspect source trace',
  corrected: 'Human override recorded',
  locked: 'Informational mapping — not editable on this screen',
}

export function AffordanceBadge({ state }: { state: FieldState }) {
  return (
    <span className={`state-badge ${state}`} title={AFFORDANCE_HINT[state]}>
      {AFFORDANCE_LABEL[state]}
    </span>
  )
}

export function AffordanceLegend() {
  return (
    <div className="legend" aria-label="Field state legend">
      {(Object.keys(AFFORDANCE_LABEL) as FieldState[]).map((key) => (
        <span key={key} className={`state-badge ${key}`} title={AFFORDANCE_HINT[key]}>
          {AFFORDANCE_LABEL[key]}
        </span>
      ))}
    </div>
  )
}
