import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LIBRARY_CLIENTS,
  LIBRARY_FOLDERS,
  LIBRARY_STATUSES,
  LIBRARY_TYPES,
  filterLibrary,
  libraryItems,
} from '../data/library'
import { OPENABLE_RETURN_IDS } from '../data/mock'
import { AffordanceBadge } from '../components/Affordance'
import type { FieldState } from '../types'

function toFieldState(s: string): FieldState {
  if (s === 'verified') return 'verified'
  if (s === 'ai-suggested') return 'ai-suggested'
  if (s === 'archived') return 'locked'
  if (s === 'missing-pages') return 'needs-review'
  return 'needs-review'
}

export function LibraryPage() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [folder, setFolder] = useState('all')
  const [client, setClient] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [groupBy, setGroupBy] = useState<'folder' | 'client'>('folder')

  const filtered = useMemo(
    () => filterLibrary({ query, type, status, folder, client }),
    [query, type, status, folder, client],
  )

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    for (const item of filtered) {
      const key = groupBy === 'folder' ? item.folder : item.clientName
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(item)
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [filtered, groupBy])

  const selected = filtered.find((i) => i.id === selectedId) ?? filtered[0]

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Document library</h1>
          <p>
            Search and filter across a large firm document set, then inspect detail while
            preserving list context.
          </p>
        </div>
        <div className="segmented" role="group" aria-label="Group by">
          <button
            type="button"
            aria-pressed={groupBy === 'folder'}
            onClick={() => setGroupBy('folder')}
          >
            By folder
          </button>
          <button
            type="button"
            aria-pressed={groupBy === 'client'}
            onClick={() => setGroupBy('client')}
          >
            By client
          </button>
        </div>
      </div>

      <div className="filters">
        <input
          className="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, client, tags…"
          aria-label="Search documents"
        />
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Type">
          {LIBRARY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t === 'all' ? 'All types' : t}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Status"
        >
          {LIBRARY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All statuses' : s}
            </option>
          ))}
        </select>
        <select
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          aria-label="Folder"
        >
          {LIBRARY_FOLDERS.map((f) => (
            <option key={f} value={f}>
              {f === 'all' ? 'All folders' : f}
            </option>
          ))}
        </select>
        <select
          value={client}
          onChange={(e) => setClient(e.target.value)}
          aria-label="Client"
        >
          {LIBRARY_CLIENTS.map((c) => (
            <option key={c} value={c}>
              {c === 'all' ? 'All clients' : c}
            </option>
          ))}
        </select>
      </div>

      <p className="muted" style={{ marginBottom: '0.75rem' }}>
        Showing {filtered.length} of {libraryItems.length}
      </p>

      <div className="library-layout">
        <section className="panel">
          <div className="panel-header">
            <h2>Summary</h2>
          </div>
          <div className="panel-body library-scroll">
            {grouped.map(([group, items]) => (
              <div key={group} className="lib-group">
                <h3>
                  {group} <span className="muted">{items.length}</span>
                </h3>
                <div className="field-list">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`field-row ${selected?.id === item.id ? 'active' : ''}`}
                      onClick={() => setSelectedId(item.id)}
                    >
                      <div className="field-top">
                        <div>
                          <div className="field-label">
                            {item.type} · {item.clientName}
                          </div>
                          <div className="field-name" style={{ fontSize: '0.88rem' }}>
                            {item.name}
                          </div>
                        </div>
                        <AffordanceBadge state={toFieldState(item.status)} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {filtered.length === 0 && <div className="empty">No documents match.</div>}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Detail</h2>
            {selected && <span className="muted">{selected.id}</span>}
          </div>
          <div className="panel-body">
            {selected ? (
              <div className="ai-panel">
                <div>
                  <div className="field-label">Document</div>
                  <h3 style={{ margin: '0.2rem 0 0.5rem', fontFamily: 'var(--font-display)' }}>
                    {selected.name}
                  </h3>
                  <AffordanceBadge state={toFieldState(selected.status)} />
                </div>
                <div className="ai-block">
                  <h3>Context</h3>
                  <p>
                    {selected.clientName} · {selected.folder} · TY{selected.taxYear} ·{' '}
                    {selected.pages} pages · uploaded {selected.uploadedAt}
                  </p>
                </div>
                <div className="ai-block">
                  <h3>Tags</h3>
                  <div className="legend">
                    {selected.tags.map((t) => (
                      <span key={t} className="pill">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="actions">
                  {OPENABLE_RETURN_IDS.has(selected.returnId) ? (
                    <>
                      <Link
                        className="btn primary"
                        to={`/returns/${selected.returnId}`}
                        style={{ textAlign: 'center', textDecoration: 'none' }}
                      >
                        Open related return
                      </Link>
                      <Link
                        className="btn"
                        to={`/returns/${selected.returnId}/messages`}
                        style={{ textAlign: 'center', textDecoration: 'none' }}
                      >
                        Jump to messages
                      </Link>
                    </>
                  ) : (
                    <p className="muted" style={{ margin: 0 }}>
                      This client appears in the work queue for prioritization only — a full
                      return review is not included in this prototype.
                    </p>
                  )}
                </div>
                <p className="muted">
                  Persistent context: filters stay applied while you inspect detail.
                  Related return and messages keep the workflow connected (challenge 04).
                </p>
              </div>
            ) : (
              <div className="empty">Select a document</div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
