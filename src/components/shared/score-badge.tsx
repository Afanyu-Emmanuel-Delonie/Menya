import { cn } from "cn"
import { IconAlertTriangle } from "@tabler/icons-react"

import type { RiskLevel } from "@/types/customer"

function scoreTone(score: number) {
  if (score >= 70) return "bg-success/10 text-success"
  if (score >= 40) return "bg-warning/10 text-warning"
  return "bg-destructive/10 text-destructive"
}

export function ScoreBadge({ score }: { score: number }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 font-mono text-xs font-semibold tabular-nums",
        scoreTone(score)
      )}
    >
      {score}/100
    </span>
  )
}

const riskConfig: Record<RiskLevel, { label: string; className: string }> = {
  low: { label: "Low", className: "text-success" },
  medium: { label: "Medium", className: "text-warning" },
  high: { label: "High", className: "text-destructive" },
}

export function RiskTag({ level }: { level: RiskLevel }) {
  const config = riskConfig[level]
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm font-medium", config.className)}>
      {level === "high" ? <IconAlertTriangle className="size-3.5" /> : null}
      {config.label}
    </span>
  )
}

export function ConsentNeeded() {
  return <span className="text-xs text-muted-foreground">Consent needed</span>
}
