import { AffordanceLegend, AFFORDANCE_HINT } from '../components/Affordance'
import { FriendlyTip } from '../components/FriendlyTip'
import type { FieldState } from '../types'

const SAMPLES: Array<{ state: FieldState; value: string; label: string; plain: string }> =
  [
    {
      state: 'ai-suggested',
      value: '28,640',
      label: 'Federal tax withheld',
      plain: 'AI-proposed value. Inspect evidence, then accept or correct.',
    },
    {
      state: 'needs-review',
      value: '3,230',
      label: 'Short-term capital gain',
      plain: 'Requires human review before the return can proceed cleanly.',
    },
    {
      state: 'verified',
      value: '148,250',
      label: 'Wages',
      plain: 'Accepted by a preparer or reviewer. Source trace remains available.',
    },
    {
      state: 'corrected',
      value: '7,300',
      label: 'Long-term capital gain',
      plain: 'Human override of the AI suggestion has been recorded.',
    },
    {
      state: 'locked',
      value: '12,000',
      label: '401(k) deferral',
      plain: 'Informational mapping. Not editable on this screen.',
    },
  ]

export function AffordancesPage() {
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Field state affordances</h1>
          <p>
            A consistent visual language for AI-suggested, review-required, verified,
            corrected, and read-only values across return review and document views.
          </p>
        </div>
      </div>

      <FriendlyTip title="Interaction rule" to="/returns/ret-chen-2025" cta="Open return review">
        Amber indicates review required. Green indicates verified. Gray indicates
        read-only.
      </FriendlyTip>

      <AffordanceLegend />

      <div className="affordance-grid">
        {SAMPLES.map((s) => (
          <div key={s.state} className={`affordance-demo field-row state-${s.state}`}>
            <div className="field-top">
              <div>
                <div className="field-label">Example field</div>
                <div className="field-name">{s.label}</div>
              </div>
              <span className={`state-badge ${s.state}`}>
                {s.state.replace(/-/g, ' ')}
              </span>
            </div>
            <div className={`field-value afford-${s.state}`}>${s.value}</div>
            <p className="muted" style={{ margin: 0 }}>
              {s.plain}
            </p>
            <p className="muted" style={{ margin: 0, fontSize: '0.78rem' }}>
              {AFFORDANCE_HINT[s.state]}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
