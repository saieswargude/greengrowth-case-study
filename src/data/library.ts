import type { LibraryItem } from '../types'

const TYPES = ['W-2', '1099-INT', '1099-DIV', '1099-B', '1099-NEC', 'K-1', '1098', 'SSA-1099', 'Receipt', 'Organizer']
const STATUSES: LibraryItem['status'][] = [
  'needs-review',
  'verified',
  'ai-suggested',
  'missing-pages',
  'archived',
]
const FOLDERS = ['Income', 'Deductions', 'Investments', 'Business', 'Prior year', 'Correspondence']
const CLIENTS = [
  { name: 'Maya Chen', returnId: 'ret-chen-2025' },
  { name: 'Jordan Hale', returnId: 'ret-hale-2025' },
  { name: 'Priya Nguyen', returnId: 'ret-nguyen' },
  { name: 'Chidi Okonkwo', returnId: 'ret-okonkwo' },
  { name: 'Sofia Martinez', returnId: 'ret-martinez' },
  { name: 'Anika Patel', returnId: 'ret-patel' },
  { name: 'Elena Weiss', returnId: 'ret-weiss' },
  { name: 'Brook & Vale LLP', returnId: 'ret-brook' },
]

function seeded(n: number): number {
  const x = Math.sin(n * 999) * 10000
  return x - Math.floor(x)
}

/** ~240 items so search/filter/hierarchy are testable at scale (challenge 09). */
export const libraryItems: LibraryItem[] = Array.from({ length: 240 }, (_, i) => {
  const client = CLIENTS[i % CLIENTS.length]
  const type = TYPES[i % TYPES.length]
  const status = STATUSES[Math.floor(seeded(i + 3) * STATUSES.length)]
  const folder = FOLDERS[i % FOLDERS.length]
  const day = 1 + Math.floor(seeded(i + 7) * 22)
  return {
    id: `lib-${i + 1}`,
    name: `${type} — ${client.name.split(' ')[0]} ${String(i + 1).padStart(3, '0')}.pdf`,
    type,
    clientName: client.name,
    returnId: client.returnId,
    taxYear: 2025,
    status,
    uploadedAt: `2026-07-${String(day).padStart(2, '0')}`,
    pages: 1 + Math.floor(seeded(i + 11) * 8),
    tags: [folder.toLowerCase(), type.toLowerCase(), status],
    folder,
  }
})

export function filterLibrary(opts: {
  query: string
  type: string
  status: string
  folder: string
  client: string
}): LibraryItem[] {
  const q = opts.query.trim().toLowerCase()
  return libraryItems.filter((item) => {
    if (opts.type !== 'all' && item.type !== opts.type) return false
    if (opts.status !== 'all' && item.status !== opts.status) return false
    if (opts.folder !== 'all' && item.folder !== opts.folder) return false
    if (opts.client !== 'all' && item.clientName !== opts.client) return false
    if (!q) return true
    return (
      item.name.toLowerCase().includes(q) ||
      item.clientName.toLowerCase().includes(q) ||
      item.tags.some((t) => t.includes(q))
    )
  })
}

export const LIBRARY_TYPES = ['all', ...TYPES]
export const LIBRARY_STATUSES = ['all', ...STATUSES]
export const LIBRARY_FOLDERS = ['all', ...FOLDERS]
export const LIBRARY_CLIENTS = ['all', ...CLIENTS.map((c) => c.name)]
