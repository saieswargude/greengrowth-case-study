import type { TaxReturnDetail, WorkItem } from '../types'

/** Simulated ranking — not a real ML model. Higher = work sooner. */
export function scoreUrgency(item: WorkItem): number {
  const due = new Date(item.dueDate).getTime()
  const now = new Date('2026-07-23T12:00:00').getTime()
  const daysToDue = (due - now) / (1000 * 60 * 60 * 24)

  let score = 0
  if (daysToDue < 0) score += 100
  else if (daysToDue < 3) score += 70
  else if (daysToDue < 7) score += 40
  else if (daysToDue < 14) score += 20

  if (item.blockingIssue) score += 35
  score += item.aiFlags * 12
  score += item.openQuestions * 8
  score += Math.min(item.hoursIdle / 4, 25)

  if (item.stage === 'partner-review') score += 15
  if (item.stage === 'client-questions') score += 10

  return Math.round(score)
}

export function urgencyLabel(score: number): 'critical' | 'high' | 'medium' | 'low' {
  if (score >= 90) return 'critical'
  if (score >= 60) return 'high'
  if (score >= 35) return 'medium'
  return 'low'
}

export const STAGE_LABEL: Record<WorkItem['stage'], string> = {
  intake: 'Intake',
  extraction: 'AI extraction',
  'preparer-review': 'Preparer review',
  'client-questions': 'Waiting on client',
  'partner-review': 'Partner review',
  'ready-to-file': 'Ready to file',
}

const w2Chen: TaxReturnDetail['documents'][0] = {
  id: 'doc-w2-chen',
  name: 'W-2 — Apex Systems.pdf',
  type: 'W-2',
  issuer: 'Apex Systems LLC',
  taxYear: 2025,
  pages: 1,
  uploadedAt: '2026-07-12',
  lines: [
    'Form W-2 Wage and Tax Statement 2025',
    'Employer: Apex Systems LLC  EIN 84-2291847',
    'Employee: Maya Chen  SSN ***-**-4812',
    '',
    'Box 1  Wages, tips, other compensation ........ 148,250.00',
    'Box 2  Federal income tax withheld ............ 28,640.00',
    'Box 3  Social security wages .................. 148,250.00',
    'Box 4  Social security tax withheld ...........  9,191.50',
    'Box 5  Medicare wages and tips ................ 148,250.00',
    'Box 6  Medicare tax withheld ..................  2,149.63',
    'Box 12  Code D — 401(k) ....................... 12,000.00',
    'Box 16  State wages ........................... 148,250.00',
    'Box 17  State income tax ......................  7,412.00',
  ],
}

const brokerageChen: TaxReturnDetail['documents'][0] = {
  id: 'doc-1099b-chen',
  name: '1099-B — Fidelity.pdf',
  type: '1099-B',
  issuer: 'Fidelity Brokerage',
  taxYear: 2025,
  pages: 3,
  uploadedAt: '2026-07-14',
  lines: [
    'Form 1099-B Proceeds From Broker 2025',
    'Fidelity Brokerage Services LLC',
    'Account holder: Maya Chen',
    '',
    'Short-term covered transactions (Box 2)',
    'Proceeds ...................................... 42,180.00',
    'Cost or other basis ........................... 38,950.00',
    'Short-term capital gain (computed) ............  3,230.00',
    '',
    'Long-term covered transactions',
    'Proceeds ...................................... 61,400.00',
    'Cost or other basis ........................... 54,100.00',
    'Long-term capital gain (computed) .............  7,300.00',
  ],
}

const k1River: TaxReturnDetail['documents'][0] = {
  id: 'doc-k1-river',
  name: 'Schedule K-1 — River Park LLC.pdf',
  type: 'K-1',
  issuer: 'River Park LLC',
  taxYear: 2025,
  pages: 4,
  uploadedAt: '2026-07-08',
  lines: [
    'Schedule K-1 (Form 1065) 2025',
    'Partnership: River Park LLC  EIN 47-9182033',
    'Partner: Jordan Hale',
    '',
    'Box 1  Ordinary business income (loss) ........ 86,420.00',
    'Box 4c Guaranteed payments for services ....... 24,000.00',
    'Box 5  Interest income ........................  1,840.00',
    'Box 20 Code Z — Section 199A information',
    '        Qualified business income ............. 86,420.00',
    '        W-2 wages .............................. 112,000.00',
  ],
}

