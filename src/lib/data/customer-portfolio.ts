import { getCustomerDetail } from "@/lib/data/institution-customers"
import type { CustomerPortfolio, LoanStatus, RepaymentOutcome, RiskLevel } from "@/types/customer"
import type { InstitutionKind } from "@/types/registration"

const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function seedFor(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return hash
}

function statusForDaysLate(daysLate: number): LoanStatus {
  if (daysLate === 0) return "on_track"
  if (daysLate <= 15) return "watch"
  return "late"
}

const riskLevels: RiskLevel[] = ["low", "medium", "high"]

const warningPool = [
  "MoMo income down 35% in the last 2 months",
  "Missed 2 savings group contributions",
  "Large unexplained cash withdrawal last month",
  "Business sales slower than when the loan was approved",
]

export function getCustomerPortfolio(
  institutionId: string,
  kind: InstitutionKind,
  customerId: string
): CustomerPortfolio | null {
  const detail = getCustomerDetail(institutionId, kind, customerId)
  if (!detail) return null

  const approved = detail.applications.find((a) => a.status === "approved")
  if (!approved || detail.riskLevel === null) return null

  const seed = seedFor(approved.id)
  const daysLate = [0, 0, 0, 5, 18, 42][seed % 6]
  const currentRisk = detail.riskLevel
  const riskAtApproval = riskLevels[(riskLevels.indexOf(currentRisk) + (seed % 2 === 0 ? 0 : 1)) % 3]
  const warningCount = daysLate > 0 ? 1 + (seed % 2) : 0

  return {
    applicationId: approved.id,
    productName: approved.productName,
    amount: approved.amount,
    disbursedAt: approved.submittedAt,
    nextPaymentAt: `${5 + (seed % 20)} Jan 2027`,
    daysLate,
    status: statusForDaysLate(daysLate),
    riskAtApproval,
    currentRisk,
    earlyWarnings: Array.from({ length: warningCount }).map((_, i) => warningPool[(seed + i) % warningPool.length]),
    repaymentHistory: MONTHS.map((month, i) => ({
      month,
      outcome: (seed + i * 5) % 5 === 0 ? "late" : "on_time" as RepaymentOutcome,
    })),
  }
}
