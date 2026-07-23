import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useRole } from '../context/RoleContext'
import { threadsForReturn } from '../data/collaboration'
import { getReturn } from '../data/mock'
import { ContextBar } from '../components/StatusAndContext'
import { FriendlyTip } from '../components/FriendlyTip'
import type { CollabMessage, MessageVisibility } from '../types'

export function CollaborationPage() {
  const { returnId = 'ret-chen-2025' } = useParams()
  const [params, setParams] = useSearchParams()
  const { isClientLens, role } = useRole()
  const ret = getReturn(returnId)
  const list = useMemo(() => {
    const all = threadsForReturn(returnId)
    if (!isClientLens) return all
    return all.filter((t) => t.messages.some((m) => m.visibility === 'client'))
  }, [returnId, isClientLens])
  const activeId = params.get('thread')
  const active = list.find((t) => t.id === activeId) ?? list[0]
  const defaultFieldId = ret?.fields[0]?.id
  const linkedFieldPath = (fieldId?: string) => {
    const id = fieldId ?? defaultFieldId
    return id ? `/returns/${returnId}?field=${id}` : `/returns/${returnId}`
  }

  const [draft, setDraft] = useState('')
  const [visibility, setVisibility] = useState<MessageVisibility>('client')
  const [localMessages, setLocalMessages] = useState<Record<string, CollabMessage[]>>({})

  const messages = useMemo(() => {
    if (!active) return []
    const extra = localMessages[active.id] ?? []
    const all = [...active.messages, ...extra]
    return isClientLens ? all.filter((m) => m.visibility === 'client') : all
  }, [active, isClientLens, localMessages])

  const homeCrumb = isClientLens
    ? { label: 'Home', to: '/' }
    : { label: 'Workbench', to: '/' }

  if (!list.length || !active) {
    return (
      <div>
        <ContextBar
          crumbs={[
            homeCrumb,
            { label: ret?.clientName ?? 'Messages' },
            { label: 'Collaboration' },
          ]}
          related={[{ label: 'Status', to: '/status', hint: 'Shared progress' }]}
        />
        <div className="page-head">
          <div>
            <h1>Messages</h1>
            <p>No message threads for this return yet.</p>
          </div>
        </div>
        <div className="empty">
          <p style={{ marginTop: 0 }}>
            {ret
              ? `${ret.clientName} has no open conversations in this prototype.`
              : 'Return not found in the sample dataset.'}
          </p>
          <div className="actions" style={{ justifyContent: 'center' }}>
            <Link className="btn primary" to="/status">
              View return status
            </Link>
            <Link className="btn" to="/">
              {isClientLens ? 'Back to home' : 'Back to work queue'}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  function send() {
    if (!draft.trim() || !active) return
    const msg: CollabMessage = {
      id: `local-${Date.now()}`,
      author: role.personName,
      authorRole: isClientLens ? 'client' : 'preparer',
      visibility: isClientLens ? 'client' : visibility,
      body: draft.trim(),
      at: new Date().toISOString(),
    }
    setLocalMessages((prev) => ({
      ...prev,
      [active.id]: [...(prev[active.id] ?? []), msg],
    }))
    setDraft('')
  }

  const related = isClientLens
    ? [
        { label: 'Status', to: '/status', hint: 'Your return progress' },
        { label: 'Home', to: '/', hint: 'Required actions' },
      ]
    : [
        { label: 'Return review', to: `/returns/${returnId}`, hint: 'Fields + source trace' },
        {
          label: 'Linked field',
          to: linkedFieldPath(active.linkedFieldId),
          hint: 'Jump to document / field context',
        },
        { label: 'Status', to: '/status', hint: 'Shared progress' },
        { label: 'Library', to: '/library', hint: 'All documents' },
      ]

  return (
    <div>
      <ContextBar
        crumbs={[
          homeCrumb,
          ...(isClientLens
            ? [{ label: 'Messages' }]
            : [
                { label: ret?.clientName ?? returnId, to: `/returns/${returnId}` },
                { label: 'Collaboration' },
              ]),
        ]}
        related={related}
      />

      <div className="page-head">
        <div>
          <h1>{isClientLens ? 'Messages' : 'Collaboration'}</h1>
          <p>
            {isClientLens
              ? 'Conversations with your tax team about documents and open questions.'
              : 'Conversations remain attached to a document or issue. Internal notes are hidden from clients; client-visible messages are clearly marked.'}
          </p>
        </div>
      </div>

      {!isClientLens && (
        <FriendlyTip title="Permissions example">
          Open a thread with both client-visible and internal notes — internal notes stay
          hidden in client view.
        </FriendlyTip>
      )}

      <div className="collab-layout">
        <section className="panel">
          <div className="panel-header">
            <h2>Threads</h2>
            <span className="muted">{list.length}</span>
          </div>
          <div className="panel-body field-list">
            {list.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`field-row ${t.id === active.id ? 'active' : ''}`}
                onClick={() => setParams({ thread: t.id })}
              >
                <div className="field-top">
                  <div>
                    <div className="field-label">
                      {t.linkedType} · {t.linkedLabel}
                    </div>
                    <div className="field-name">{t.title}</div>
                  </div>
                  <span
                    className={`state-badge ${
                      t.status === 'resolved' ? 'verified' : 'needs-review'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <div className="work-next">
                  Next: {t.nextOwner === 'client' ? 'Client' : 'Firm'}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>{active.title}</h2>
            {!isClientLens && (
              <Link className="cta-chip" to={linkedFieldPath(active.linkedFieldId)}>
                Open linked {active.linkedType} →
              </Link>
            )}
          </div>
          <div className="panel-body">
            <div className="message-list">
              {messages.map((m) => (
                <article
                  key={m.id}
                  className={`message ${m.visibility === 'internal' ? 'internal' : 'client-vis'}`}
                >
                  <header>
                    <strong>{m.author}</strong>
                    <span className="muted">
                      {isClientLens
                        ? new Date(m.at).toLocaleString()
                        : `${m.visibility === 'internal' ? 'Internal only' : 'Client-visible'} · ${new Date(m.at).toLocaleString()}`}
                    </span>
                  </header>
                  <p>{m.body}</p>
                </article>
              ))}
            </div>

            <div className="composer">
              {!isClientLens && (
                <div className="segmented" role="group" aria-label="Visibility">
                  <button
                    type="button"
                    aria-pressed={visibility === 'client'}
                    onClick={() => setVisibility('client')}
                  >
                    Client-visible
                  </button>
                  <button
                    type="button"
                    aria-pressed={visibility === 'internal'}
                    onClick={() => setVisibility('internal')}
                  >
                    Internal note
                  </button>
                </div>
              )}
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={3}
                placeholder={
                  isClientLens
                    ? 'Reply to your preparer…'
                    : visibility === 'internal'
                      ? 'Internal note (hidden from client)…'
                      : 'Message the client…'
                }
              />
              <button type="button" className="btn primary" onClick={send}>
                Send
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
