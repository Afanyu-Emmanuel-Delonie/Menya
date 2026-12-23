import institutionsJson from "@/mock/institutions.json"
import type {
  ActivityEvent,
  ApplicationRecord,
  ConsentMonth,
  Institution,
  InstitutionDetail,
  NewInstitutionInput,
  UploadRecord,
} from "@/types/institution"

const institutions: Institution[] = institutionsJson as Institution[]
const apiKeyRotations: Record<string, number> = {}

function maskedApiKey(id: string, seed: number) {
  const rotation = apiKeyRotations[id] ?? 0
  const value = (seed + rotation * 7919) % 65536
  return `mnya_live_••••${value.toString(16).padStart(4, "0")}`
}

function seedFromId(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  }
  return hash
}

function buildMembersScoredHistory(base: Institution, seed: number) {
  const months = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]
  const growth = base.status === "pending" ? 0 : base.membersScored
  return months.map((label, i) => ({
    label,
    value: Math.round((growth / 6) * (i + 1) * (0.85 + ((seed + i) % 10) / 50)),
  }))
}

function buildConsentHistory(base: Institution, seed: number): ConsentMonth[] {
  if (base.status === "pending") return []
  const months = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]
  return months.map((label, i) => {
    const granted = 40 + ((seed + i * 7) % 60)
    const declined = 3 + ((seed + i * 3) % 8)
    const withdrawn = 1 + ((seed + i * 5) % 4)
    return { label, granted, declined, withdrawn }
  })
}

function buildUploads(base: Institution, seed: number): UploadRecord[] {
  if (base.status === "pending") return []
  const statuses: UploadRecord["status"][] = ["success", "success", "success", "failed", "success"]
  return Array.from({ length: 5 }).map((_, i) => ({
    date: `${String(10 - i).padStart(2, "0")} Nov 2026`,
    records: 200 + ((seed + i * 13) % 1800),
    status: base.apiStatus === "down" && i === 0 ? "failed" : statuses[(seed + i) % statuses.length],
    duration: `${1 + ((seed + i) % 6)}m ${((seed + i * 3) % 60)
      .toString()
      .padStart(2, "0")}s`,
  }))
}

function buildScoreDistribution(base: Institution, seed: number) {
  if (base.status === "pending") return []
  const labels = ["0–20", "21–40", "41–60", "61–80", "81–100"]
  const weights = [0.05, 0.15, 0.3, 0.32, 0.18]
  return labels.map((bucket, i) => ({
    bucket,
    count: Math.round(base.membersScored * weights[i] * (0.9 + ((seed + i) % 20) / 100)),
  }))
}

const APPLICANT_NAMES: Record<string, string[]> = {
  bank: [
    "Jean Mugisha", "Vestine Mukandayisenga", "Pascal Habimana",
    "Claudine Ingabire", "Emmanuel Twagirayezu", "Aline Uwase",
    "Eric Nshimiyimana", "Beatrice Nyirahabimana",
  ],
  sacco: [
    "Immaculée Uwimana", "Théogène Nkurunziza", "Solange Mukamana",
    "Fidèle Habimana", "Odette Nyiraneza", "Damascène Bizimana",
    "Chantal Ingabire", "Innocent Niyonsenga",
  ],
  default: [
    "Alice Uwase", "Robert Nkusi", "Marie Mukamana",
    "Joseph Habimana", "Grace Ingabire", "Patrick Nshuti",
  ],
}

const LOAN_AMOUNTS: Record<string, number[]> = {
  bank: [200000, 350000, 500000, 750000, 1000000, 1200000, 1500000, 2000000],
  sacco: [50000, 80000, 120000, 150000, 200000, 250000, 300000, 400000],
  default: [30000, 50000, 75000, 100000, 150000],
}

function buildApplications(base: Institution, seed: number): ApplicationRecord[] {
  if (base.status === "pending") return []
  const kind = base.type === "bank" ? "bank" : base.type === "sacco" ? "sacco" : "default"
  const names = APPLICANT_NAMES[kind]
  const amounts = LOAN_AMOUNTS[kind]
  const statuses = ["pending", "pending", "pending", "review", "approved"] as const
  return Array.from({ length: 5 }).map((_, i) => ({
    id: `${base.id}-app-${i + 1}`,
    name: names[(seed + i * 3) % names.length],
    amount: `RWF ${amounts[(seed + i * 7) % amounts.length].toLocaleString()}`,
    score: 50 + ((seed + i * 11) % 45),
    status: statuses[(seed + i) % statuses.length],
  }))
}

