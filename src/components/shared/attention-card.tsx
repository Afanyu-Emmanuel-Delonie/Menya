import Link from "next/link"
import type { TablerIcon } from "@tabler/icons-react"
import { IconArrowRight, IconCircleCheck } from "@tabler/icons-react"
import { cn } from "cn"

export function AttentionCard({
  icon: Icon,
  label,
  count,
  href,
  okLabel = "All caught up",
}: {
  icon: TablerIcon
  label: string
  /** Pending count. 0 (or undefined) shows the calm "all caught up" state. */
  count?: number
  href: string
  okLabel?: string
}) {
  const hasCount = !!count && count > 0

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-xl border p-4 transition-colors",
        hasCount ? "border-border bg-card hover:bg-muted/50" : "border-border bg-card"
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          hasCount ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
        )}
      >
        {hasCount ? <Icon className="size-4" /> : <IconCircleCheck className="size-4" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-mono text-lg font-semibold text-foreground tabular-nums">
          {hasCount ? count : okLabel}
        </span>
        <span className="truncate text-xs text-muted-foreground">{label}</span>
      </div>
      {hasCount ? <IconArrowRight className="size-4 shrink-0 text-muted-foreground" /> : null}
    </Link>
  )
}
