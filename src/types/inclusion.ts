import type { InstitutionKind } from "@/types/registration"

/** A pseudonymised member row — internal inclusion teams never see names, phone or account numbers. */
export type PseudonymisedMember = {
  pseudoId: string
  inclusionScore: number
  trend: "up" | "down" | "flat"
}

export type Segment = {
  id: string
  orgId: string
  orgKind: InstitutionKind
  name: string
  description: string
  memberCount: number
  avgInclusionScore: number
  avgSavingsRwf: number
  trend: "up" | "down" | "flat"
  /** A handful of pseudonymised rows for the internal drill-down — never the full membership. */
  sampleMembers: PseudonymisedMember[]
}

export type ProgrammeStatus = "planned" | "active" | "completed"

export type Programme = {
  id: string
  orgId: string
  orgKind: InstitutionKind
  name: string
  description: string
  segmentIds: string[]
  status: ProgrammeStatus
  enrolled: number
  completionRatePct: number
  startDate: string
}

export type LearningFormat = "video" | "workshop" | "sms_course"

export type LearningModule = {
  id: string
  orgId: string
  orgKind: InstitutionKind
  title: string
  topic: string
  format: LearningFormat
  completions: number
  avgScoreImprovementPct: number
}

export type OutreachChannel = "field_visit" | "radio" | "sms" | "community_event"

export type OutreachActivity = {
  id: string
  orgId: string
  orgKind: InstitutionKind
  title: string
  channel: OutreachChannel
  district: string
  date: string
  reached: number
}

export type ImpactSnapshot = {
  orgId: string
  orgKind: InstitutionKind
  period: string
  membersReached: number
  avgInclusionScoreChangePct: number
  savingsGrowthPct: number
  programmesCompleted: number
  topOutcome: string
  trend: { month: string; scoreIndex: number }[]
}

export type OverviewKpiId = "consented_members" | "active_savers" | "first_time_borrowers" | "programme_reach"

export type OverviewKpi = {
  id: OverviewKpiId
  orgId: string
  orgKind: InstitutionKind
  label: string
  caption: string
  value: number
  previousValue: number
  unit: "count" | "percent"
  /** ~6 trailing periods for the sparkline, oldest first. */
  trend: { label: string; value: number }[]
}

/** The breakdowns the overview checks for gaps in who is being reached. */
export type InclusionGapDimension = "gender" | "age_band" | "district"

export type InclusionGapRow = {
  orgId: string
  orgKind: InstitutionKind
  dimension: InclusionGapDimension
  group: string
  memberCount: number
  savingsUptakePct: number
  creditUptakePct: number
}

export type AiInsightActionTarget = "segments" | "programmes" | "outreach" | "learning"

export type AiInsight = {
  id: string
  orgId: string
  orgKind: InstitutionKind
  text: string
  reasoning: string
  dataSource: string
  actionLabel: string
  actionTarget: AiInsightActionTarget
}

export type InsightFeedbackVote = "up" | "down"
