import type {
  InstitutionAdminContact,
  InstitutionApplication,
  InstitutionDataAgreements,
  InstitutionDocuments,
  InstitutionDraft,
  InstitutionKind,
  InstitutionOrgDetails,
  ReviewNote,
} from "@/types/registration"

const DRAFT_KEY = "menya_institution_draft"
const QUEUE_KEY = "menya_registration_queue"

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable — draft/queue just won't survive a refresh
  }
}

export function loadInstitutionDraft(): InstitutionDraft {
  return readJson<InstitutionDraft>(DRAFT_KEY, {})
}

export function saveInstitutionDraft(patch: InstitutionDraft): InstitutionDraft {
  const current = loadInstitutionDraft()
  const next: InstitutionDraft = {
    ...current,
    ...patch,
    org: { ...current.org, ...patch.org },
    adminContact: { ...current.adminContact, ...patch.adminContact },
    documents: { ...current.documents, ...patch.documents },
    dataAgreements: { ...current.dataAgreements, ...patch.dataAgreements },
  }
  writeJson(DRAFT_KEY, next)
  return next
}

export function clearInstitutionDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY)
  } catch {
    // ignore
  }
}

function loadQueue(): InstitutionApplication[] {
  return readJson<InstitutionApplication[]>(QUEUE_KEY, [])
}

function saveQueue(queue: InstitutionApplication[]): void {
  writeJson(QUEUE_KEY, queue)
}

export function listInstitutionApplications(): InstitutionApplication[] {
  return loadQueue()
}

export function getInstitutionApplication(referenceNumber: string): InstitutionApplication | undefined {
  return loadQueue().find((a) => a.referenceNumber === referenceNumber)
}

function nextSequence(kind: "INST" | "GRP"): number {
  const key = `menya_registration_seq_${kind}`
  const current = readJson<number>(key, 0)
  const next = current + 1
  writeJson(key, next)
  return next
}

export function generateReferenceNumber(kind: "INST" | "GRP"): string {
  const year = new Date().getFullYear()
  const seq = nextSequence(kind).toString().padStart(4, "0")
  return `MNY-${kind}-${year}-${seq}`
}

export function submitInstitutionApplication(draft: {
  kind: InstitutionKind
  org: InstitutionOrgDetails
  adminContact: InstitutionAdminContact
  documents: InstitutionDocuments
  dataAgreements: InstitutionDataAgreements
}): InstitutionApplication {
  const application: InstitutionApplication = {
    id: `app-${Date.now()}`,
    referenceNumber: generateReferenceNumber("INST"),
    applicationType: "institution",
    kind: draft.kind,
    status: "submitted",
    submittedAt: new Date().toISOString(),
    org: draft.org,
    adminContact: draft.adminContact,
    documents: draft.documents,
    dataAgreements: draft.dataAgreements,
  }
  const queue = loadQueue()
  queue.push(application)
  saveQueue(queue)
  clearInstitutionDraft()
  return application
}

export function resumeInstitutionDraftFromApplication(application: InstitutionApplication): void {
  const draft: InstitutionDraft = {
    kind: application.kind,
    org: application.org,
    adminContact: application.adminContact,
    documents: application.documents,
    dataAgreements: application.dataAgreements,
  }
  writeJson(DRAFT_KEY, draft)
}

export function setApplicationStatus(
  referenceNumber: string,
  status: InstitutionApplication["status"],
  patch?: { reviewNote?: ReviewNote; rejection?: InstitutionApplication["rejection"] },
): InstitutionApplication | undefined {
  const queue = loadQueue()
  const index = queue.findIndex((a) => a.referenceNumber === referenceNumber)
  if (index === -1) return undefined
  queue[index] = { ...queue[index], status, ...patch }
  saveQueue(queue)
  return queue[index]
}