const doc1098Nguyen: TaxReturnDetail['documents'][0] = {
  id: 'doc-placeholder-1098',
  name: 'Form 1098 — requested.pdf',
  type: '1098',
  issuer: 'First National Mortgage',
  taxYear: 2025,
  pages: 1,
  uploadedAt: '—',
  lines: [
    'Form 1098 Mortgage Interest Statement 2025',
    'Lender: First National Mortgage',
    'Borrower: Priya Nguyen',
    '',
    '[Document not yet uploaded]',
    'Box 1  Mortgage interest received ............. ———',
    'Request status: Waiting on client upload',
  ],
}

const w2Ortiz: TaxReturnDetail['documents'][0] = {
  id: 'doc-w2-ortiz',
  name: 'W-2 — GreenGrowth CPAs.pdf',
  type: 'W-2',
  issuer: 'GreenGrowth CPAs',
  taxYear: 2025,
  pages: 1,
  uploadedAt: '2026-07-19',
  lines: [
    'Form W-2 Wage and Tax Statement 2025',
    'Employer: GreenGrowth CPAs',
    'Employee: Sam Ortiz',
    '',
    'Box 1  Wages, tips, other compensation ........ 54,800.00',
    'Box 2  Federal income tax withheld ............  6,210.00',
    'Box 3  Social security wages .................. 54,800.00',
    'Box 4  Social security tax withheld ...........  3,397.60',
  ],
}

const intWeiss: TaxReturnDetail['documents'][0] = {
  id: 'doc-1099int-weiss',
  name: '1099-INT — Chase.pdf',
  type: '1099-INT',
  issuer: 'JPMorgan Chase',
  taxYear: 2025,
  pages: 1,
  uploadedAt: '2026-07-16',
  lines: [
    'Form 1099-INT Interest Income 2025',
    'Payer: JPMorgan Chase Bank',
    'Recipient: Elena Weiss',
    '',
    'Box 1  Interest income ........................  2,845.00',
    'Box 4  Federal income tax withheld ............    120.00',
    'Box 8  Tax-exempt interest ....................    410.00',
  ],
}

