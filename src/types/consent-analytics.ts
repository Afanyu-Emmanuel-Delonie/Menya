export type ConsentScope =
  | "transaction_history"
  | "savings_balance"
  | "loan_history"
  | "credit_score"
  | "identity_verification"

export type ConsentChannel = "app" | "ussd" | "agent"

export type ConsentRecordStatus = "active" | "expiring_soon" | "expired" | "withdrawn"

export type ConsentRecord = {
  id: string
  institutionName: string
  institutionLink: string
  scope: ConsentScope
  channel: ConsentChannel
  status: ConsentRecordStatus
  grantedAt: string
  expiresAt: string
  withdrawnAt: string | null
  withdrawalReason: string | null
}

export type ConsentTrendPoint = {
  date: string
  requested: number
  granted: number
  withdrawn: number
  expired: number
}

export type WithdrawalReasonCategory = "risk" | "neutral"

export type WithdrawalReason = {
  reason: string
  count: number
  category: WithdrawalReasonCategory
  trendPct: number
}

export type WithdrawalHotspot = {
  institutionName: string
  institutionLink: string
  scope: ConsentScope
  withdrawalsLast30d: number
  changeVsPriorPct: number
  note: string
}

export type WithdrawalInsights = {
  reasons: WithdrawalReason[]
  hotspots: WithdrawalHotspot[]
}
