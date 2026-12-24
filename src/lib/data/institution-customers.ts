import { rwandaDistricts } from "@/lib/schemas/auth"
import { DEMO_USERS } from "@/lib/auth/mock-users"
import { getApplicationDecision } from "@/lib/data/application-decisions"
import { getExternalApplications } from "@/lib/data/external-applications"
import type {
  BehaviourFactor,
  ConsentTimelineEvent,
  Customer,
  CustomerApplication,
  CustomerConsentStatus,
  CustomerDetail,
  DataSourceDetail,
  DataSourceKind,
  LoanApplication,
  RecommendedProduct,
  RiskLevel,
} from "@/types/customer"
import type { ExplainabilityFactor } from "@/types/models"
import type { ConsentScope } from "@/types/consent-analytics"
import type { InstitutionKind } from "@/types/registration"

const FIRST_NAMES = [
  "Eric", "Diane", "Jean Bosco", "Claudine", "Pascal", "Aline", "Emmanuel", "Grace",
  "Patrick", "Chantal", "Innocent", "Immaculee", "Vincent", "Solange", "Olivier", "Yvette",
  "Celestin", "Beatrice", "Theogene", "Jeanne", "Faustin", "Marie Claire", "Alex", "Francine",
  "Jules", "Esperance", "Gilbert", "Josiane", "Damien", "Clarisse", "Fabrice", "Delphine",
  "Augustin", "Vestine", "Herve", "Pelagie", "Claude", "Nadine", "Boniface", "Odette",
]

const LAST_NAMES = [
  "Mugisha", "Umutoni", "Habimana", "Ingabire", "Niyonsenga", "Uwase", "Nkurunziza", "Mukamana",
  "Rugamba", "Uwimana", "Nshimiyimana", "Mukeshimana", "Bizimana", "Nyirahabimana", "Twahirwa",
  "Mukandayisenga", "Ntakirutimana", "Uwizeyimana", "Nsengimana", "Murekatete",
]

const SCOPES: ConsentScope[] = [
  "transaction_history", "savings_balance", "loan_history", "credit_score", "identity_verification",
]

function seedFromId(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  }
  return hash
}

function nameFor(seed: number) {
  const first = FIRST_NAMES[seed % FIRST_NAMES.length]
  const last = LAST_NAMES[(seed * 7) % LAST_NAMES.length]
  return `${first} ${last}`
}

function maskedIdFor(seed: number) {
  return `•••• ${(1000 + (seed % 9000)).toString()}`
}

function maskedPhoneFor(seed: number) {
  return `•••• ${(100 + (seed % 900)).toString()}`
}

function statusForIndex(i: number): CustomerConsentStatus {
  if (i < 3) return "expired"
  if (i < 5) return "withdrawn"
  if (i < 10) return "pending"
  if (i < 13) return "declined"
  return "active"
}

function riskForSeed(seed: number): RiskLevel {
  const levels: RiskLevel[] = ["low", "medium", "high"]
  return levels[seed % 3]
}

function officerPool(institutionId: string, kind: InstitutionKind) {
  const real = DEMO_USERS.find((u) => u.institutionId === institutionId && u.role === "loan_officer")
  const extra =
    kind === "bank"
      ? ["Clarisse Mukeshimana", "Herve Bizimana"]
      : ["Josiane Uwimana", "Boniface Nsengimana"]
  return [real?.name, ...extra].filter((n): n is string => !!n)
}

function dataSourcesFor(kind: InstitutionKind, seed: number): DataSourceKind[] {
  const pair: [DataSourceKind, DataSourceKind] = kind === "bank" ? ["bank", "momo"] : ["sacco_ledger", "momo"]
  return seed % 3 === 0 ? pair : [pair[seed % 2]]
}

const bestMatchByKind: Record<InstitutionKind, string[]> = {
  bank: ["Emergency Loan", "Business Growth Loan", "Asset Finance"],
  sacco: ["Agri Loan", "School Fees Loan", "Emergency Loan"],
}