const ACTIVITY_TEMPLATES: Record<string, { label: string; detail: string }[]> = {
  bank: [
    { label: "Loan approved", detail: "A high-score application was approved by a loan officer." },
    { label: "New consent granted", detail: "A customer granted data sharing consent." },
    { label: "Data upload completed", detail: "Core banking data synced successfully." },
    { label: "Score refreshed", detail: "Customer credit scores updated from latest data." },
  ],
  sacco: [
    { label: "Member scored", detail: "A new member's financial profile was scored." },
    { label: "Consent request sent", detail: "Consent request dispatched to a member." },
    { label: "Data upload completed", detail: "SACCO ledger data synced successfully." },
    { label: "Loan disbursed", detail: "An approved loan was disbursed to a member." },
  ],
  default: [
    { label: "Profile updated", detail: "A member profile was updated." },
    { label: "Data synced", detail: "Latest records synced to the platform." },
  ],
}

const ACTIVITY_TIMES = ["Just now", "5 min ago", "22 min ago", "1h ago", "3h ago", "Today, 09:14"]

function buildActivity(base: Institution, seed: number): ActivityEvent[] {
  const typeLabel = base.type === "bank" ? "Bank" : base.type === "sacco" ? "SACCO" : base.type.replace("_", " ")
  const events: ActivityEvent[] = [
    { id: "joined", label: "Joined Menya", detail: `Onboarded as a ${typeLabel}`, time: base.joinedAt },
  ]
  if (base.status !== "pending") {
    events.push({ id: "approved", label: "Approved", detail: "Institution approved by platform admin", time: base.joinedAt })
  }
  if (base.apiStatus !== "healthy") {
    events.push({
      id: "api-issue",
      label: base.apiStatus === "down" ? "API connection lost" : "API latency degraded",
      detail: "Data uploads may be affected until this is resolved.",
      time: base.lastUpload,
    })
  }
  if (base.status === "suspended") {
    events.push({ id: "suspended", label: "Suspended", detail: "Suspended pending a compliance review.", time: base.lastUpload })
  }
  if (base.status === "active") {
    const kind = base.type === "bank" ? "bank" : base.type === "sacco" ? "sacco" : "default"
    const templates = ACTIVITY_TEMPLATES[kind]
    const recent = templates.map((t, i) => ({
      id: `recent-${i}`,
      label: t.label,
      detail: t.detail,
      time: ACTIVITY_TIMES[(seed + i) % ACTIVITY_TIMES.length],
    }))
    events.unshift(...recent)
  }
  return events
}

export async function getInstitutions(): Promise<Institution[]> {
  return institutions
}

export async function getInstitutionById(id: string): Promise<InstitutionDetail | undefined> {
  const base = institutions.find((i) => i.id === id)
  if (!base) return undefined

  const seed = seedFromId(id)

  return {
    ...base,
    loansProposed: base.status === "pending" ? 0 : Math.round(base.membersScored * 0.08),
    avgInclusionScore: base.status === "pending" ? 0 : Math.round((55 + (seed % 30)) * 10) / 10,
    membersScoredHistory: buildMembersScoredHistory(base, seed),
    scoreDistribution: buildScoreDistribution(base, seed),
    consentHistory: buildConsentHistory(base, seed),
    uploads: buildUploads(base, seed),
    apiKeyMasked: maskedApiKey(id, seed),
    apiRequestsThisMonth: base.status === "pending" ? 0 : 4000 + (seed % 90000),
    apiErrorRate: base.apiStatus === "healthy" ? 0.2 + (seed % 5) / 10 : base.apiStatus === "degraded" ? 3.5 + (seed % 5) / 2 : 100,
    applications: buildApplications(base, seed),
    activity: buildActivity(base, seed),
  }
}

export async function setInstitutionStatus(id: string, status: "active" | "suspended") {
  const institution = institutions.find((i) => i.id === id)
  if (!institution) throw new Error("Institution not found")
  institution.status = status
  return institution
}

export async function rotateInstitutionApiKey(id: string) {
  const institution = institutions.find((i) => i.id === id)
  if (!institution) throw new Error("Institution not found")
  apiKeyRotations[id] = (apiKeyRotations[id] ?? 0) + 1
  return { apiKeyMasked: maskedApiKey(id, seedFromId(id)) }
}

let nextId = institutions.length + 1

export async function createInstitution(input: NewInstitutionInput): Promise<Institution> {
  const institution: Institution = {
    id: `${input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${nextId++}`,
    name: input.name,
    type: input.type,
    district: input.district,
    status: "pending",
    membersScored: 0,
    consentRate: 0,
    lastUpload: "—",
    apiStatus: "healthy",
    joinedAt: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    contactName: input.contactName,
    contactEmail: input.contactEmail,
  }
  institutions.unshift(institution)
  return institution
}
