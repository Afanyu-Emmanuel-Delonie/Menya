"use client"

import { useMemo } from "react"
import Link from "next/link"
import {
  IconAlertTriangle,
  IconArrowRight,
  IconCalendarEvent,
  IconCalendarTime,
  IconChevronRight,
  IconCircleCheck,
  IconClipboardList,
  IconFileDescription,
  IconInbox,
  IconMapPin,
  IconPhoneCall,
  IconShieldCheck,
  IconTrendingUp,
  IconWallet,
} from "@tabler/icons-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { cn } from "cn"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Legend } from "recharts"
import { SectionLabel, TaskRow } from "@/features/institution/task-row"
import { useOfficerTasks } from "@/features/institution/use-officer-tasks"
import { getFollowUps, getOfficerPerformance, getOfficerAnalytics } from "@/lib/data/officer-performance"
import { useAuth } from "@/lib/auth/use-auth"
import type { FollowUp, FollowUpType } from "@/types/officer"
import type { InstitutionKind } from "@/types/registration"

// ─── helpers ────────────────────────────────────────────────────────────────

const followUpIcon: Record<FollowUpType, typeof IconPhoneCall> = {
  visit: IconMapPin,
  call: IconPhoneCall,
  document: IconFileDescription,
}

function greeting(now: Date) {
  const h = now.getHours()
  if (h < 12) return "Good morning"
  if (h < 17) return "Good afternoon"
  return "Good evening"
}

// ─── small shared pieces ─────────────────────────────────────────────────────

function CardHeader({
  title,
  icon: Icon,
  count,
  action,
}: {
  title: string
  icon?: typeof IconTrendingUp
  count?: number
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between border-b border-border px-4 py-3">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="size-4 text-muted-foreground" />}
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {count !== undefined && count > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-primary font-mono text-[10px] font-semibold text-primary-foreground tabular-nums">
            {count}
          </span>
        )}
      </div>
      {action}
    </div>
  )
}

function PerformanceBar({ pct, label }: { pct: number; label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono font-semibold tabular-nums text-foreground">{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-kivu-600 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function FollowUpCard({ item, type }: { item: FollowUp; type: InstitutionKind }) {
  const Icon = followUpIcon[item.type]
  const typeLabel: Record<FollowUpType, string> = {
    visit: "Field visit",
    call: "Call",
    document: "Document",
  }
  return (
    <Link
      href={`/${type}/customers/${item.customerId}`}
      className="flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-muted/40"
    >
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
        <Icon className="size-3.5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-medium text-foreground">{item.customerName}</span>
        <span className="text-xs text-muted-foreground">{item.reason}</span>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="font-mono text-xs tabular-nums text-muted-foreground">{item.dueDate}</span>
        <StatusBadge
          label={typeLabel[item.type]}
          tone={item.type === "document" ? "warning" : "neutral"}
        />
      </div>
    </Link>
  )
}

// ─── analytics charts ────────────────────────────────────────────────────────

const decisionChartConfig = {
  approved: { label: "Approved", color: "var(--success)" },
  declined: { label: "Declined", color: "var(--destructive)" },
} satisfies ChartConfig

function DecisionsTrendChart({
  data,
}: {
  data: { month: string; approved: number; declined: number }[]
}) {
  return (
    <ChartContainer config={decisionChartConfig} className="h-[180px] w-full">
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barCategoryGap="35%">
        <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.6} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickMargin={8}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          width={28}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Legend content={<ChartLegendContent />} verticalAlign="top" />
        <Bar dataKey="approved" fill="var(--success)" radius={[3, 3, 0, 0]} maxBarSize={20} isAnimationActive={false} fillOpacity={0.85} />
        <Bar dataKey="declined" fill="var(--destructive)" radius={[3, 3, 0, 0]} maxBarSize={20} isAnimationActive={false} fillOpacity={0.7} />
      </BarChart>
    </ChartContainer>
  )
}

function PipelineBar({
  label,
  count,
  total,
  tone,
}: {
  label: string
  count: number
  total: number
  tone: "warning" | "info" | "positive" | "negative" | "neutral"
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  const barColor: Record<string, string> = {
    warning: "bg-warning",
    info: "bg-info",
    positive: "bg-success",
    negative: "bg-destructive",
    neutral: "bg-muted-foreground",
  }
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-xs text-muted-foreground">{label}</span>
      <div className="flex h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", barColor[tone])}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-6 shrink-0 text-right font-mono text-xs font-semibold tabular-nums text-foreground">
        {count}
      </span>
    </div>
  )
}

function ConsentDot({ tone, label, count }: { tone: string; label: string; count: number }) {
  const dotColor: Record<string, string> = {
    success: "bg-success",
    warning: "bg-warning",
    destructive: "bg-destructive",
    muted: "bg-muted-foreground",
  }
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <div className="flex items-center gap-1.5">
        <span className={cn("size-2 shrink-0 rounded-full", dotColor[tone])} />
        <span className="text-muted-foreground">{label}</span>
      </div>
      <span className="font-mono font-semibold tabular-nums text-foreground">{count}</span>
    </div>
  )
}