export const returns: TaxReturnDetail[] = [
  {
    id: 'ret-chen-2025',
    clientName: 'Maya Chen',
    clientType: 'individual',
    preparer: 'You',
    stage: 'preparer-review',
    dueDate: '2026-07-25',
    blockingIssue: 'AI flagged possible basis mismatch on 1099-B',
    openQuestions: 2,
    aiFlags: 3,
    hoursIdle: 18,
    estimatedHoursLeft: 2.5,
    documents: [w2Chen, brokerageChen],
    fields: [
      {
        id: 'f-wages',
        form: 'Form 1040',
        label: 'Wages (line 1a)',
        value: '148,250',
        state: 'verified',
        trace: {
          documentId: 'doc-w2-chen',
          region: {
            page: 1,
            label: 'Box 1 — Wages',
            top: 38,
            left: 8,
            width: 84,
            height: 7,
            excerpt: 'Box 1  Wages, tips, other compensation ........ 148,250.00',
          },
          transformations: [
            { label: 'Extracted', detail: 'OCR + layout model read Box 1 as 148250.00' },
            { label: 'Normalized', detail: 'Currency formatted; cents dropped for return display' },
            { label: 'Mapped', detail: 'Routed to Form 1040 line 1a (single W-2 employer)' },
          ],
        },
        ai: {
          summary: 'Wages match the sole W-2 on file.',
          rationale:
            'Only one Form W-2 was uploaded. Extracted Box 1 equals the return field with no arithmetic beyond formatting.',
          confidence: 0.97,
          uncertainty: 'Low — verify SSN/name match if a second employer is expected.',
          evidence: ['W-2 Box 1 = $148,250', 'No other wage documents in intake'],
          suggestedAction: 'accept',
        },
      },
      {
        id: 'f-fed-withheld',
        form: 'Form 1040',
        label: 'Federal tax withheld',
        value: '28,640',
        state: 'ai-suggested',
        trace: {
          documentId: 'doc-w2-chen',
          region: {
            page: 1,
            label: 'Box 2 — Federal withheld',
            top: 45,
            left: 8,
            width: 84,
            height: 7,
            excerpt: 'Box 2  Federal income tax withheld ............ 28,640.00',
          },
          transformations: [
            { label: 'Extracted', detail: 'Box 2 read as 28640.00' },
            { label: 'Mapped', detail: 'Summed into Form 1040 federal withholding total' },
          ],
        },
        ai: {
          summary: 'Withholding pulled directly from W-2 Box 2.',
          rationale: 'Single source document; no aggregation required.',
          confidence: 0.94,
          uncertainty: 'Confirm no estimated payments should be added separately.',
          evidence: ['W-2 Box 2 = $28,640'],
          suggestedAction: 'accept',
        },
      },
      {
        id: 'f-st-gain',
        form: 'Schedule D',
        label: 'Short-term capital gain',
        value: '3,230',
        state: 'needs-review',
        trace: {
          documentId: 'doc-1099b-chen',
          region: {
            page: 1,
            label: 'Short-term gain summary',
            top: 42,
            left: 8,
            width: 84,
            height: 18,
            excerpt: 'Short-term capital gain (computed) ............  3,230.00',
          },
          transformations: [
            { label: 'Extracted', detail: 'Proceeds 42,180 − basis 38,950' },
            { label: 'Computed', detail: 'AI recomputed gain = 3,230' },
            {
              label: 'Cross-check',
              detail: 'Broker summary agrees, but wash-sale indicator missing on 2 lots',
            },
          ],
        },
        ai: {
          summary: 'Gain math checks out, but two lots lack wash-sale flags.',
          rationale:
            'Proceeds minus basis matches the broker short-term total. Confidence drops because Form 8949 lot detail was not uploaded, so wash-sale adjustments cannot be ruled out.',
          confidence: 0.71,
          uncertainty: 'Moderate — request full 8949 detail or confirm no wash sales.',
          evidence: [
            '1099-B ST proceeds $42,180',
            '1099-B ST basis $38,950',
            'Computed gain $3,230',
            'Missing lot-level wash-sale column',
          ],
          suggestedAction: 'verify',
        },
      },
      {
        id: 'f-lt-gain',
        form: 'Schedule D',
        label: 'Long-term capital gain',
        value: '8,100',
        state: 'needs-review',
        trace: {
          documentId: 'doc-1099b-chen',
          region: {
            page: 1,
            label: 'Long-term gain summary',
            top: 62,
            left: 8,
            width: 84,
            height: 18,
            excerpt: 'Long-term capital gain (computed) .............  7,300.00',
          },
          transformations: [
            { label: 'Extracted', detail: 'Broker LT gain reported as 7,300' },
            {
              label: 'Adjusted (AI)',
              detail: 'Added $800 estimated from prior-year carryover worksheet — low confidence',
            },
            { label: 'Mapped', detail: 'Proposed Schedule D long-term total = 8,100' },
          ],
        },
        ai: {
          summary: 'Proposed value is $800 above the 1099-B total.',
          rationale:
            'The model added a prior-year capital-loss carryover recovery that is not evidenced in the current upload set. Treat as a suggestion, not a fact.',
          confidence: 0.48,
          uncertainty: 'High — no carryover worksheet found in documents.',
          evidence: [
            '1099-B LT gain $7,300',
            'AI added +$800 carryover recovery (unverified)',
            'No Form 1040 Schedule D prior-year PDF on file',
          ],
          suggestedAction: 'correct',
        },
      },
      {
        id: 'f-401k',
        form: 'Form 1040',
        label: 'Elective deferrals (informational)',
        value: '12,000',
        state: 'locked',
        trace: {
          documentId: 'doc-w2-chen',
          region: {
            page: 1,
            label: 'Box 12 Code D',
            top: 72,
            left: 8,
            width: 84,
            height: 7,
            excerpt: 'Box 12  Code D — 401(k) ....................... 12,000.00',
          },
          transformations: [
            { label: 'Extracted', detail: 'Box 12 Code D' },
            { label: 'Locked', detail: 'Informational only — not editable on the return face' },
          ],
        },
        ai: {
          summary: '401(k) deferral recorded for employer plan matching checks.',
          rationale: 'Standard W-2 Box 12 mapping; field is read-only on this screen.',
          confidence: 0.96,
          uncertainty: 'None material.',
          evidence: ['W-2 Box 12 Code D = $12,000'],
          suggestedAction: 'accept',
        },
      },
    ],
  },
  {
    id: 'ret-hale-2025',
    clientName: 'Jordan Hale',
    clientType: 'business',
    preparer: 'You',
    stage: 'partner-review',
    dueDate: '2026-07-24',
    blockingIssue: null,
    openQuestions: 0,
    aiFlags: 1,
    hoursIdle: 6,
    estimatedHoursLeft: 1,
    documents: [k1River],
    fields: [
      {
        id: 'f-ordinary',
        form: 'Schedule E',
        label: 'Ordinary business income',
        value: '86,420',
        state: 'ai-suggested',
        trace: {
          documentId: 'doc-k1-river',
          region: {
            page: 1,
            label: 'Box 1',
            top: 36,
            left: 8,
            width: 84,
            height: 7,
            excerpt: 'Box 1  Ordinary business income (loss) ........ 86,420.00',
          },
          transformations: [
            { label: 'Extracted', detail: 'K-1 Box 1' },
            { label: 'Mapped', detail: 'Schedule E partnership income' },
          ],
        },
        ai: {
          summary: 'K-1 ordinary income mapped cleanly.',
          rationale: 'Single K-1; Box 1 value transferred without adjustment.',
          confidence: 0.93,
          uncertainty: 'Confirm partner ownership % if multiple K-1s arrive later.',
          evidence: ['K-1 Box 1 = $86,420'],
          suggestedAction: 'accept',
        },
      },
      {
        id: 'f-qbi',
        form: 'Form 8995',
        label: 'Qualified business income',
        value: '86,420',
        state: 'needs-review',
        trace: {
          documentId: 'doc-k1-river',
          region: {
            page: 1,
            label: 'Box 20 Code Z',
            top: 58,
            left: 8,
            width: 84,
            height: 14,
            excerpt: 'Qualified business income ............. 86,420.00',
          },
          transformations: [
            { label: 'Extracted', detail: 'Section 199A QBI from Box 20 Z' },
            { label: 'Cross-check', detail: 'Equals Box 1; W-2 wage limitation may still apply' },
          ],
        },
        ai: {
          summary: 'QBI equals ordinary income; wage limitation needs a glance.',
          rationale:
            'K-1 reports QBI of $86,420 and W-2 wages of $112,000. At typical thresholds the wage limit likely does not bind, but taxable income context is incomplete.',
          confidence: 0.78,
          uncertainty: 'Need taxpayer taxable income to finalize Form 8995.',
          evidence: ['QBI $86,420', 'W-2 wages $112,000', 'Taxable income not yet finalized'],
          suggestedAction: 'verify',
        },
      },
    ],
  },
  {
    id: 'ret-nguyen',
    clientName: 'Priya Nguyen',
    clientType: 'individual',
    preparer: 'You',
    stage: 'client-questions',
    dueDate: '2026-07-22',
    blockingIssue: 'Missing 1098 mortgage interest',
    openQuestions: 4,
    aiFlags: 1,
    hoursIdle: 72,
    estimatedHoursLeft: 3,
    documents: [doc1098Nguyen],
    fields: [
      {
        id: 'f-mortgage',
        form: 'Schedule A',
        label: 'Home mortgage interest',
        value: '—',
        state: 'needs-review',
        trace: {
          documentId: 'doc-placeholder-1098',
          region: {
            page: 1,
            label: 'Box 1 — pending upload',
            top: 42,
            left: 8,
            width: 84,
            height: 14,
            excerpt: 'Box 1  Mortgage interest received ............. ———',
          },
          transformations: [
            { label: 'Requested', detail: 'Client asked to upload Form 1098' },
            { label: 'Blocked', detail: 'No extractable value until document arrives' },
          ],
        },
        ai: {
          summary: 'Cannot propose a mortgage interest amount yet.',
          rationale:
            'Form 1098 is missing. The field is intentionally blank so the return does not invent interest expense.',
          confidence: 0.22,
          uncertainty: 'High — waiting on client document.',
          evidence: ['Intake checklist: Form 1098 outstanding', 'No prior-year 1098 on file in this sample set'],
          suggestedAction: 'request-docs',
        },
      },
      {
        id: 'f-wages-nguyen',
        form: 'Form 1040',
        label: 'Wages (partial package)',
        value: '92,400',
        state: 'ai-suggested',
        trace: {
          documentId: 'doc-placeholder-1098',
          region: {
            page: 1,
            label: 'Intake note',
            top: 18,
            left: 8,
            width: 84,
            height: 10,
            excerpt: 'Borrower: Priya Nguyen',
          },
          transformations: [
            { label: 'Extracted (other doc)', detail: 'W-2 wages captured in intake — shown here for context' },
            { label: 'Held', detail: 'Return blocked on Schedule A interest, not wages' },
          ],
        },
        ai: {
          summary: 'Wage figure is available; mortgage interest is the blocker.',
          rationale: 'Wages were extracted earlier. Work should not finalize Schedule A until 1098 arrives.',
          confidence: 0.88,
          uncertainty: 'Confirm no second employer when package resumes.',
          evidence: ['Prior intake note: wages $92,400', 'Open blocker: Form 1098'],
          suggestedAction: 'verify',
        },
      },
    ],
  },
  {
    id: 'ret-ortiz-personal',
    clientName: 'Sam Ortiz',
    clientType: 'individual',
    preparer: 'You',
    stage: 'intake',
    dueDate: '2026-08-10',
    blockingIssue: null,
    openQuestions: 1,
    aiFlags: 0,
    hoursIdle: 8,
    estimatedHoursLeft: 2,
    documents: [w2Ortiz],
    fields: [
      {
        id: 'f-ortiz-wages',
        form: 'Form 1040',
        label: 'Wages (line 1a)',
        value: '54,800',
        state: 'ai-suggested',
        trace: {
          documentId: 'doc-w2-ortiz',
          region: {
            page: 1,
            label: 'Box 1 — Wages',
            top: 38,
            left: 8,
            width: 84,
            height: 7,
            excerpt: 'Box 1  Wages, tips, other compensation ........ 54,800.00',
          },
          transformations: [
            { label: 'Extracted', detail: 'W-2 Box 1' },
            { label: 'Mapped', detail: 'Personal return for seasonal staff employee' },
          ],
        },
        ai: {
          summary: 'Employee W-2 wages mapped to personal return.',
          rationale: 'Single employer W-2 on file for Sam Ortiz’s personal filing.',
          confidence: 0.95,
          uncertainty: 'Confirm no outside consulting income.',
          evidence: ['W-2 Box 1 = $54,800', 'Employer: GreenGrowth CPAs'],
          suggestedAction: 'accept',
        },
      },
      {
        id: 'f-ortiz-withheld',
        form: 'Form 1040',
        label: 'Federal tax withheld',
        value: '6,210',
        state: 'verified',
        trace: {
          documentId: 'doc-w2-ortiz',
          region: {
            page: 1,
            label: 'Box 2 — Federal withheld',
            top: 45,
            left: 8,
            width: 84,
            height: 7,
            excerpt: 'Box 2  Federal income tax withheld ............  6,210.00',
          },
          transformations: [
            { label: 'Extracted', detail: 'W-2 Box 2' },
            { label: 'Verified', detail: 'Matches employer withholding report' },
          ],
        },
        ai: {
          summary: 'Withholding matches W-2 Box 2.',
          rationale: 'Direct extraction with no aggregation.',
          confidence: 0.96,
          uncertainty: 'None material.',
          evidence: ['W-2 Box 2 = $6,210'],
          suggestedAction: 'accept',
        },
      },
    ],
  },
  {
    id: 'ret-weiss',
    clientName: 'Elena Weiss',
    clientType: 'individual',
    preparer: 'Alex Rivera',
    stage: 'preparer-review',
    dueDate: '2026-07-27',
    blockingIssue: 'Tax-exempt interest — confirm Form 6251 scope',
    openQuestions: 3,
    aiFlags: 2,
    hoursIdle: 12,
    estimatedHoursLeft: 2,
    documents: [intWeiss],
    fields: [
      {
        id: 'f-weiss-int',
        form: 'Schedule B',
        label: 'Taxable interest',
        value: '2,845',
        state: 'ai-suggested',
        trace: {
          documentId: 'doc-1099int-weiss',
          region: {
            page: 1,
            label: 'Box 1 — Interest income',
            top: 38,
            left: 8,
            width: 84,
            height: 7,
            excerpt: 'Box 1  Interest income ........................  2,845.00',
          },
          transformations: [
            { label: 'Extracted', detail: '1099-INT Box 1' },
            { label: 'Mapped', detail: 'Schedule B taxable interest' },
          ],
        },
        ai: {
          summary: 'Taxable interest pulled from 1099-INT Box 1.',
          rationale: 'Single payer form; Box 1 maps directly to taxable interest.',
          confidence: 0.94,
          uncertainty: 'Confirm no additional bank 1099-INTs are expected.',
          evidence: ['1099-INT Box 1 = $2,845'],
          suggestedAction: 'accept',
        },
      },
      {
        id: 'f-weiss-exempt',
        form: 'Form 1040',
        label: 'Tax-exempt interest',
        value: '410',
        state: 'needs-review',
        trace: {
          documentId: 'doc-1099int-weiss',
          region: {
            page: 1,
            label: 'Box 8 — Tax-exempt interest',
            top: 52,
            left: 8,
            width: 84,
            height: 7,
            excerpt: 'Box 8  Tax-exempt interest ....................    410.00',
          },
          transformations: [
            { label: 'Extracted', detail: '1099-INT Box 8' },
            {
              label: 'Flagged',
              detail: 'AI asks whether AMT preference items apply for this client',
            },
          ],
        },
        ai: {
          summary: 'Tax-exempt interest identified; AMT impact needs a quick check.',
          rationale:
            'Box 8 is present. For higher-income profiles, exempt-interest dividends can affect Form 6251; client profile is incomplete in this package.',
          confidence: 0.67,
          uncertainty: 'Moderate — confirm if Form 6251 is in scope.',
          evidence: ['1099-INT Box 8 = $410', 'No Form 6251 worksheet uploaded'],
          suggestedAction: 'verify',
        },
      },
    ],
  },
]

