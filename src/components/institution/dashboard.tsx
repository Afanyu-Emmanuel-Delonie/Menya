"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { IconArrowRight, IconFileText, IconInbox, IconShieldCheck, IconUpload, IconUsers } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { AttentionCard } from "@/components/shared/attention-card"
import { ActivityTimeline } from "@/components/shared/activity-timeline"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { LineChart } from "@/components/charts/line-chart"
import { DistributionChart } from "@/components/charts/distribution-chart"
import { ConsentChart } from "@/components/charts/consent-chart"
import { MiniAreaChart } from "@/components/charts/mini-area-chart"
import { getInstitutionById } from "@/lib/data/institutions"
import { getDataFeeds } from "@/lib/data/data-apis"
import { getInstitutionNavCounts } from "@/lib/data/institution-nav-counts"
import { DEMO_USERS, type InstitutionRole } from "@/lib/auth/mock-users"
import { institutionKindConfig } from "@/features/institution/config"
import { OfficerDashboard } from "@/features/institution/pages/officer-dashboard"
import type { InstitutionDetail } from "@/types/institution"
import type { DataFeedRun } from "@/types/data-apis"
import type { InstitutionKind } from "@/types/registration"
import { useAuth } from "@/lib/auth/use-auth"

const feedStatusTone = {
  success: "positive",
  delayed: "warning",
  failed: "negative",
} as const

const appStatusTone: Record<string, "warning" | "info" | "positive"> = {
  pending: "warning",
  review: "info",
  approved: "positive",
}

export function InstitutionDashboard({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user?.role === "inclusion_officer") router.replace(`/${type}/inclusion/overview`)
  }, [user?.role, type, router])

  if (user?.role === "inclusion_officer") return null
  if (user?.role === "loan_officer") return <OfficerDashboard type={type} />
  return <AdminInstitutionDashboard type={type} />
}

