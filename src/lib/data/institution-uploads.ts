import uploadsBankJson from "@/mock/institution/uploads-bank.json"
import uploadsSaccoJson from "@/mock/institution/uploads-sacco.json"
import { getCustomers } from "@/lib/data/institution-customers"
import type {
  UploadErrorRow,
  UploadRecord,
  UploadReport,
  UploadScoreChange,
  UploadSkippedRow,
  UploadTimelineEvent,
} from "@/types/uploads"
import type { InstitutionKind } from "@/types/registration"

const baseUploads: Record<InstitutionKind, UploadRecord[]> = {
  bank: uploadsBankJson as UploadRecord[],
  sacco: uploadsSaccoJson as UploadRecord[],
}

function storageKey(institutionId: string) {
  return `menya_uploads_added_${institutionId}`
}

function readAdded(institutionId: string): UploadRecord[] {
  try {
    const raw = window.localStorage.getItem(storageKey(institutionId))
    return raw ? (JSON.parse(raw) as UploadRecord[]) : []
  } catch {
    return []
  }
}

export function getUploads(institutionId: string, kind: InstitutionKind): UploadRecord[] {
  const added = readAdded(institutionId).filter((u) => u.institutionId === institutionId)
  const base = baseUploads[kind].filter((u) => u.institutionId === institutionId)
  return [...added, ...base]
}

export function getUploadById(
  institutionId: string,
  kind: InstitutionKind,
  id: string
): UploadRecord | undefined {
  return getUploads(institutionId, kind).find((u) => u.id === id)
}

export function addUpload(institutionId: string, record: UploadRecord) {
  try {
    const added = readAdded(institutionId)
    window.localStorage.setItem(storageKey(institutionId), JSON.stringify([record, ...added]))
  } catch {
    // ignore storage errors — nothing to persist to
  }
}

function seedFromId(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return hash
}

function buildErrors(upload: UploadRecord): UploadErrorRow[] {
  if (upload.errors === 0) return []
  const problems = [
    { field: "Amount", problem: "Amount is empty", fix: "Fill in the transaction amount before re-uploading." },
    { field: "Date", problem: "Date not recognised", fix: "Use the DD/MM/YYYY format shown in the template." },
    { field: "Phone", problem: "Phone number is missing", fix: "Add the customer's phone number for this row." },
    {
      field: "Account/Member number",
      problem: "Account number doesn't match any known account",
      fix: "Check the account number against your core system and correct it.",
    },
  ]
  const seed = seedFromId(upload.id)
  return Array.from({ length: Math.min(upload.errors, 30) }).map((_, i) => {
    const p = problems[(seed + i) % problems.length]
    return { row: 2 + ((seed + i * 7) % upload.rows), field: p.field, problem: p.problem, fix: p.fix }
  })
}

function buildSkipped(upload: UploadRecord, institutionId: string, kind: InstitutionKind): UploadSkippedRow[] {
  if (upload.skipped === 0) return []
  const withoutConsent = getCustomers(institutionId, kind).filter((c) => c.consentStatus !== "active")
  const seed = seedFromId(upload.id)
  return Array.from({ length: Math.min(upload.skipped, 40) }).map((_, i) => ({
    maskedId: withoutConsent.length
      ? withoutConsent[(seed + i) % withoutConsent.length].maskedId
      : `•••• ${(1000 + ((seed + i * 13) % 9000)).toString()}`,
    reason: "No active consent",
  }))
}

function buildScoreChanges(upload: UploadRecord): UploadScoreChange[] {
  if (upload.status === "failed" || upload.accepted === 0) return []
  const seed = seedFromId(upload.id)
  const changedCount = Math.round(upload.accepted * 0.05)
  return Array.from({ length: Math.min(changedCount, 12) }).map((_, i) => {
    const oldScore = 20 + ((seed + i * 9) % 76)
    const delta = ((seed + i * 5) % 20) - 10
    const newScore = Math.max(0, Math.min(100, oldScore + delta))
    return {
      maskedId: `•••• ${(1000 + ((seed + i * 17) % 9000)).toString()}`,
      oldScore,
      newScore,
      direction: newScore > oldScore ? "up" : newScore < oldScore ? "down" : "unchanged",
    }
  })
}

function buildTimeline(upload: UploadRecord): UploadTimelineEvent[] {
  const timeline: UploadTimelineEvent[] = [{ label: "Uploaded", time: upload.uploadedAt, status: "done" }]
  if (upload.status === "failed") {
    timeline.push({ label: "Validated", time: upload.uploadedAt, status: "failed" })
    return timeline
  }
  timeline.push({ label: "Validated", time: upload.uploadedAt, status: "done" })
  timeline.push({
    label: "Consent check",
    time: upload.uploadedAt,
    status: upload.skipped > 0 ? "skipped" : "done",
  })
  timeline.push({ label: "Scored", time: upload.uploadedAt, status: "done" })
  return timeline
}

export function getUploadReport(
  institutionId: string,
  kind: InstitutionKind,
  id: string
): UploadReport | undefined {
  const upload = getUploadById(institutionId, kind, id)
  if (!upload) return undefined
  return {
    upload,
    errors: buildErrors(upload),
    skipped: buildSkipped(upload, institutionId, kind),
    scoreChanges: buildScoreChanges(upload),
    timeline: buildTimeline(upload),
  }
}
