import consentRecordsJson from "@/mock/consent-records.json"
import consentTrendJson from "@/mock/consent-trend.json"
import withdrawalInsightsJson from "@/mock/consent-withdrawal-reasons.json"
import type {
  ConsentRecord,
  ConsentTrendPoint,
  WithdrawalInsights,
} from "@/types/consent-analytics"

const consentRecords: ConsentRecord[] = consentRecordsJson as ConsentRecord[]
const consentTrend: ConsentTrendPoint[] = consentTrendJson as ConsentTrendPoint[]
const withdrawalInsights: WithdrawalInsights = withdrawalInsightsJson as WithdrawalInsights

export async function getConsentRecords(): Promise<ConsentRecord[]> {
  return consentRecords
}

export async function getConsentTrend(): Promise<ConsentTrendPoint[]> {
  return consentTrend
}

export async function getWithdrawalInsights(): Promise<WithdrawalInsights> {
  return withdrawalInsights
}
