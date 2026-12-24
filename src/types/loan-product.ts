export type LoanProductStatus = "active" | "paused" | "pending_approval" | "rejected"

export type LoanProduct = {
  id: string
  name: string
  description: string
  minAmount: number
  maxAmount: number
  minTermMonths: number
  maxTermMonths: number
  minCreditScore: number
  interestRatePct: number
  status: LoanProductStatus
  /** Set when a Loan Officer proposed this product rather than an Admin creating it directly. */
  proposedBy?: string
  /** Menya's plain-language take on the proposal, shown to the officer and to the admin reviewing it. */
  aiRecommendation?: string
  /** The admin's reason, shown to the officer, when a proposal is rejected. */
  reviewNote?: string
}
