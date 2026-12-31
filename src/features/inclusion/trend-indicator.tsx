import { IconMinus, IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"

import { cn } from "cn"

export function TrendIndicator({ trend }: { trend: "up" | "down" | "flat" }) {
  if (trend === "up") {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-success">
        <IconTrendingUp className="size-3.5" /> Up
      </span>
    )
  }
  if (trend === "down") {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-destructive">
        <IconTrendingDown className="size-3.5" /> Down
      </span>
    )
  }
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground")}>
      <IconMinus className="size-3.5" /> Flat
    </span>
  )
}