export function getCustomers(institutionId: string, kind: InstitutionKind): Customer[] {
  const officers = officerPool(institutionId, kind)
  const count = 40

  return Array.from({ length: count }).map((_, i) => {
    const seed = seedFromId(`${institutionId}-${i}`)
    const status = statusForIndex(i)
    const hasScore = status === "active"
    const district = rwandaDistricts[seed % rwandaDistricts.length]

    return {
      id: `cust-${institutionId}-${i + 1}`,
      institutionId,
      name: nameFor(seed),
      maskedId: maskedIdFor(seed),
      maskedPhone: maskedPhoneFor(seed),
      district,
      consentStatus: status,
      consentExpiresAt:
        status === "active"
          ? i < 16
            ? "14 Jan 2027" // expiring within 30 days of "today" (23 Dec 2026)
            : "12 Mar 2027"
          : status === "expired"
            ? "02 Oct 2026"
            : null,
      inclusionScore: hasScore ? 20 + (seed % 76) : null,
      riskLevel: hasScore ? riskForSeed(seed) : null,
      bestMatchProduct: hasScore ? bestMatchByKind[kind][seed % 3] : null,
      officerId: officers.length ? `officer-${seed % officers.length}` : null,
      officerName: officers.length ? officers[seed % officers.length] : null,
      dataSources: dataSourcesFor(kind, seed),
      lastScoredAt: hasScore ? `${1 + (seed % 6)} days ago` : "—",
    }
  })
}

export function getCustomerById(institutionId: string, kind: InstitutionKind, id: string): Customer | undefined {
  return getCustomers(institutionId, kind).find((c) => c.id === id)
}

function buildScoreHistory(seed: number): { label: string; value: number }[] {
  const months = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]
  const base = 20 + (seed % 76)
  return months.map((label, i) => ({
    label,
    value: Math.max(5, Math.min(100, Math.round(base * (0.8 + ((seed + i) % 10) / 40)))),
  }))
}

function buildFactors(seed: number): ExplainabilityFactor[] {
  const raises = [
    "Saves every week in a savings group",
    "Steady MoMo cash-in for 6 months",
    "No missed loan repayments in the last year",
    "Income lands on a regular schedule",
  ]
  const lowers = [
    "Savings balance dropped sharply last month",
    "Short credit history with this institution",
    "A loan was repaid late once in the past year",
  ]
  return [
    { factor: raises[seed % raises.length], impact: 30 + (seed % 20), direction: "raises" },
    { factor: raises[(seed + 1) % raises.length], impact: 15 + (seed % 15), direction: "raises" },
    { factor: lowers[seed % lowers.length], impact: 8 + (seed % 10), direction: "lowers" },
  ]
}

function behaviourLevelFor(seed: number) {
  return (["strong", "fair", "weak"] as const)[seed % 3]
}

function buildBehaviour(seed: number, kind: InstitutionKind): BehaviourFactor[] {
  const base: BehaviourFactor[] = [
    {
      id: "income",
      label: "Income regularity",
      level: behaviourLevelFor(seed),
      detail: "Money comes in on a similar schedule most months.",
    },
    {
      id: "savings",
      label: "Savings habit",
      level: behaviourLevelFor(seed + 1),
      detail: "Sets money aside regularly, even in small amounts.",
    },
    {
      id: "momo",
      label: "MoMo activity",
      level: behaviourLevelFor(seed + 2),
      detail: "Uses mobile money often enough to show a clear pattern.",
    },
    {
      id: "repayment",
      label: "Repayment history",
      level: behaviourLevelFor(seed + 3),
      detail: "How reliably past loans were paid back on time.",
    },
    {
      id: "existing-loans",
      label: "Existing loans",
      level: behaviourLevelFor(seed + 4),
      detail: "How much of their income is already committed elsewhere.",
    },
  ]
  if (kind === "sacco") {
    base.push(
      {
        id: "share-capital",
        label: "Share capital",
        level: behaviourLevelFor(seed + 5),
        detail: "Shares held with the SACCO, a sign of long-term commitment.",
      },
      {
        id: "guarantors",
        label: "Guarantors",
        level: behaviourLevelFor(seed + 6),
        detail: "Other members willing to guarantee this person's loans.",
      }
    )
  }
  return base
}

