export type FieldState =
  | 'ai-suggested'
  | 'needs-review'
  | 'verified'
  | 'corrected'
  | 'locked'

export type Urgency = 'critical' | 'high' | 'medium' | 'low'

export type ReturnStage =
  | 'intake'
  | 'extraction'
  | 'preparer-review'
  | 'client-questions'
  | 'partner-review'
  | 'ready-to-file'

/** Six product roles — one shell, different lenses. */
export type RoleId =
  | 'taxpayer'
  | 'business-owner'
  | 'preparer'
  | 'reviewer'
  | 'firm-admin'
  | 'seasonal-staff'

export interface RoleProfile {
  id: RoleId
  label: string
  personName: string
  description: string
  /** Staff can open firm tools; clients see portal. */
  kind: 'client' | 'staff'
  /** Optional second hat (e.g. staff with a personal return). */
  alsoHasPersonalReturn?: boolean
  personalReturnId?: string
}

export interface SourceRegion {
  page: number
  label: string
  top: number
  left: number
  width: number
  height: number
  excerpt: string
}

export interface TransformationStep {
  label: string
  detail: string
}

export interface TraceLink {
  documentId: string
  region: SourceRegion
  transformations: TransformationStep[]
}

export interface AiInsight {
  summary: string
  rationale: string
  confidence: number
  uncertainty: string
  evidence: string[]
  suggestedAction: 'accept' | 'verify' | 'correct' | 'request-docs'
}

export interface ReturnField {
  id: string
  form: string
  label: string
  value: string
  state: FieldState
  trace: TraceLink
  ai: AiInsight
  /** Original AI value retained after a human correction (for diff display). */
  aiProposedValue?: string
}

export interface SourceDocument {
  id: string
  name: string
  type: string
  issuer: string
  taxYear: number
  pages: number
  uploadedAt: string
  lines: string[]
}

export interface WorkItem {
  id: string
  clientName: string
  clientType: 'individual' | 'business'
  preparer: string
  stage: ReturnStage
  dueDate: string
  blockingIssue: string | null
  openQuestions: number
  aiFlags: number
  hoursIdle: number
  estimatedHoursLeft: number
}

export interface TaxReturnDetail extends WorkItem {
  fields: ReturnField[]
  documents: SourceDocument[]
}

export interface StatusEvent {
  id: string
  at: string
  /** Client-safe label */
  clientLabel: string
  /** Staff detail */
  staffLabel: string
  owner: string
  done: boolean
}

export interface StatusSnapshot {
  returnId: string
  clientName: string
  stage: ReturnStage
  /** One sentence both audiences understand */
  sharedHeadline: string
  nextOwner: 'client' | 'preparer' | 'reviewer' | 'partner'
  nextActionClient: string
  nextActionStaff: string
  blocked: boolean
  blockReason: string | null
  events: StatusEvent[]
  percentComplete: number
}

export type MessageVisibility = 'client' | 'internal'

export interface CollabMessage {
  id: string
  author: string
  authorRole: 'client' | 'preparer' | 'reviewer'
  visibility: MessageVisibility
  body: string
  at: string
}

export interface CollabThread {
  id: string
  returnId: string
  title: string
  /** Anchored object — not a generic inbox */
  linkedType: 'document' | 'issue' | 'questionnaire' | 'task'
  linkedId: string
  linkedLabel: string
  /** Optional deep link into return review for this thread */
  linkedFieldId?: string
  status: 'open' | 'waiting-client' | 'waiting-firm' | 'resolved'
  nextOwner: 'client' | 'firm'
  messages: CollabMessage[]
}

export interface ClientTask {
  id: string
  title: string
  detail: string
  status: 'todo' | 'doing' | 'done'
  urgency: Urgency
  linkedType: 'document' | 'questionnaire' | 'message' | 'task'
  linkedPath: string
}

export interface LibraryItem {
  id: string
  name: string
  type: string
  clientName: string
  returnId: string
  taxYear: number
  status: 'needs-review' | 'verified' | 'ai-suggested' | 'missing-pages' | 'archived'
  uploadedAt: string
  pages: number
  tags: string[]
  folder: string
}
