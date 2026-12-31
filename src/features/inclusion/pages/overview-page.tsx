"use client"

import Link from "next/link"
import { IconSchool, IconSpeakerphone, IconTargetArrow, IconUsersGroup } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { DataScopeChip, SampleDataNote } from "@/features/inclusion/data-scope-chip"
import { formatCount } from "@/features/inclusion/format"
import { useInclusionContext } from "@/features/inclusion/inclusion-context"
import {
  getImpactSnapshot,
  getLearningModules,
  getOutreachActivities,
  getProgrammes,
  getSegments,
  getSegmentsForPartner,
} from "@/lib/data/inclusion"
import { OrgAccessBanner, useInclusionLocked } from "@/features/inclusion/org-access-banner"

export function OverviewPage() {
  const { mode, basePath, organisation, partner } = useInclusionContext()
  const locked = useInclusionLocked()

  const segments = organisation
    ? mode === "partner"
      ? getSegmentsForPartner(organisation.id)
      : getSegments(organisation.id)
    : []
  const programmes = organisation ? getProgrammes(organisation.id) : []
  const learning = organisation ? getLearningModules(organisation.id) : []
  const outreach = organisation ? getOutreachActivities(organisation.id) : []
  const impact = organisation ? getImpactSnapshot(organisation.id) : undefined

  const totalReached = segments.reduce((sum, s) => sum + s.memberCount, 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="Overview"
          subtitle={mode === "partner" ? `${partner?.name ?? "Your organisation"}'s inclusion dashboard` : "Your institution's inclusion programmes at a glance"}
        />
        {!locked ? <DataScopeChip /> : null}
      </div>

      <OrgAccessBanner />

      {!locked ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Members reached" value={formatCount(totalReached)} caption="Across all segments" footer={<SampleDataNote />} />
            <StatCard label="Active programmes" value={String(programmes.filter((p) => p.status === "active").length)} caption={`${programmes.length} total`} footer={<SampleDataNote />} />
            <StatCard label="Learning modules" value={String(learning.length)} caption="Published" footer={<SampleDataNote />} />
            <StatCard label="Outreach activities" value={String(outreach.length)} caption="Logged" footer={<SampleDataNote />} />
          </div>

          {impact ? (
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-medium text-foreground">{impact.period} outcome</p>
              <p className="mt-1 text-sm text-muted-foreground">{impact.topOutcome}</p>
              <SampleDataNote />
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickLink href={`${basePath}/segments`} icon={IconUsersGroup} label="Segments" count={segments.length} />
            <QuickLink href={`${basePath}/programmes`} icon={IconTargetArrow} label="Programmes" count={programmes.length} />
            <QuickLink href={`${basePath}/learning`} icon={IconSchool} label="Learning" count={learning.length} />
            <QuickLink href={`${basePath}/outreach`} icon={IconSpeakerphone} label="Outreach" count={outreach.length} />
          </div>
        </>
      ) : null}
    </div>
  )
}

function QuickLink({
  href,
  icon: Icon,
  label,
  count,
}: {
  href: string
  icon: typeof IconUsersGroup
  label: string
  count: number
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/50"
    >
      <span className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Icon className="size-4 text-muted-foreground" />
        {label}
      </span>
      <span className="text-sm text-muted-foreground">{count}</span>
    </Link>
  )
}
