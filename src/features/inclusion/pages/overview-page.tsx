"use client"

import { useState } from "react"
import Link from "next/link"
import {
  IconAlertTriangle,
  IconArrowRight,
  IconBan,
  IconCalendar,
  IconCalendarOff,
  IconCircleCheck,
  IconClock,
  IconCloudUpload,
  IconLock,
  IconSparkles,
  IconThumbDown,
  IconThumbUp,
  IconTrendingUp,
  IconUsersGroup,
  IconX,
  type TablerIcon,
} from "@tabler/icons-react"
import { toast } from "sonner"

import { GapBarChart, type GapBarDatum } from "@/components/charts/gap-bar-chart"
import { MiniAreaChart } from "@/components/charts/mini-area-chart"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { daysUntil } from "@/features/inclusion/agreement-status"
import { formatCount } from "@/features/inclusion/format"
import { useInclusionContext, type InclusionMode } from "@/features/inclusion/inclusion-context"
import { TrendIndicator } from "@/features/inclusion/trend-indicator"
import {
  getAiInsights,
  getInclusionGaps,
  getInsightFeedback,
  getOverviewAsOf,
  getOverviewKpis,
  getProgrammeSavingsEffect,
  getProgrammes,
  getSegments,
  getSegmentsForPartner,
  recordInsightFeedback,
} from "@/lib/data/inclusion"
import { cn } from "cn"
import type {
  AgreementStatus,
  DataSharingAgreement,
} from "@/types/data-sharing"
import type {
  AiInsight,
  InclusionGapDimension,
  InclusionGapRow,
  InsightFeedbackVote,
  OverviewKpi,
  Programme,
  Segment,
} from "@/types/inclusion"

export function OverviewPage() {
  const { mode, organisation, loading } = useInclusionContext()

  if (mode === "partner" && loading) {
    return <OverviewLoadingSkeleton />
  }

  if (mode === "partner") {
    return <PartnerGate />
  }

  if (!organisation) {
    return <OverviewLoadingSkeleton />
  }

  const segments = getSegments(organisation.id)
  if (segments.length === 0) {
    return <NoDataState orgKind={organisation.kind} />
  }

  return <OverviewContent mode="internal" />
}

function PartnerGate() {
  const { organisation, activeAgreement, linkedOrgs, basePath } = useInclusionContext()

  if (linkedOrgs.length === 0 || !organisation || !activeAgreement) {
    return (
      <LockedState
        icon={IconLock}
        title="No institutions linked yet"
        description="Request access to a bank or SACCO to see their aggregate inclusion overview."
        actionHref={`${basePath}/partners`}
        actionLabel="Request access"
      />
    )
  }

  if (activeAgreement.status !== "active") {
    const config = lockedStatusConfig(activeAgreement.status, organisation.name)
    return (
      <LockedState
        icon={config.icon}
        title={config.title}
        description={config.description}
        actionHref={`${basePath}/partners`}
        actionLabel={config.actionLabel}
      />
    )
  }

  const segments = getSegmentsForPartner(organisation.id)
  if (segments.length === 0) {
    return (
      <LockedState
        icon={IconUsersGroup}
        title="Not enough data to show yet"
        description={`${organisation.name} hasn't shared any groups large enough to display.`}
        actionHref={`${basePath}/partners`}
        actionLabel="View agreement"
      />
    )
  }

  return <OverviewContent mode="partner" />
}

function lockedStatusConfig(
  status: AgreementStatus,
  orgName: string
): { icon: TablerIcon; title: string; description: string; actionLabel: string } {
  switch (status) {
    case "pending":
      return {
        icon: IconClock,
        title: "Request pending approval",
        description: `${orgName} hasn't reviewed your request yet. You'll see their data here as soon as it's approved.`,
        actionLabel: "View request",
      }
    case "declined":
      return {
        icon: IconX,
        title: "Request not approved",
        description: `${orgName} didn't approve your last request.`,
        actionLabel: "Request again",
      }
    case "revoked":
      return {
        icon: IconBan,
        title: "Access revoked",
        description: `${orgName} has revoked your access to this data.`,
        actionLabel: "Request again",
      }
    case "expired":
      return {
        icon: IconCalendarOff,
        title: "Access expired",
        description: `Your access to ${orgName}'s data has expired.`,
        actionLabel: "Request again",
      }
    default:
      return {
        icon: IconLock,
        title: "No data to show",
        description: `Choose an institution to see its inclusion overview.`,
        actionLabel: "Go to Data partners",
      }
  }
}

