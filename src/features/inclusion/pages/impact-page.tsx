"use client"

import { IconChartBar } from "@tabler/icons-react"

import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { DataScopeChip, SampleDataNote } from "@/features/inclusion/data-scope-chip"
import { formatCount } from "@/features/inclusion/format"
import { useInclusionContext } from "@/features/inclusion/inclusion-context"
import { OrgAccessBanner, useInclusionLocked } from "@/features/inclusion/org-access-banner"
import { getImpactSnapshot } from "@/lib/data/inclusion"

export function ImpactPage() {
  const { organisation } = useInclusionContext()
  const locked = useInclusionLocked()
  const impact = organisation ? getImpactSnapshot(organisation.id) : undefined
  const maxIndex = impact ? Math.max(...impact.trend.map((t) => t.scoreIndex)) : 0

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title="Impact" subtitle="What these programmes are achieving, over time" />
        {!locked ? <DataScopeChip /> : null}
      </div>

      <OrgAccessBanner />

      {!locked ? (
        !impact ? (
          <EmptyState icon={IconChartBar} title="No impact report yet" description="A summary will appear here once a reporting period has closed." />
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard label="Members reached" value={formatCount(impact.membersReached)} caption={impact.period} footer={<SampleDataNote />} />
              <StatCard
                label="Inclusion score change"
                value={`+${impact.avgInclusionScoreChangePct}%`}
                valueClassName="text-success"
                footer={<SampleDataNote />}
              />
              <StatCard label="Savings growth" value={`+${impact.savingsGrowthPct}%`} valueClassName="text-success" footer={<SampleDataNote />} />
              <StatCard label="Programmes completed" value={String(impact.programmesCompleted)} footer={<SampleDataNote />} />
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-medium text-foreground">Top outcome</p>
              <p className="mt-1 text-sm text-muted-foreground">{impact.topOutcome}</p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <p className="mb-3 text-sm font-medium text-foreground">Inclusion score index, by month</p>
              <div className="flex items-end gap-2">
                {impact.trend.map((t) => (
                  <div key={t.month} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className="w-full rounded-t-sm bg-kivu-500"
                      style={{ height: `${Math.max(8, (t.scoreIndex / maxIndex) * 96)}px` }}
                    />
                    <span className="text-[11px] text-muted-foreground">{t.month}</span>
                  </div>
                ))}
              </div>
              <SampleDataNote />
            </div>
          </div>
        )
      ) : null}
    </div>
  )
}
