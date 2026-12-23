import Link from "next/link"
import { IconArrowUpRight, IconArrowDownRight, IconAlertTriangle } from "@tabler/icons-react"
import { cn } from "cn"

import { ScopeTag } from "@/components/shared/consent-badges"
import type { WithdrawalHotspot, WithdrawalReason } from "@/types/consent-analytics"

export function WithdrawalReasonsChart({ reasons }: { reasons: WithdrawalReason[] }) {
  const maxCount = Math.max(...reasons.map((r) => r.count), 1)

  return (
    <div className="flex flex-col gap-3">
      {reasons.map((item) => (
        <div key={item.reason} className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="text-foreground">{item.reason}</span>
            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono tabular-nums text-foreground">{item.count}</span>
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-xs font-medium",
                  item.trendPct >= 0 ? "text-destructive" : "text-success"
                )}
              >
                {item.trendPct >= 0 ? (
                  <IconArrowUpRight className="size-3" />
                ) : (
                  <IconArrowDownRight className="size-3" />
                )}
                {Math.abs(item.trendPct)}%
              </span>
            </div>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full",
                item.category === "risk" ? "bg-destructive/70" : "bg-kivu-500"
              )}
              style={{ width: `${(item.count / maxCount) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export function WithdrawalHotspots({ hotspots }: { hotspots: WithdrawalHotspot[] }) {
  if (hotspots.length === 0) {
    return <p className="text-sm text-muted-foreground">No unusual withdrawal activity right now.</p>
  }

  return (
    <div className="flex flex-col divide-y divide-border">
      {hotspots.map((hotspot, index) => (
        <div key={index} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={hotspot.institutionLink}
              className="flex items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
            >
              <IconAlertTriangle className="size-3.5 text-destructive" />
              {hotspot.institutionName}
            </Link>
            <span className="font-mono text-xs font-medium tabular-nums text-destructive">
              +{hotspot.changeVsPriorPct}%
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ScopeTag scope={hotspot.scope} />
            <span className="text-xs text-muted-foreground">·</span>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {hotspot.withdrawalsLast30d} withdrawals / 30d
            </span>
          </div>
          <p className="text-xs text-muted-foreground">{hotspot.note}</p>
        </div>
      ))}
    </div>
  )
}