function LockedState({
  icon,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  icon: TablerIcon
  title: string
  description: string
  actionHref: string
  actionLabel: string
}) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Inclusion overview" subtitle="See who you're reaching once an institution shares data with you." />
      <div className="flex min-h-[360px] flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <EmptyState icon={icon} title={title} description={description} />
        <Button render={<Link href={actionHref} />}>{actionLabel}</Button>
      </div>
    </div>
  )
}

function NoDataState({ orgKind }: { orgKind: "bank" | "sacco" }) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Inclusion overview" subtitle="Your institution · pseudonymised" />
      <div className="flex min-h-[360px] flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <EmptyState
          icon={IconCloudUpload}
          title="No data yet"
          description="Upload member data to see your inclusion overview."
        />
        <Button render={<Link href={`/${orgKind}/uploads`} />}>Go to Data Connections</Button>
      </div>
    </div>
  )
}

function OverviewLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-52" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-48 rounded-xl" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

// ─── Content, shared by both modes ──────────────────────────────────────────

function OverviewContent({ mode }: { mode: InclusionMode }) {
  const { organisation, partner, basePath, activeAgreement } = useInclusionContext()
  if (!organisation) return null

  const kpis = getOverviewKpis(organisation.id)
  const gaps = getInclusionGaps(organisation.id)
  const segments = (mode === "partner" ? getSegmentsForPartner(organisation.id) : getSegments(organisation.id)) as Segment[]
  const programmes = getProgrammes(organisation.id).filter((p) => p.status === "active")
  const insights = getAiInsights(organisation.id)
  const totalMembers = segments.reduce((sum, s) => sum + s.memberCount, 0)
  const topSegments = [...segments].sort((a, b) => b.memberCount - a.memberCount).slice(0, 4)

  const subtitle =
    mode === "partner"
      ? `Aggregate data shared by ${organisation.name} · updated ${getOverviewAsOf(organisation.id) ?? "recently"}`
      : "Your institution · pseudonymised"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title="Inclusion overview" subtitle={subtitle} />
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <IconCalendar className="size-3" />
            Last 90 days
          </Badge>
          <Badge variant="secondary">Sample data</Badge>
        </div>
      </div>

      {mode === "partner" && activeAgreement ? <RenewalNotice agreement={activeAgreement} basePath={basePath} /> : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} />
        ))}
      </div>

      <LeftBehindCard gaps={gaps} />

      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-semibold text-foreground">Segments</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topSegments.map((segment) => (
            <SegmentPreviewCard
              key={segment.id}
              segment={segment}
              share={totalMembers > 0 ? Math.round((segment.memberCount / totalMembers) * 100) : 0}
              mode={mode}
              basePath={basePath}
            />
          ))}
        </div>
      </div>

      <ProgrammesSnapshot programmes={programmes} />

      {insights.length > 0 ? <AiInsightsSection insights={insights} basePath={basePath} partnerName={partner?.name} /> : null}
    </div>
  )
}

function RenewalNotice({ agreement, basePath }: { agreement: DataSharingAgreement; basePath: string }) {
  if (!agreement.expires) return null
  const days = daysUntil(agreement.expires)
  if (days < 0 || days > 30) return null

  return (
    <div className="flex items-center gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
      <IconAlertTriangle className="size-4 shrink-0" />
      Access to {agreement.orgName}&apos;s data expires in {days} day{days === 1 ? "" : "s"}.
      <Link href={`${basePath}/partners`} className="ml-auto text-xs font-medium underline-offset-2 hover:underline">
        Renew
      </Link>
    </div>
  )
}

// ─── KPI row ─────────────────────────────────────────────────────────────────

