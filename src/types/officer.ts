export type FollowUpType = "visit" | "call" | "document"

export type FollowUp = {
  id: string
  type: FollowUpType
  customerId: string
  customerName: string
  reason: string
  dueDate: string
}

export type OfficerPerformance = {
  approvalLimitRwf: number
  decidedThisWeek: number
  avgDecisionDays: number
  approvalRatePct: number
  followedMenyaPct: number
  overriddenCount: number
  topOverrideReasons: string[]
}

export type OfficerAnalytics = {
  decisionsTrend: { month: string; approved: number; declined: number }[]
  pipeline: { submitted: number; in_review: number; approved: number; declined: number }
  consentHealth: {
    active: number
    pending: number
    expired: number
    withdrawn: number
    declined: number
    expiringSoon: number
  }
  portfolioRisk: {
    activeLoans: number
    lateCount: number
    watchCount: number
    onTimeRate: number
    totalOutstanding: number
  }
}