function AdminInstitutionDashboard({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const [detail, setDetail] = useState<InstitutionDetail | null | undefined>(undefined)
  const [feeds, setFeeds] = useState<DataFeedRun[]>([])

  useEffect(() => {
    if (!user?.institutionId) { setDetail(null); return }
    getInstitutionById(user.institutionId).then((d) => setDetail(d ?? null))
    getDataFeeds().then((all) => setFeeds(all.filter((f) => f.institutionId === user.institutionId)))
  }, [user?.institutionId])

  const people = institutionKindConfig[type].people
  const isAdmin = user?.role === "admin"
  const counts = getInstitutionNavCounts(user?.institutionId)
  const feedIssues = feeds.filter((f) => f.status !== "success").length
  const officerCount = DEMO_USERS.filter(
    (u) => u.institutionId === user?.institutionId && (u.role as InstitutionRole) === "loan_officer"
  ).length

  if (detail === undefined) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    )
  }

  if (!detail) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Dashboard" />
        <EmptyState
          icon={IconInbox}
          title="No institution data yet"
          description="We couldn't find this institution's data. Try signing in again."
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={`Welcome, ${user!.name.split(" ")[0]}`} subtitle={detail.name} />

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label={`${people} scored`}
          value={detail.membersScored.toLocaleString()}
          valueClassName="font-mono tabular-nums"
        />
        <StatCard
          label="Consent rate"
          value={`${Math.round(detail.consentRate * 100)}%`}
          caption="of scored profiles"
        />
        <StatCard
          label="Avg. inclusion score"
          value={detail.avgInclusionScore.toFixed(1)}
          caption="out of 100"
        />
        <StatCard
          label="Loan applications"
          value={detail.loansProposed.toLocaleString()}
          valueClassName="font-mono tabular-nums"
        />
      </div>

      {/* Action items */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AttentionCard
          icon={IconFileText}
          label="Loan applications awaiting a decision"
          count={counts.applicationsNew}
          href={`/${type}/applications`}
        />
        <AttentionCard
          icon={IconShieldCheck}
          label="Consent requests pending"
          count={counts.consentPending}
          href={`/${type}/consent`}
        />
        <AttentionCard
          icon={IconUpload}
          label="Data uploads with issues"
          count={feedIssues}
          href={`/${type}/uploads`}
        />
      </div>

      {/* Scoring chart + Recent applications */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4 xl:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-foreground">Members scored over time</h2>
          <LineChart data={detail.membersScoredHistory} />
        </div>

        {/* Recent applications */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Recent applications</h2>
            <Link
              href={`/${type}/applications`}
              className="flex items-center gap-1 text-xs text-primary hover:underline"
            >
              View all <IconArrowRight className="size-3" />
            </Link>
          </div>
          <ul className="flex flex-col divide-y divide-border">
            {(detail.applications ?? []).map((app) => (
              <li key={app.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium text-foreground">{app.name}</span>
                  <span className="text-xs text-muted-foreground">{app.amount}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {app.score}
                  </span>
                  <StatusBadge
                    label={app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    tone={appStatusTone[app.status]}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Secondary charts */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-4 text-sm font-semibold text-foreground">Consent trends</h2>
          {detail.consentHistory.length ? (
            <ConsentChart data={detail.consentHistory} />
          ) : (
            <EmptyState icon={IconInbox} title="No consent data" description="Appears once members start consenting." />
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-4 text-sm font-semibold text-foreground">Score distribution</h2>
          {detail.scoreDistribution.length ? (
            <DistributionChart data={detail.scoreDistribution} />
          ) : (
            <EmptyState icon={IconInbox} title="No scores yet" description="Distribution appears once scoring starts." />
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-1 text-sm font-semibold text-foreground">Loan applications</h2>
          <p className="mb-4 text-xs text-muted-foreground">Applications submitted over the last 6 months</p>
          <MiniAreaChart
            data={detail.membersScoredHistory.map((d) => ({
              label: d.label,
              value: Math.round(d.value * 0.08),
            }))}
            color="var(--chart-2)"
            className="h-[180px]"
          />
        </div>
      </div>

      {/* Data pipeline + Team + Activity — admin only */}
      {isAdmin ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          {/* Data pipeline */}
          <div className="rounded-xl border border-border bg-card p-4 xl:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Data pipeline</h2>
              <Link
                href={`/${type}/uploads`}
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                View all <IconArrowRight className="size-3" />
              </Link>
            </div>
            {feeds.length ? (
              <ul className="flex flex-col divide-y divide-border">
                {feeds.map((feed) => (
                  <li key={feed.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                    <span className="text-foreground capitalize">{feed.source.replace("_", " ")}</span>
                    <span className="text-xs text-muted-foreground">{feed.scheduledAt}</span>
                    <StatusBadge label={feed.status} tone={feedStatusTone[feed.status]} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={IconUpload} title="No uploads yet" description="Data feeds will show up here once connected." />
            )}
          </div>

          {/* Team + Activity stacked */}
          <div className="flex flex-col gap-4">
            <Link
              href={`/${type}/team`}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 hover:bg-muted/50 transition-colors"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <IconUsers className="size-4" />
              </span>
              <div className="flex flex-1 flex-col">
                <span className="font-mono text-lg font-semibold text-foreground tabular-nums">
                  {officerCount}
                </span>
                <span className="text-xs text-muted-foreground">Loan officers</span>
              </div>
              <IconArrowRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>

            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-semibold text-foreground">Recent activity</h2>
              {detail.activity.length ? (
                <ActivityTimeline events={detail.activity} />
              ) : (
                <EmptyState icon={IconInbox} title="No activity yet" description="Nothing has happened here yet." />
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Loan officer: just activity */
        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Recent activity</h2>
          {detail.activity.length ? (
            <ActivityTimeline events={detail.activity} />
          ) : (
            <EmptyState icon={IconInbox} title="No activity yet" description="Nothing has happened here yet." />
          )}
        </div>
      )}
    </div>
  )
}
