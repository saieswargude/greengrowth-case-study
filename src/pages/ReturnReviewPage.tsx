import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useParams, useSearchParams } from 'react-router-dom'
import { OPENABLE_RETURNS, STAGE_LABEL, getReturn, prioritizedQueue } from '../data/mock'
import type { ReturnField, ReturnStage, SourceDocument, TaxReturnDetail } from '../types'
import { AffordanceBadge, AffordanceLegend } from '../components/Affordance'
import { ContextBar } from '../components/StatusAndContext'
import { useRole } from '../context/RoleContext'

function confidenceTone(n: number): string {
  if (n >= 0.9) return 'High confidence'
  if (n >= 0.75) return 'Moderate confidence'
  if (n >= 0.55) return 'Low confidence'
  return 'Requires verification'
}

function fieldsKey(returnId: string) {
  return `gg-return-fields:${returnId}`
}

function uploadKey(returnId: string) {
  return `gg-doc-uploaded:${returnId}`
}

function completeKey(returnId: string) {
  return `gg-return-complete:${returnId}`
}

function isFieldSettled(field: ReturnField): boolean {
  if (field.state === 'locked') return true
  if (field.value === '—') return false
  return field.state === 'verified' || field.state === 'corrected'
}

function loadFields(returnId: string, fallback: ReturnField[]): ReturnField[] {
  try {
    const raw = localStorage.getItem(fieldsKey(returnId))
    if (!raw) return fallback.map((f) => ({ ...f }))
    const parsed = JSON.parse(raw) as ReturnField[]
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback.map((f) => ({ ...f }))
    // Merge saved edits onto the current schema so prototype data updates don't break.
    return fallback.map((baseField) => {
      const saved = parsed.find((p) => p.id === baseField.id)
      if (!saved) return { ...baseField }
      return {
        ...baseField,
        value: saved.value ?? baseField.value,
        state: saved.state ?? baseField.state,
        aiProposedValue: saved.aiProposedValue,
        ai: saved.ai ?? baseField.ai,
      }
    })
  } catch {
    return fallback.map((f) => ({ ...f }))
  }
}

function saveFields(returnId: string, fields: ReturnField[]) {
  localStorage.setItem(fieldsKey(returnId), JSON.stringify(fields))
}

const UPLOADED_1098_LINES = [
  'Form 1098 Mortgage Interest Statement 2025',
  'Lender: First National Mortgage',
  'Borrower: Priya Nguyen',
  '',
  'Box 1  Mortgage interest received ............. 18,420.00',
  'Box 2  Outstanding mortgage principal ......... 412,000.00',
  'Status: Received from client upload (simulated)',
]

function applyNguyenUpload(fields: ReturnField[]): ReturnField[] {
  return fields.map((f) => {
    if (f.id !== 'f-mortgage') return f
    return {
      ...f,
      value: '18,420',
      state: 'ai-suggested',
      aiProposedValue: undefined,
      trace: {
        ...f.trace,
        region: {
          ...f.trace.region,
          label: 'Box 1 — Mortgage interest',
          excerpt: 'Box 1  Mortgage interest received ............. 18,420.00',
        },
        transformations: [
          { label: 'Uploaded', detail: 'Client provided Form 1098 (simulated)' },
          { label: 'Extracted', detail: 'OCR read Box 1 as 18420.00' },
          { label: 'Mapped', detail: 'Schedule A home mortgage interest' },
        ],
      },
      ai: {
        summary: 'Mortgage interest extracted from the uploaded Form 1098.',
        rationale: 'Box 1 maps directly to Schedule A after the blocking document arrived.',
        confidence: 0.91,
        uncertainty: 'Confirm the property address matches the return organizer.',
        evidence: ['1098 Box 1 = $18,420', 'Upload received in this session'],
        suggestedAction: 'accept',
      },
    }
  })
}