// ─── main component ──────────────────────────────────────────────────────────

const TASK_PREVIEW_LIMIT = 5

export function OfficerDashboard({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const { loading, tasks, myCustomers, myApplications } = useOfficerTasks(type)

  const followUps = useMemo(
    () => getFollowUps(user?.name ?? "", myCustomers, new Date()),
    [user?.name, myCustomers]
  )

  const performance = useMemo(
    () => getOfficerPerformance(user?.name ?? "", myApplications),
    [user?.name, myApplications]
  )

  const analytics = useMemo(
    () => getOfficerAnalytics(user?.name ?? "", myApplications, myCustomers),
    [user?.name, myApplications, myCustomers]
  )

  const assignedOpen = myApplications.filter(
    (a) => a.status === "submitted" || a.status === "in_review"
  ).length

  const urgentCount = tasks.filter((t) => t.priority === "urgent").length
  const preview = tasks.slice(0, TASK_PREVIEW_LIMIT)
  const previewUrgent = preview.filter((t) => t.priority === "urgent")
  const previewNormal = preview.filter((t) => t.priority === "normal")
  const hiddenCount = tasks.length - preview.length

  const pipelineTotal = Object.values(analytics.pipeline).reduce((s, n) => s + n, 0)

  // ── loading skeleton ──
  if (!user || loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="h-64 animate-pulse rounded-xl bg-muted xl:col-span-2" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          title={`${greeting(new Date())}, ${user.name.split(" ")[0]}`}
          subtitle={
            tasks.length
              ? `${tasks.length} file${tasks.length === 1 ? "" : "s"} need you today${urgentCount ? ` · ${urgentCount} urgent` : ""}`
              : "You're all caught up today"
          }
        />
        <div className="flex shrink-0 items-center gap-2 pt-1">
          <span className="font-mono text-xs text-muted-foreground">Approval limit</span>
          <span className="rounded-lg border border-border bg-card px-2.5 py-1 font-mono text-sm font-semibold tabular-nums text-foreground">
            {performance.approvalLimitRwf.toLocaleString()} RWF
          </span>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Assigned applications" value={assignedOpen.toLocaleString()} />
        <StatCard label="Decided this week" value={performance.decidedThisWeek.toLocaleString()} />
        <StatCard label="Avg. decision time" value={`${performance.avgDecisionDays}d`} />
        <StatCard label="My approval rate" value={`${performance.approvalRatePct}%`} />
      </div>

      {/* ── Work queue + Performance ── */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">

        {/* Work queue */}
        <div className="flex min-h-0 flex-col rounded-xl border border-border bg-card xl:col-span-2">
          <CardHeader
            title="My work queue"
            count={tasks.length}
            action={
              urgentCount > 0 ? (
                <span className="flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                  <IconAlertTriangle className="size-3" />
                  {urgentCount} urgent
                </span>
              ) : undefined
            }
          />
          {tasks.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={IconCircleCheck}
                title="Nothing waiting on you"
                description="New tasks will show up here as they come in."
              />
            </div>
          ) : (
            <div className="flex flex-col gap-4 p-3">
              {previewUrgent.length > 0 && (
                <div className="flex flex-col gap-0.5">
                  <div className="px-3 pb-1"><SectionLabel>Urgent</SectionLabel></div>
                  <ul className="flex flex-col">
                    {previewUrgent.map((task) => <TaskRow key={task.id} task={task} />)}
                  </ul>
                </div>
              )}
              {previewNormal.length > 0 && (
                <div className="flex flex-col gap-0.5">
                  <div className="px-3 pb-1"><SectionLabel>Normal</SectionLabel></div>
                  <ul className="flex flex-col">
                    {previewNormal.map((task) => <TaskRow key={task.id} task={task} />)}
                  </ul>
                </div>
              )}
              {hiddenCount > 0 && (
                <Link
                  href={`/${type}/dashboard/queue`}
                  className="mx-3 rounded-lg border border-dashed border-border py-2 text-center text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  See {hiddenCount} more task{hiddenCount === 1 ? "" : "s"}
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Performance card */}
        <div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <IconTrendingUp className="size-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">My performance</h2>
          </div>
          <div className="flex flex-col gap-4">
            <PerformanceBar pct={performance.followedMenyaPct} label="Followed Menya's advice" />
            <PerformanceBar pct={performance.approvalRatePct} label="Approval rate" />
          </div>
          {performance.overriddenCount > 0 && (
            <div className="flex flex-col gap-2 rounded-lg bg-muted/60 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Overrode Menya</span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {performance.overriddenCount}×
                </span>
              </div>
              <ul className="flex flex-col gap-1">
                {performance.topOverrideReasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground" />
                    {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Decided this period</span>
              <span className="font-mono font-semibold tabular-nums text-foreground">{performance.decidedThisWeek}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Avg. decision time</span>
              <span className="font-mono font-semibold tabular-nums text-foreground">{performance.avgDecisionDays}d</span>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Menya advises — you decide. Overrides are normal when you have context the data can't see.
          </p>
        </div>
      </div>

      {/* ── Analytics row ── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

        {/* Decisions trend */}
        <div className="flex flex-col rounded-xl border border-border bg-card md:col-span-2">
          <CardHeader
            title="Decisions — last 6 months"
            icon={IconTrendingUp}
            action={
              <Link href={`/${type}/applications`} className="flex items-center gap-1 text-xs text-primary hover:underline">
                All applications <IconArrowRight className="size-3" />
              </Link>
            }
          />
          <div className="p-4">
            <DecisionsTrendChart data={analytics.decisionsTrend} />
          </div>
        </div>

        {/* Pipeline breakdown */}
        <div className="flex flex-col rounded-xl border border-border bg-card">
          <CardHeader title="Application pipeline" icon={IconClipboardList} />
          <div className="flex flex-col gap-3 p-4">
            <PipelineBar label="New" count={analytics.pipeline.submitted} total={pipelineTotal} tone="warning" />
            <PipelineBar label="In review" count={analytics.pipeline.in_review} total={pipelineTotal} tone="info" />
            <PipelineBar label="Approved" count={analytics.pipeline.approved} total={pipelineTotal} tone="positive" />
            <PipelineBar label="Declined" count={analytics.pipeline.declined} total={pipelineTotal} tone="negative" />
            <div className="mt-1 border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="font-mono font-semibold tabular-nums text-foreground">{pipelineTotal}</span> total assigned
            </div>
          </div>
        </div>

        {/* Portfolio risk */}
        <div className="flex flex-col rounded-xl border border-border bg-card">
          <CardHeader title="Portfolio risk" icon={IconWallet} />
          <div className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Active loans</span>
              <span className="font-mono font-semibold tabular-nums text-foreground">{analytics.portfolioRisk.activeLoans}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">On-time rate</span>
              <span className={cn(
                "font-mono font-semibold tabular-nums",
                analytics.portfolioRisk.onTimeRate >= 80 ? "text-success" : analytics.portfolioRisk.onTimeRate >= 60 ? "text-warning" : "text-destructive"
              )}>
                {analytics.portfolioRisk.onTimeRate}%
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Watch</span>
              <span className="font-mono font-semibold tabular-nums text-warning">{analytics.portfolioRisk.watchCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Late</span>
              <span className="font-mono font-semibold tabular-nums text-destructive">{analytics.portfolioRisk.lateCount}</span>
            </div>
            <div className="mt-1 border-t border-border pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Outstanding</span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {(analytics.portfolioRisk.totalOutstanding / 1_000_000).toFixed(1)}M RWF
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Consent health ── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col rounded-xl border border-border bg-card">
          <CardHeader title="Consent health" icon={IconShieldCheck} />
          <div className="flex flex-col gap-2.5 p-4">
            <ConsentDot tone="success" label="Active" count={analytics.consentHealth.active} />
            <ConsentDot tone="warning" label="Expiring soon" count={analytics.consentHealth.expiringSoon} />
            <ConsentDot tone="muted" label="Pending" count={analytics.consentHealth.pending} />
            <ConsentDot tone="destructive" label="Expired" count={analytics.consentHealth.expired} />
            <ConsentDot tone="muted" label="Withdrawn" count={analytics.consentHealth.withdrawn} />
            <div className="mt-1 border-t border-border pt-3">
              <Link
                href={`/${type}/customers`}
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                View all customers <IconArrowRight className="size-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Follow-ups spans remaining 3 cols */}
        <div className="@container/followups flex flex-col rounded-xl border border-border bg-card md:col-span-1 xl:col-span-3">
          <CardHeader
            title="Follow-ups — next 7 days"
            icon={IconCalendarEvent}
            count={followUps.length}
            action={
              followUps.length > 0 ? (
                <Link href={`/${type}/customers`} className="flex items-center gap-1 text-xs text-primary hover:underline">
                  All customers <IconChevronRight className="size-3" />
                </Link>
              ) : undefined
            }
          />
          <div className="p-4">
            {followUps.length === 0 ? (
              <EmptyState
                icon={IconCalendarTime}
                title="No follow-ups scheduled"
                description="Set a follow-up from any customer's profile."
              />
            ) : (
              <div className="grid grid-cols-1 gap-2 @sm/followups:grid-cols-2 @3xl/followups:grid-cols-3">
                {followUps.map((item) => (
                  <FollowUpCard key={item.id} item={item} type={type} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  )
}