/** Extra dashboard rows (list-only) so prioritization has real volume. */
const extraWork: WorkItem[] = [
  {
    id: 'ret-okonkwo',
    clientName: 'Chidi Okonkwo',
    clientType: 'business',
    preparer: 'You',
    stage: 'extraction',
    dueDate: '2026-07-28',
    blockingIssue: null,
    openQuestions: 0,
    aiFlags: 5,
    hoursIdle: 4,
    estimatedHoursLeft: 4,
  },
  {
    id: 'ret-martinez',
    clientName: 'Sofia Martinez',
    clientType: 'individual',
    preparer: 'You',
    stage: 'intake',
    dueDate: '2026-08-05',
    blockingIssue: null,
    openQuestions: 1,
    aiFlags: 0,
    hoursIdle: 2,
    estimatedHoursLeft: 5,
  },
  {
    id: 'ret-brook',
    clientName: 'Brook & Vale LLP',
    clientType: 'business',
    preparer: 'Sam Ortiz',
    stage: 'partner-review',
    dueDate: '2026-07-26',
    blockingIssue: 'Charitable contribution substantiation',
    openQuestions: 1,
    aiFlags: 2,
    hoursIdle: 30,
    estimatedHoursLeft: 1.5,
  },
  {
    id: 'ret-patel',
    clientName: 'Anika Patel',
    clientType: 'individual',
    preparer: 'You',
    stage: 'ready-to-file',
    dueDate: '2026-07-30',
    blockingIssue: null,
    openQuestions: 0,
    aiFlags: 0,
    hoursIdle: 1,
    estimatedHoursLeft: 0.25,
  },
  {
    id: 'ret-torres',
    clientName: 'Torres Family Trust',
    clientType: 'business',
    preparer: 'You',
    stage: 'client-questions',
    dueDate: '2026-07-23',
    blockingIssue: 'Trustee signature pending',
    openQuestions: 2,
    aiFlags: 0,
    hoursIdle: 48,
    estimatedHoursLeft: 1,
  },
]

export const workQueue: WorkItem[] = [
  ...returns.map(
    ({
      fields: _f,
      documents: _d,
      ...item
    }): WorkItem => item,
  ),
  ...extraWork,
]

/** Returns with full review screens (traceability + AI panel). */
export const OPENABLE_RETURN_IDS = new Set(returns.map((r) => r.id))

export const OPENABLE_RETURNS = returns.map((r) => ({
  id: r.id,
  clientName: r.clientName,
  stage: r.stage,
}))

export function getReturn(id: string): TaxReturnDetail | undefined {
  return returns.find((r) => r.id === id)
}

export function prioritizedQueue(filter: 'mine' | 'all' = 'mine'): Array<WorkItem & { score: number }> {
  const list =
    filter === 'mine' ? workQueue.filter((w) => w.preparer === 'You') : workQueue
  return list
    .map((item) => ({ ...item, score: scoreUrgency(item) }))
    .sort((a, b) => b.score - a.score)
}