function KpiCard({ kpi }: { kpi: OverviewKpi }) {
  const changePct = kpi.previousValue === 0 ? 0 : ((kpi.value - kpi.previousValue) / kpi.previousValue) * 100
  const direction = changePct >= 0 ? "up" : "down"
  const tone = changePct >= 0 ? "positive" : "negative"

  return (
    <StatCard
      label={kpi.label}
      value={formatCount(kpi.value)}
      caption={kpi.caption}
      delta={{ value: `${Math.abs(changePct).toFixed(1)}%`, direction, tone }}
      footer={<MiniAreaChart data={kpi.trend} className="h-10" />}
    />
  )
}

// ─── Who is being left behind ───────────────────────────────────────────────

const MIN_GROUP_SIZE_TO_SHOW = 10

const DIMENSION_LABEL: Record<InclusionGapDimension, string> = {
  gender: "Gender",
  age_band: "Age band",
  district: "District",
}

type GapFlag = {
  metricLabel: string
  gap: number
  lowGroup: string
  lowPct: number
  highGroup: string
  highPct: number
  verb: string
}

function computeFlags(rows: InclusionGapRow[]): GapFlag[] {
  if (rows.length < 2) return []
  const flags: GapFlag[] = []
  const metrics: { key: "savingsUptakePct" | "creditUptakePct"; label: string; verb: string }[] = [
    { key: "savingsUptakePct", label: "Savings uptake", verb: "save" },
    { key: "creditUptakePct", label: "Credit uptake", verb: "take up credit" },
  ]
  for (const metric of metrics) {
    const sorted = [...rows].sort((a, b) => a[metric.key] - b[metric.key])
    const low = sorted[0]
    const high = sorted[sorted.length - 1]
    const gap = high[metric.key] - low[metric.key]
    if (gap > 10) {
      flags.push({
        metricLabel: metric.label,
        gap,
        lowGroup: low.group,
        lowPct: low[metric.key],
        highGroup: high.group,
        highPct: high[metric.key],
        verb: metric.verb,
      })
    }
  }
  return flags
}

