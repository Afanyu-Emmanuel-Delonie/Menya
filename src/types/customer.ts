import type { ExplainabilityFactor } from "@/types/models"
import type { ConsentScope } from "@/types/consent-analytics"

export type CustomerConsentStatus = "active" | "pending" | "declined" | "withdrawn" | "expired"
export type RiskLevel = "low" | "medium" | "high"
export type DataSourceKind = "bank" | "momo" | "sacco_ledger" | "group_records"
export type BehaviourLevel = "strong" | "fair" | "weak"

export type BehaviourFactor = {
  id: string
  label: string
  level: BehaviourLevel
  detail: string
}

export type RecommendedProduct = {
  id: string
  name: string
  fitReason: string
  maxAmount: number
  termMonths: number
}

export type CustomerApplicationStatus = "submitted" | "in_review" | "approved" | "declined"

export type CustomerApplication = {
  id: string
  productName: string
  amount: number
  status: CustomerApplicationStatus
  submittedAt: string
}

export type ConsentTimelineEvent = {
  label: string
  at: string
  detail?: string
}

export type DataSourceDetail = {
  source: DataSourceKind
  lastUpdated: string
  recordCount: number
}

export type Customer = {
  id: string
  institutionId: string
  name: string
  maskedId: string
  maskedPhone: string
  district: string
  consentStatus: CustomerConsentStatus
  consentExpiresAt: string | null
  inclusionScore: number | null
  riskLevel: RiskLevel | null
  bestMatchProduct: string | null
  officerId: string | null
  officerName: string | null
  dataSources: DataSourceKind[]
  lastScoredAt: string
}

export type CustomerDetail = Customer & {
  scoreHistory: { label: string; value: number }[]
  factors: ExplainabilityFactor[]
  behaviour: BehaviourFactor[]
  recommendedProducts: RecommendedProduct[]
  applications: CustomerApplication[]
  dataSourceDetails: DataSourceDetail[]
  consentTimeline: ConsentTimelineEvent[]
  consentCategories: ConsentScope[]
}