export function ReturnReviewPage() {
  const { returnId = '' } = useParams()
  const [params] = useSearchParams()
  const { role } = useRole()
  const base = getReturn(returnId)
  const canEdit =
    role.id === 'preparer' || role.id === 'seasonal-staff' || role.id === 'firm-admin'
  const canVerify = canEdit || role.id === 'reviewer'
  const canUpload = canEdit || role.id === 'reviewer' || role.id === 'firm-admin'
  const permissionLabel = canEdit
    ? 'Can accept and correct values'
    : canVerify
      ? 'Can verify values (edit restricted)'
      : 'View-only access'

  const [fields, setFields] = useState<ReturnField[]>(() =>
    base ? loadFields(returnId, base.fields) : [],
  )
  const [docUploaded, setDocUploaded] = useState(
    () => localStorage.getItem(uploadKey(returnId)) === '1',
  )
  const [selectedId, setSelectedId] = useState(
    () => params.get('field') ?? base?.fields[0]?.id ?? '',
  )
  const [correcting, setCorrecting] = useState(false)
  const [draftValue, setDraftValue] = useState('')
  const [saveNote, setSaveNote] = useState<string | null>(null)
  const [fieldAnimKey, setFieldAnimKey] = useState(0)
  const [boundReturnId, setBoundReturnId] = useState(returnId)

  useEffect(() => {
    if (!base) {
      setFields([])
      return
    }
    const uploaded = localStorage.getItem(uploadKey(returnId)) === '1'
    setDocUploaded(uploaded)
    let next = loadFields(returnId, base.fields)
    if (returnId === 'ret-nguyen' && uploaded) {
      const mortgage = next.find((f) => f.id === 'f-mortgage')
      if (mortgage?.value === '—') next = applyNguyenUpload(next)
    }
    setFields(next)
    setSelectedId(params.get('field') ?? next[0]?.id ?? '')
    setCorrecting(false)
    setSaveNote(null)
    setBoundReturnId(returnId)
  }, [returnId, base])

  useEffect(() => {
    const fromUrl = params.get('field')
    if (fromUrl) setSelectedId(fromUrl)
  }, [params])

  useEffect(() => {
    if (!returnId || fields.length === 0 || boundReturnId !== returnId) return
    saveFields(returnId, fields)
  }, [fields, returnId, boundReturnId])

  useEffect(() => {
    if (!saveNote) return
    const t = window.setTimeout(() => setSaveNote(null), 2400)
    return () => window.clearTimeout(t)
  }, [saveNote])

  const selected = useMemo(
    () => fields.find((f) => f.id === selectedId) ?? fields[0],
    [fields, selectedId],
  )

  const reviewComplete = useMemo(
    () => fields.length > 0 && fields.every(isFieldSettled),
    [fields],
  )

  const displayStage: ReturnStage = reviewComplete ? 'partner-review' : (base?.stage ?? 'preparer-review')

  const nextReturn = useMemo(() => {
    const queue = prioritizedQueue('all')
    return (
      queue.find((item) => item.id !== returnId && OPENABLE_RETURNS.some((r) => r.id === item.id)) ??
      OPENABLE_RETURNS.find((r) => r.id !== returnId) ??
      null
    )
  }, [returnId])

  useEffect(() => {
    if (!returnId || fields.length === 0 || boundReturnId !== returnId) return
    if (reviewComplete) localStorage.setItem(completeKey(returnId), '1')
    else localStorage.removeItem(completeKey(returnId))
  }, [reviewComplete, returnId, fields.length, boundReturnId])

  const documents: SourceDocument[] = useMemo(() => {
    if (!base) return []
    if (returnId !== 'ret-nguyen') return base.documents
    return base.documents.map((d) =>
      d.id === 'doc-placeholder-1098' && docUploaded
        ? {
            ...d,
            name: 'Form 1098 — First National.pdf',
            uploadedAt: '2026-07-23',
            lines: UPLOADED_1098_LINES,
          }
        : d,
    )
  }, [base, returnId, docUploaded])

  if (!base || !selected) {
    return (
      <div>
        <Link to="/" className="back-link">
          ← Back to work queue
        </Link>
        <div className="empty">Return not found in the sample dataset.</div>
      </div>
    )
  }

  const doc = documents.find((d) => d.id === selected.trace.documentId)
  const region = selected.trace.region
  const needsClientDoc =
    returnId === 'ret-nguyen' && Boolean(base.blockingIssue) && !docUploaded
  const hasAiBlocker =
    Boolean(base.blockingIssue) &&
    !needsClientDoc &&
    returnId !== 'ret-nguyen' &&
    !reviewComplete

  const flaggedFieldId = (() => {
    const candidates = fields.filter(
      (f) => f.state === 'needs-review' || f.state === 'ai-suggested',
    )
    if (candidates.length === 0) return fields[0]?.id
    return [...candidates].sort(
      (a, b) => (a.ai?.confidence ?? 1) - (b.ai?.confidence ?? 1),
    )[0]?.id
  })()

  function updateField(id: string, patch: Partial<ReturnField>) {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)))
  }

  function selectField(id: string) {
    setSelectedId(id)
    setCorrecting(false)
    setFieldAnimKey((k) => k + 1)
  }

  function acceptField() {
    if (!canVerify) return
    updateField(selected.id, { state: 'verified' })
    setCorrecting(false)
    const remaining = fields.filter((f) => f.id !== selected.id && !isFieldSettled(f))
    setSaveNote(
      remaining.length === 0
        ? 'All fields settled — ready for partner review.'
        : 'Field accepted and saved in this browser.',
    )
  }

  function startCorrect() {
    if (!canEdit) return
    setDraftValue(selected.value.replace(/,/g, ''))
    setCorrecting(true)
  }

  function saveCorrection() {
    const formatted = Number(draftValue.replace(/,/g, '')).toLocaleString('en-US')
    if (Number.isNaN(Number(draftValue.replace(/,/g, '')))) return
    const proposed = selected.aiProposedValue ?? selected.value
    updateField(selected.id, {
      value: formatted,
      state: 'corrected',
      aiProposedValue: proposed,
      ai: {
        ...selected.ai,
        summary: `Preparer corrected value to ${formatted} (AI proposed ${proposed === '—' ? '—' : `$${proposed}`}).`,
        confidence: 1,
        uncertainty: 'None — human override recorded.',
        suggestedAction: 'accept',
      },
    })
    setCorrecting(false)
    const remaining = fields.filter((f) => f.id !== selected.id && !isFieldSettled(f))
    setSaveNote(
      remaining.length === 0
        ? 'All fields settled — ready for partner review.'
        : 'Correction saved in this browser.',
    )
  }

  function resetLocalEdits() {
    if (!base) return
    localStorage.removeItem(fieldsKey(returnId))
    localStorage.removeItem(uploadKey(returnId))
    localStorage.removeItem(completeKey(returnId))
    setDocUploaded(false)
    setFields(base.fields.map((f) => ({ ...f })))
    setCorrecting(false)
    setSaveNote('Local field edits and uploads cleared.')
  }

  function simulateUpload() {
    if (!canUpload || returnId !== 'ret-nguyen') return
    localStorage.setItem(uploadKey(returnId), '1')
    setDocUploaded(true)
    setFields((prev) => applyNguyenUpload(prev))
    setSelectedId('f-mortgage')
    setFieldAnimKey((k) => k + 1)
    setSaveNote('Form 1098 received — Schedule A unblocked.')
  }

  return (
    <div className="review-page">
      <ContextBar
        crumbs={[
          { label: 'Work queue', to: '/' },
          { label: base.clientName },
          { label: 'Return review' },
        ]}
        related={[
          {
            label: 'Messages',
            to: `/returns/${returnId}/messages`,
            hint: 'Threads linked to this return',
          },
          {
            label: 'Return status',
            to: '/status',
            hint: 'Shared progress timeline',
          },
          {
            label: 'Documents',
            to: '/library',
            hint: 'Firm document library',
          },
        ]}
      />

      <div className="return-switcher" aria-label="Openable returns">
        <span className="return-switcher-label">Return</span>
        <div className="return-switcher-list">
          {OPENABLE_RETURNS.map((r) => (
            <NavLink
              key={r.id}
              to={`/returns/${r.id}`}
              className={({ isActive }) => `return-chip ${isActive ? 'active' : ''}`}
            >
              {r.clientName}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="permission-banner">
        <span>
          <strong>{role.label}</strong> · {permissionLabel}
        </span>
        <button type="button" className="pill" onClick={resetLocalEdits}>
          Reset field edits
        </button>
      </div>

      {saveNote && (
        <div className="save-toast" role="status">
          {saveNote}
        </div>
      )}

      {needsClientDoc && (
        <aside className="blocked-panel">
          <div>
            <div className="blocked-kicker">Blocked · waiting on client</div>
            <h2>{base.blockingIssue}</h2>
            <p>
              Request status: <strong>Sent</strong>. Next owner: <strong>Client</strong>.
              Preparation should not invent this figure.
            </p>
          </div>
          {returnId === 'ret-nguyen' && (
            <button
              type="button"
              className="btn primary"
              onClick={simulateUpload}
              disabled={!canUpload}
            >
              Simulate client upload
            </button>
          )}
        </aside>
      )}

      {hasAiBlocker && (
        <aside className="review-flag-panel">
          <div>
            <div className="blocked-kicker">AI review flag · preparer action</div>
            <h2>{base.blockingIssue}</h2>
            <p>
              Next owner: <strong>Preparer</strong>. Open the flagged field, inspect source
              evidence and confidence, then Accept or Correct — this is not a missing
              client document.
            </p>
          </div>
          <Link
            className="btn primary"
            to={
              flaggedFieldId
                ? `/returns/${returnId}?field=${flaggedFieldId}`
                : `/returns/${returnId}`
            }
          >
            Open flagged field
          </Link>
        </aside>
      )}

      {reviewComplete && (
        <aside className="complete-panel">
          <div>
            <div className="blocked-kicker">Review complete</div>
            <h2>Ready for partner review</h2>
            <p>
              All mapped fields are verified or corrected. Stage advanced to{' '}
              <strong>{STAGE_LABEL['partner-review']}</strong>. Next owner:{' '}
              <strong>Partner / reviewer</strong>.
            </p>
          </div>
          <div className="complete-actions">
            {nextReturn && (
              <Link className="btn primary" to={`/returns/${nextReturn.id}`}>
                Open next return · {nextReturn.clientName} →
              </Link>
            )}
            <Link className="btn" to="/">
              Back to work queue
            </Link>
          </div>
        </aside>
      )}

      {returnId === 'ret-nguyen' && docUploaded && !reviewComplete && (
        <aside className="unblocked-panel">
          Form 1098 received. Mortgage interest is available for review.
        </aside>
      )}

      <div className="client-banner">
        <div>
          <h1>{base.clientName}</h1>
          <p>
            Select a field to inspect source evidence and AI confidence, then accept or
            correct in place.
          </p>
        </div>
        <div className="banner-facts">
          <span>{STAGE_LABEL[displayStage]}</span>
          <span>Due {base.dueDate}</span>
          <span>
            {base.clientType === 'business' ? 'Business' : 'Individual'} return
          </span>
          <span>
            {reviewComplete
              ? 'All fields settled'
              : `${fields.filter((f) => !isFieldSettled(f)).length} remaining`}
          </span>
        </div>
      </div>

      <AffordanceLegend />

      <div className="review-layout">
        <section className="panel">
          <div className="panel-header">
            <h2>Return fields</h2>
            <span className="muted">{fields.length} mapped</span>
          </div>
          <div className="panel-body">
            <div className="field-list">
              {fields.map((field) => (
                <button
                  key={field.id}
                  type="button"
                  className={`field-row afford-${field.state} ${field.id === selected.id ? 'active' : ''}`}
                  onClick={() => selectField(field.id)}
                >
                  <div className="field-top">
                    <div>
                      <div className="field-label">{field.form}</div>
                      <div className="field-name">{field.label}</div>
                    </div>
                    <AffordanceBadge state={field.state} />
                  </div>
                  <div className={`field-value afford-${field.state}`}>
                    {field.value === '—' ? '—' : `$${field.value}`}
                  </div>
                  {field.aiProposedValue && field.aiProposedValue !== field.value && (
                    <div className="field-diff-inline muted">
                      AI proposed ${field.aiProposedValue}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="panel panel-focus" key={`doc-${fieldAnimKey}`}>
          <div className="panel-header">
            <h2>Source document</h2>
            <span className="muted">
              {doc ? `${doc.name} · page ${region.page}` : 'No document'}
            </span>
          </div>
          <div className="panel-body">
            {doc ? (
              <>
                <div className="doc-viewer" aria-label={`Preview of ${doc.name}`}>
                  <div
                    className="highlight"
                    style={{
                      top: `${region.top}%`,
                      left: `${region.left}%`,
                      width: `${region.width}%`,
                      height: `${region.height}%`,
                    }}
                  >
                    <span className="highlight-label">{region.label}</span>
                  </div>
                  {doc.lines.map((line, i) => (
                    <div key={i} className="doc-line">
                      {line || ' '}
                    </div>
                  ))}
                </div>

                <div className="trace-steps" aria-label="Transformation chain">
                  {selected.trace.transformations.map((step) => (
                    <div key={step.label} className="trace-step">
                      <span className="trace-dot" />
                      <div>
                        <strong>{step.label}</strong>
                        <span>{step.detail}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="muted" style={{ marginTop: '0.85rem' }}>
                  Excerpt: {region.excerpt}
                </p>
              </>
            ) : (
              <div className="empty">Document missing from sample set.</div>
            )}
          </div>
        </section>

        <section className="panel panel-focus" key={`ai-${fieldAnimKey}`}>
          <div className="panel-header">
            <h2>AI trust panel</h2>
            <span className="muted">Simulated model output</span>
          </div>
          <div className="panel-body">
            <AiTrustPanel
              field={selected}
              correcting={correcting}
              draftValue={draftValue}
              onDraft={setDraftValue}
              onAccept={acceptField}
              onStartCorrect={startCorrect}
              onSaveCorrect={saveCorrection}
              onCancelCorrect={() => setCorrecting(false)}
              locked={selected.state === 'locked'}
              canEdit={canEdit}
              canVerify={canVerify}
            />
          </div>
        </section>
      </div>

      <DocStrip returnData={{ ...base, documents }} selectedDocId={selected.trace.documentId} />
    </div>
  )
}

function AiTrustPanel({
  field,
  correcting,
  draftValue,
  onDraft,
  onAccept,
  onStartCorrect,
  onSaveCorrect,
  onCancelCorrect,
  locked,
  canEdit,
  canVerify,
}: {
  field: ReturnField
  correcting: boolean
  draftValue: string
  onDraft: (v: string) => void
  onAccept: () => void
  onStartCorrect: () => void
  onSaveCorrect: () => void
  onCancelCorrect: () => void
  locked: boolean
  canEdit: boolean
  canVerify: boolean
}) {
  const pct = Math.round(field.ai.confidence * 100)
  const showDiff =
    field.state === 'corrected' &&
    field.aiProposedValue &&
    field.aiProposedValue !== field.value

  return (
    <div className="ai-panel">
      <div className="confidence">
        <div className="confidence-top">
          <span className="muted">{confidenceTone(field.ai.confidence)}</span>
          <strong>{pct}%</strong>
        </div>
        <div className="bar" aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>

      {showDiff && (
        <div className="value-diff" aria-label="Value correction diff">
          <div>
            <span className="diff-label">AI proposed</span>
            <strong>${field.aiProposedValue}</strong>
          </div>
          <span className="diff-arrow" aria-hidden="true">
            →
          </span>
          <div>
            <span className="diff-label">You set</span>
            <strong>${field.value}</strong>
          </div>
        </div>
      )}

      <div className="ai-block">
        <h3>Summary</h3>
        <p>{field.ai.summary}</p>
      </div>

      <div className="ai-block">
        <h3>Rationale</h3>
        <p>{field.ai.rationale}</p>
      </div>

      <div className="ai-block">
        <h3>Uncertainty</h3>
        <p>{field.ai.uncertainty}</p>
      </div>

      <div className="ai-block">
        <h3>Supporting evidence</h3>
        <ul className="evidence">
          {field.ai.evidence.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      {correcting ? (
        <div className="correct-box">
          <strong>Correct field value</strong>
          <p className="muted" style={{ margin: 0 }}>
            Current / AI value: {field.value === '—' ? '—' : `$${field.value}`}
          </p>
          <input
            value={draftValue}
            onChange={(e) => onDraft(e.target.value)}
            inputMode="decimal"
            aria-label="Corrected amount"
          />
          <div className="actions">
            <button type="button" className="btn primary" onClick={onSaveCorrect}>
              Save correction
            </button>
            <button type="button" className="btn" onClick={onCancelCorrect}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="actions">
          <button
            type="button"
            className="btn primary"
            onClick={onAccept}
            disabled={locked || field.state === 'verified' || !canVerify || field.value === '—'}
          >
            {field.state === 'verified' ? 'Verified' : canVerify ? 'Accept' : 'View only'}
          </button>
          <button
            type="button"
            className="btn danger"
            onClick={onStartCorrect}
            disabled={locked || !canEdit || field.value === '—'}
          >
            {canEdit ? 'Correct' : 'Edit restricted'}
          </button>
        </div>
      )}

      {locked && (
        <p className="muted">
          Read-only fields are informational mappings and cannot be edited on this screen.
        </p>
      )}
      {!canEdit && !locked && (
        <p className="muted">
          This role may inspect traces
          {canVerify ? ' and verify values' : ' in view-only mode'}.
        </p>
      )}
    </div>
  )
}

function DocStrip({
  returnData,
  selectedDocId,
}: {
  returnData: TaxReturnDetail
  selectedDocId: string
}) {
  return (
    <div style={{ marginTop: '1rem' }} className="panel">
      <div className="panel-header">
        <h2>Documents on this return</h2>
        <span className="muted">{returnData.documents.length} on file</span>
      </div>
      <div className="panel-body" style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        {returnData.documents.map((doc) => (
          <div
            key={doc.id}
            className="pill"
            style={{
              borderColor: doc.id === selectedDocId ? 'var(--forest)' : undefined,
              color: doc.id === selectedDocId ? 'var(--forest)' : undefined,
            }}
          >
            {doc.type} · {doc.name.replace('.pdf', '')}
          </div>
        ))}
      </div>
    </div>
  )
}