function LeftBehindCard({ gaps }: { gaps: InclusionGapRow[] }) {
  const dimensions: InclusionGapDimension[] = ["gender", "age_band", "district"]

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-lg font-semibold text-foreground">Who is being left behind</h2>
        <p className="text-xs text-muted-foreground">
          Savings and credit uptake compared across groups. Groups under {MIN_GROUP_SIZE_TO_SHOW} members are hidden.
        </p>
      </div>

      {dimensions.map((dimension) => {
        const rows = gaps.filter((g) => g.dimension === dimension)
        const shown = rows.filter((r) => r.memberCount >= MIN_GROUP_SIZE_TO_SHOW)
        const suppressed = rows.filter((r) => r.memberCount < MIN_GROUP_SIZE_TO_SHOW)
        const flags = computeFlags(shown)
        const data: GapBarDatum[] = shown.map((r) => ({ group: r.group, savings: r.savingsUptakePct, credit: r.creditUptakePct }))

        if (shown.length === 0) return null

        return (
          <div key={dimension} className="flex flex-col gap-3 border-t border-border pt-5 first:border-t-0 first:pt-0">
            <p className="text-sm font-medium text-foreground">Savings &amp; credit uptake by {DIMENSION_LABEL[dimension].toLowerCase()}</p>
            <GapBarChart data={data} />
            <div className="flex flex-col gap-1.5">
              {flags.length > 0 ? (
                flags.map((flag) => (
                  <p
                    key={flag.metricLabel}
                    className="flex items-start gap-1.5 rounded-lg border border-warning/30 bg-warning/10 px-2.5 py-1.5 text-xs text-warning"
                  >
                    <IconAlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                    {flag.metricLabel}: {flag.lowGroup} {flag.verb} at {flag.lowPct}% — {flag.gap} points behind {flag.highGroup} ({flag.highPct}%).
                  </p>
                ))
              ) : (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <IconCircleCheck className="size-3.5 shrink-0 text-success" />
                  No notable gaps between groups this period.
                </p>
              )}
              {suppressed.length > 0 ? (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <IconLock className="size-3.5 shrink-0" />
                  Too few to show: {suppressed.map((s) => s.group).join(", ")}
                </p>
              ) : null}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Segments preview ───────────────────────────────────────────────────────

function SegmentPreviewCard({
  segment,
  share,
  mode,
  basePath,
}: {
  segment: Segment
  share: number
  mode: InclusionMode
  basePath: string
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">{segment.name}</p>
        <TrendIndicator trend={segment.trend} />
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-xl font-semibold tabular-nums text-foreground">{formatCount(segment.memberCount)}</span>
        <span className="text-xs text-muted-foreground">members · {share}% of total</span>
      </div>
      <Link
        href={`${basePath}/segments`}
        className="inline-flex w-fit items-center gap-1 text-xs font-medium text-primary underline-offset-2 hover:underline"
      >
        {mode === "internal" ? "View pseudonymised list" : "View segment"}
        <IconArrowRight className="size-3" />
      </Link>
    </div>
  )
}

// ─── Programmes snapshot ────────────────────────────────────────────────────

function ProgrammesSnapshot({ programmes }: { programmes: Programme[] }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-lg font-semibold text-foreground">Programmes snapshot</h2>
        <p className="text-xs text-muted-foreground">Active programmes and their effect on savings behaviour.</p>
      </div>
      {programmes.length === 0 ? (
        <EmptyState icon={IconUsersGroup} title="No active programmes" description="Programmes you launch will appear here." />
      ) : (
        <div className="flex flex-col gap-3">
          {programmes.map((programme) => {
            const effect = getProgrammeSavingsEffect(programme.id)
            return (
              <div key={programme.id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{programme.name}</p>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">{formatCount(programme.enrolled)} enrolled</span>
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={programme.completionRatePct} className="flex-1" />
                  <span className="w-10 shrink-0 text-right font-mono text-xs tabular-nums text-muted-foreground">
                    {programme.completionRatePct}%
                  </span>
                </div>
                {effect ? (
                  <p className="flex items-center gap-1.5 text-xs text-success">
                    <IconTrendingUp className="size-3.5 shrink-0" />
                    {effect}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── AI insights ─────────────────────────────────────────────────────────────

function AiInsightsSection({
  insights,
  basePath,
  partnerName,
}: {
  insights: AiInsight[]
  basePath: string
  partnerName?: string
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-lg font-semibold text-foreground">Menya insights</h2>
        <p className="text-xs text-muted-foreground">
          {partnerName ? `Suggestions for ${partnerName}, drawn from the data above.` : "Suggestions drawn from the data above."}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {insights.map((insight) => (
          <AiInsightCard key={insight.id} insight={insight} basePath={basePath} />
        ))}
      </div>
    </div>
  )
}

function AiInsightCard({ insight, basePath }: { insight: AiInsight; basePath: string }) {
  const [vote, setVote] = useState<InsightFeedbackVote | null>(() => getInsightFeedback(insight.id))

  function handleVote(next: InsightFeedbackVote) {
    recordInsightFeedback(insight.id, next)
    setVote(next)
    toast.success("Thanks for the feedback.")
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
      <span className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-primary">
        <IconSparkles className="size-3.5" />
        AI
      </span>
      <p className="text-sm font-medium text-foreground">{insight.text}</p>
      <p className="text-xs text-muted-foreground">Why: {insight.reasoning}</p>
      <p className="text-[11px] text-muted-foreground">{insight.dataSource}</p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <Button size="sm" variant="outline" render={<Link href={`${basePath}/${insight.actionTarget}`} />}>
          {insight.actionLabel}
        </Button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="This insight was helpful"
            aria-pressed={vote === "up"}
            onClick={() => handleVote("up")}
            className={cn(
              "rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted",
              vote === "up" && "bg-success/10 text-success"
            )}
          >
            <IconThumbUp className="size-4" />
          </button>
          <button
            type="button"
            aria-label="This insight was not helpful"
            aria-pressed={vote === "down"}
            onClick={() => handleVote("down")}
            className={cn(
              "rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted",
              vote === "down" && "bg-destructive/10 text-destructive"
            )}
          >
            <IconThumbDown className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
