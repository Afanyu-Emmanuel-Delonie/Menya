"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Inbox, FileText, ShieldCheck, Upload, Users } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { AttentionCard } from "@/components/shared/attention-card"
import { ActivityTimeline } from "@/components/shared/activity-timeline"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { LineChart } from "@/components/charts/line-chart"
import { DistributionChart } from "@/components/charts/distribution-chart"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { GetStartedChecklist } from "@/components/institution/get-started-checklist"
import { getInstitutionById } from "@/lib/data/institutions"
import { getDataFeeds } from "@/lib/data/data-apis"
import { getInstitutionNavCounts } from "@/lib/data/institution-nav-counts"
import { DEMO_USERS, type InstitutionRole } from "@/lib/auth/mock-users"
import { institutionKindConfig } from "@/features/institution/config"
import type { InstitutionDetail } from "@/types/institution"
import type { DataFeedRun } from "@/types/data-apis"
import type { InstitutionKind } from "@/types/registration"
import { useAuth } from "@/lib/auth/use-auth"

const feedStatusTone = {
  success: "positive",
  delayed: "warning",
  failed: "negative",
} as const

export function InstitutionDashboard({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const [detail, setDetail] = useState<InstitutionDetail | null | undefined>(undefined)
  const [feeds, setFeeds] = useState<DataFeedRun[]>([])

  useEffect(() => {
    if (!user?.institutionId) {
      setDetail(null)
      return
    }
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
          icon={Inbox}
          title="No institution data yet"
          description="We couldn't find this institution's data. Try signing in again."
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={`Welcome, ${user!.name.split(" ")[0]}`} subtitle={detail.name} />

      {isAdmin ? <GetStartedChecklist type={type} institutionId={detail.id} /> : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AttentionCard
          icon={FileText}
          label="Loan applications awaiting a decision"
          count={counts.applicationsNew}
          href={`/${type}/applications`}
        />
        <AttentionCard
          icon={ShieldCheck}
          label="Consent requests pending"
          count={counts.consentPending}
          href={`/${type}/consent`}
        />
        <AttentionCard
          icon={Upload}
          label="Data uploads with issues"
          count={feedIssues}
          href={`/${type}/uploads`}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label={`${people} scored`} value={detail.membersScored.toLocaleString()} />
        <StatCard
          label="Consent rate"
          value={`${Math.round(detail.consentRate * 100)}%`}
          caption="of scored profiles"
        />
        <StatCard
          label="Avg. inclusion score"
          value={detail.avgInclusionScore.toFixed(1)}
          caption="out of 100 — see Customers for the reasons behind each score"
        />
        <StatCard label="Loan applications" value={detail.loansProposed.toLocaleString()} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4 xl:col-span-2">
          <Tabs defaultValue="trend">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Scoring</h2>
              <TabsList>
                <TabsTrigger value="trend">Over time</TabsTrigger>
                <TabsTrigger value="distribution">Distribution</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="trend">
              <LineChart data={detail.membersScoredHistory} />
            </TabsContent>
            <TabsContent value="distribution">
              <DistributionChart data={detail.scoreDistribution} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Recent activity</h2>
          {detail.activity.length ? (
            <ActivityTimeline events={detail.activity} />
          ) : (
            <EmptyState icon={Inbox} title="No activity yet" description="Nothing has happened here yet." />
          )}
        </div>
      </div>

      {isAdmin ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4 md:col-span-2">
            <h2 className="mb-3 text-sm font-semibold text-foreground">Data pipeline</h2>
            {feeds.length ? (
              <ul className="flex flex-col gap-2">
                {feeds.map((feed) => (
                  <li key={feed.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-foreground capitalize">{feed.source.replace("_", " ")}</span>
                    <span className="text-xs text-muted-foreground">{feed.scheduledAt}</span>
                    <StatusBadge label={feed.status} tone={feedStatusTone[feed.status]} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Upload} title="No uploads yet" description="Data feeds will show up here once connected." />
            )}
          </div>

          <Link href={`/${type}/team`} className="rounded-xl border border-border bg-card p-4 hover:bg-muted/50">
            <h2 className="mb-3 text-sm font-semibold text-foreground">Team</h2>
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Users className="size-4" />
              </span>
              <div className="flex flex-col">
                <span className="font-mono text-lg font-semibold text-foreground tabular-nums">
                  {officerCount}
                </span>
                <span className="text-xs text-muted-foreground">Loan officers</span>
              </div>
            </div>
          </Link>
        </div>
      ) : null}
    </div>
  )
}
