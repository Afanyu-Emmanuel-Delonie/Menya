"use client"

import { IconUsersGroup } from "@tabler/icons-react"

import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { DataScopeChip, SampleDataNote } from "@/features/inclusion/data-scope-chip"
import { formatCount, formatRwf } from "@/features/inclusion/format"
import { useInclusionContext } from "@/features/inclusion/inclusion-context"
import { OrgAccessBanner, useInclusionLocked } from "@/features/inclusion/org-access-banner"
import { TrendIndicator } from "@/features/inclusion/trend-indicator"
import { getSegments, getSegmentsForPartner } from "@/lib/data/inclusion"
import type { PseudonymisedMember, Segment } from "@/types/inclusion"

export function SegmentsPage() {
  const { mode, organisation } = useInclusionContext()
  const locked = useInclusionLocked()

  const segments = organisation ? (mode === "partner" ? getSegmentsForPartner(organisation.id) : getSegments(organisation.id)) : []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="Segments"
          subtitle={mode === "partner" ? "Groups of members with similar financial behaviour" : "Groups of members with similar financial behaviour, including pseudonymised member detail"}
        />
        {!locked ? <DataScopeChip /> : null}
      </div>

      <OrgAccessBanner />

      {!locked ? (
        segments.length === 0 ? (
          <EmptyState
            icon={IconUsersGroup}
            title={mode === "partner" ? "No segments to show yet" : "Upload member data to see segments"}
            description={
              mode === "partner"
                ? "Segments appear here once they reach the minimum group size this institution shares."
                : "Segments are built automatically once customer and transaction data has been uploaded."
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {segments.map((segment) => (
              <SegmentCard key={segment.id} segment={segment} showMembers={mode === "internal"} />
            ))}
          </div>
        )
      ) : null}
    </div>
  )
}

function SegmentCard({ segment, showMembers }: { segment: Omit<Segment, "sampleMembers">; showMembers: boolean }) {
  const full = segment as Segment
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{segment.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{segment.description}</p>
        </div>
        <TrendIndicator trend={segment.trend} />
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted/40 p-2 text-center">
        <div>
          <p className="font-mono text-sm font-semibold tabular-nums text-foreground">{formatCount(segment.memberCount)}</p>
          <p className="text-[11px] text-muted-foreground">Members</p>
        </div>
        <div>
          <p className="font-mono text-sm font-semibold tabular-nums text-foreground">{segment.avgInclusionScore}</p>
          <p className="text-[11px] text-muted-foreground">Avg score</p>
        </div>
        <div>
          <p className="font-mono text-sm font-semibold tabular-nums text-foreground">{formatRwf(segment.avgSavingsRwf)}</p>
          <p className="text-[11px] text-muted-foreground">Avg savings</p>
        </div>
      </div>

      {showMembers && full.sampleMembers?.length ? (
        <div className="flex flex-col gap-1.5">
          <p className="text-[11px] font-medium text-muted-foreground">Member snapshot (pseudonymised)</p>
          <div className="flex flex-col gap-1">
            {full.sampleMembers.map((m: PseudonymisedMember) => (
              <div key={m.pseudoId} className="flex items-center justify-between rounded-md border border-border/60 px-2 py-1 text-xs">
                <span className="font-mono text-foreground">{m.pseudoId}</span>
                <span className="flex items-center gap-2">
                  <span className="font-mono tabular-nums text-muted-foreground">{m.inclusionScore}</span>
                  <TrendIndicator trend={m.trend} />
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <SampleDataNote />
    </div>
  )
}
