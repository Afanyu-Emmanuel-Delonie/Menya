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
