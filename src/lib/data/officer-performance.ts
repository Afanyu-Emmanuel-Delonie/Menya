import type { Customer, CustomerConsentStatus } from "@/types/customer"
import type { LoanApplication } from "@/types/customer"
import type { FollowUp, FollowUpType, OfficerPerformance, OfficerAnalytics } from "@/types/officer"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function seedFromName(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return hash
}

function formatDate(date: Date) {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

const TREND_MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const overrideReasonPool = [
  "Stronger collateral than Menya could see",
  "Long-standing customer relationship",
  "Recent income not yet reflected in the data",
  "Co-signer added after Menya scored the file",
]

/** Approval limits aren't real auth data yet — seeded per officer name until Part A3 adds them to mock data. */
export function getApprovalLimit(officerName: string): number {
  const seed = seedFromName(officerName)
  return 1_500_000 + (seed % 6) * 250_000
}

export function getOfficerAnalytics(
  officerName: string,
  myApplications: LoanApplication[],
  myCustomers: Customer[]
): OfficerAnalytics {
  const seed = seedFromName(officerName)

  // decisions trend — 6 months of approved / declined
  const decisionsTrend = TREND_MONTHS.map((month, i) => ({
    month,
    approved: 2 + ((seed + i * 3) % 6),
    declined: 1 + ((seed + i * 2) % 3),
  }))

  // pipeline breakdown
  const pipeline = {
    submitted: myApplications.filter((a) => a.status === "submitted").length,
    in_review: myApplications.filter((a) => a.status === "in_review").length,
    approved: myApplications.filter((a) => a.status === "approved").length,
    declined: myApplications.filter((a) => a.status === "declined").length,
  }

  // consent health
  const consentCounts: Record<CustomerConsentStatus, number> = {
    active: 0, pending: 0, expired: 0, withdrawn: 0, declined: 0,
  }
  for (const c of myCustomers) consentCounts[c.consentStatus]++
  const expiringSoon = myCustomers.filter(
    (c) =>
      c.consentStatus === "active" &&
      c.consentExpiresAt &&
      !Number.isNaN(new Date(c.consentExpiresAt).getTime()) &&
      new Date(c.consentExpiresAt).getTime() <= Date.now() + 30 * 24 * 60 * 60 * 1000
  ).length

  // portfolio risk — seeded summary
  const activeLoans = 4 + (seed % 8)
  const lateCount = seed % 3
  const watchCount = 1 + (seed % 2)
  const onTimeRate = Math.round(((activeLoans - lateCount) / activeLoans) * 100)
  const totalOutstanding = (800_000 + (seed % 12) * 200_000) * activeLoans

  return {
    decisionsTrend,
    pipeline,
    consentHealth: { ...consentCounts, expiringSoon },
    portfolioRisk: { activeLoans, lateCount, watchCount, onTimeRate, totalOutstanding },
  }
}

export function getOfficerPerformance(officerName: string, myApplications: LoanApplication[]): OfficerPerformance {
  const seed = seedFromName(officerName)
  const decided = myApplications.filter((a) => a.status === "approved" || a.status === "declined")
  const approved = decided.filter((a) => a.status === "approved")

  return {
    approvalLimitRwf: getApprovalLimit(officerName),
    decidedThisWeek: decided.length,
    avgDecisionDays: 1 + (seed % 4),
    approvalRatePct: decided.length ? Math.round((approved.length / decided.length) * 100) : 0,
    followedMenyaPct: 78 + (seed % 15),
    overriddenCount: seed % 4,
    topOverrideReasons: overrideReasonPool.slice(seed % 2, (seed % 2) + 2),
  }
}

const followUpPool: { type: FollowUpType; reason: string }[] = [
  { type: "visit", reason: "Check on business progress before deciding" },
  { type: "call", reason: "Confirm income details with the customer" },
  { type: "document", reason: "Collect the missing proof of income" },
  { type: "call", reason: "Follow up on a consent request sent last week" },
  { type: "visit", reason: "Household visit requested by the customer" },
]

export function getFollowUps(officerName: string, myCustomers: Customer[], today: Date): FollowUp[] {
  if (myCustomers.length === 0) return []
  const seed = seedFromName(officerName)
  const count = Math.min(myCustomers.length, 3 + (seed % 3))

  return Array.from({ length: count }).map((_, i) => {
    const customer = myCustomers[(seed + i * 7) % myCustomers.length]
    const pick = followUpPool[(seed + i * 3) % followUpPool.length]
    const due = new Date(today)
    due.setDate(due.getDate() + ((seed + i * 5) % 7))
    return {
      id: `fu-${seed}-${i}`,
      type: pick.type,
      customerId: customer.id,
      customerName: customer.name,
      reason: pick.reason,
      dueDate: formatDate(due),
    }
  })
}
