import Link from "next/link"
import { cn } from "cn"

import { StatCard } from "@/components/shared/stat-card"
import { ConsentAnalyticsTabs } from "@/components/shared/consent-analytics-tabs"
import { ConsentTrendChart } from "@/components/charts/consent-trend-chart"
import { ConsentRecordsExplorer } from "@/components/tables/consent-records-explorer"
import { ConsentCompliancePanel } from "@/components/tables/consent-compliance-panel"
import {
  WithdrawalHotspots,
  WithdrawalReasonsChart,
} from "@/components/shared/withdrawal-insights-panel"
import {
  getConsentRecords,
  getConsentTrend,
  getWithdrawalInsights,
} from "@/lib/data/consent-analytics"
import { getInstitutions } from "@/lib/data/institutions"

function sum(points: { requested: number; granted: number; withdrawn: number }[], key: "requested" | "granted" | "withdrawn") {
  return points.reduce((total, p) => total + p[key], 0)
}

export default async function AdminConsentAnalyticsPage() {
  const [records, trend, withdrawalInsights, institutions] = await Promise.all([
    getConsentRecords(),
    getConsentTrend(),
    getWithdrawalInsights(),
    getInstitutions(),
  ])

  const last30 = trend.slice(-30)
  const prior30 = trend.slice(-60, -30)

  const consentRate = Math.round((sum(last30, "granted") / sum(last30, "requested")) * 100)
  const priorConsentRate = Math.round((sum(prior30, "granted") / sum(prior30, "requested")) * 100)
  const consentRateDelta = consentRate - priorConsentRate

  const withdrawalRate = Math.round((sum(last30, "withdrawn") / sum(last30, "requested")) * 1000) / 10
  const priorWithdrawalRate = Math.round((sum(prior30, "withdrawn") / sum(prior30, "requested")) * 1000) / 10
  const withdrawalDelta = Math.round((withdrawalRate - priorWithdrawalRate) * 10) / 10

  const activeConsents = records.filter((r) => r.status === "active" || r.status === "expiring_soon").length
  const expiringSoon = records.filter((r) => r.status === "expiring_soon").length

  const rankedInstitutions = institutions
    .filter((i) => i.status !== "pending")
    .slice()
    .sort((a, b) => b.consentRate - a.consentRate)

  const overview = (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Platform consent rate"
          value={`${consentRate}%`}
          delta={{
            value: `${Math.abs(consentRateDelta)}pt`,
            direction: consentRateDelta >= 0 ? "up" : "down",
            tone: consentRateDelta >= 0 ? "positive" : "negative",
          }}
          caption="vs prior 30 days"
        />
        <StatCard label="Active consents" value={activeConsents.toLocaleString()} />
        <StatCard label="Expiring within 30 days" value={String(expiringSoon)} />
        <StatCard
          label="Withdrawal rate"
          value={`${withdrawalRate}%`}
          delta={{
            value: `${Math.abs(withdrawalDelta)}pt`,
            direction: withdrawalDelta >= 0 ? "up" : "down",
            tone: withdrawalDelta >= 0 ? "negative" : "positive",
          }}
          caption="vs prior 30 days"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="min-w-0 rounded-xl border border-border bg-card p-4 xl:col-span-2">
          <h2 className="mb-1 text-sm font-semibold text-foreground">Consent funnel, last 90 days</h2>
          <p className="mb-4 text-xs text-muted-foreground">
            Granted, withdrawn and expired consents across the platform, by day.
          </p>
          <ConsentTrendChart data={trend} />
        </div>
        <div className="min-w-0 rounded-xl border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Consent rate by institution</h2>
          <div className="flex flex-col gap-2.5">
            {rankedInstitutions.map((institution) => (
              <Link
                key={institution.id}
                href={`/admin/institutions/${institution.id}`}
                className="flex flex-col gap-1 rounded-lg px-1 py-1 hover:bg-muted/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm text-foreground">{institution.name}</span>
                  <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-foreground">
                    {Math.round(institution.consentRate * 100)}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      institution.consentRate < 0.75 ? "bg-warning" : "bg-kivu-500"
                    )}
                    style={{ width: `${institution.consentRate * 100}%` }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  const recordsTab = <ConsentRecordsExplorer records={records} />

  const complianceTab = <ConsentCompliancePanel records={records} />

  const withdrawalsTab = (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <div className="min-w-0 rounded-xl border border-border bg-card p-4">
        <h2 className="mb-1 text-sm font-semibold text-foreground">Why consents are withdrawn</h2>
        <p className="mb-4 text-xs text-muted-foreground">Last 30 days, platform-wide, ranked by volume.</p>
        <WithdrawalReasonsChart reasons={withdrawalInsights.reasons} />
      </div>
      <div className="min-w-0 rounded-xl border border-border bg-card p-4">
        <h2 className="mb-1 text-sm font-semibold text-foreground">Risk signals</h2>
        <p className="mb-4 text-xs text-muted-foreground">
          Institutions or scopes with withdrawals rising faster than their usual pace.
        </p>
        <WithdrawalHotspots hotspots={withdrawalInsights.hotspots} />
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Consent Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Platform-wide consent rates, the consent record inventory, and expiry and withdrawal risk
        </p>
      </div>

      <ConsentAnalyticsTabs
        overview={overview}
        records={recordsTab}
        compliance={complianceTab}
        withdrawals={withdrawalsTab}
      />
    </div>
  )
}