function buildRecommendedProducts(seed: number, kind: InstitutionKind): RecommendedProduct[] {
  const names = bestMatchByKind[kind]
  return names.map((name, i) => ({
    id: `${name.toLowerCase().replace(/\s+/g, "-")}`,
    name,
    fitReason:
      i === 0
        ? "Matches their regular income and savings pattern."
        : i === 1
          ? "Fits their steady MoMo and repayment history."
          : "A longer-term option given their existing commitments.",
    maxAmount: 200000 * (1 + ((seed + i) % 8)),
    termMonths: 6 + ((seed + i) % 4) * 6,
  }))
}

function buildApplications(seed: number, kind: InstitutionKind): CustomerApplication[] {
  const statuses: CustomerApplication["status"][] = ["submitted", "in_review", "approved", "declined"]
  const count = seed % 3
  return Array.from({ length: count }).map((_, i) => ({
    id: `app-${seed}-${i}`,
    productName: bestMatchByKind[kind][(seed + i) % 3],
    amount: 100000 * (1 + ((seed + i * 3) % 12)),
    status: statuses[(seed + i) % statuses.length],
    submittedAt: `${10 + i} Oct 2026`,
  }))
}

function buildDataSourceDetails(sources: DataSourceKind[], seed: number): DataSourceDetail[] {
  return sources.map((source, i) => ({
    source,
    lastUpdated: `${1 + ((seed + i) % 6)} days ago`,
    recordCount: 20 + ((seed + i * 11) % 400),
  }))
}

function buildConsentTimeline(status: CustomerConsentStatus): ConsentTimelineEvent[] {
  const events: ConsentTimelineEvent[] = [{ label: "Requested", at: "02 Feb 2026" }]
  if (status === "declined") {
    events.push({ label: "Declined", at: "05 Feb 2026" })
    return events
  }
  events.push({ label: "Accepted", at: "06 Feb 2026" })
  if (status === "withdrawn") {
    events.push({ label: "Withdrawn", at: "14 Aug 2026", detail: "Withdrawn by the customer" })
  } else if (status === "expired") {
    events.push({ label: "Expired", at: "02 Oct 2026" })
  } else if (status === "active") {
    events.push({ label: "Expires", at: "12 Mar 2027" })
  }
  return events
}

export function getApplications(institutionId: string, kind: InstitutionKind): LoanApplication[] {
  const customers = getCustomers(institutionId, kind)
  const fromCustomers = customers.flatMap((customer) => {
    const seed = seedFromId(customer.id)
    return buildApplications(seed, kind).map((app) => ({
      ...app,
      status: getApplicationDecision(institutionId, app.id) ?? app.status,
      customerId: customer.id,
      customerName: customer.name,
      customerMaskedId: customer.maskedId,
      district: customer.district,
      officerName: customer.officerName,
      inclusionScore: customer.inclusionScore,
      riskLevel: customer.riskLevel,
    }))
  })

  const external = getExternalApplications(institutionId).map((app) => ({
    ...app,
    status: getApplicationDecision(institutionId, app.id) ?? app.status,
  }))

  return [...external, ...fromCustomers]
}

export function getApplicationById(
  institutionId: string,
  kind: InstitutionKind,
  id: string
): LoanApplication | undefined {
  return getApplications(institutionId, kind).find((app) => app.id === id)
}

export function getCustomerDetail(
  institutionId: string,
  kind: InstitutionKind,
  id: string
): CustomerDetail | undefined {
  const customer = getCustomerById(institutionId, kind, id)
  if (!customer) return undefined

  const seed = seedFromId(customer.id)

  return {
    ...customer,
    scoreHistory: customer.inclusionScore !== null ? buildScoreHistory(seed) : [],
    factors: customer.inclusionScore !== null ? buildFactors(seed) : [],
    behaviour: customer.inclusionScore !== null ? buildBehaviour(seed, kind) : [],
    recommendedProducts: customer.inclusionScore !== null ? buildRecommendedProducts(seed, kind) : [],
    applications: buildApplications(seed, kind),
    dataSourceDetails: buildDataSourceDetails(customer.dataSources, seed),
    consentTimeline: buildConsentTimeline(customer.consentStatus),
    consentCategories: SCOPES.filter((_, i) => (seed + i) % 2 === 0),
  }
}
