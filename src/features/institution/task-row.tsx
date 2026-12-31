import Link from "next/link"
import { IconChevronRight } from "@tabler/icons-react"
import { cn } from "cn"

import { SlaTimer } from "@/components/shared/sla-timer"
import { Button } from "@/components/ui/button"
import type { Task } from "@/features/institution/use-officer-tasks"

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
      {children}
    </span>
  )
}

export function TaskRow({ task }: { task: Task }) {
  const isUrgent = task.priority === "urgent"
  return (
    <li className={cn(
      "group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/50",
      isUrgent && "bg-destructive/[0.03]"
    )}>
      <span className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg",
        isUrgent ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground"
      )}>
        <task.icon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">{task.title}</span>
          <span className={cn(
            "shrink-0 rounded-full px-1.5 py-px text-[10px] font-medium",
            isUrgent ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground"
          )}>
            {task.tag}
          </span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {task.customerName} · {task.maskedId}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <SlaTimer hours={task.slaHours} />
        <Button
          variant="outline"
          size="sm"
          render={<Link href={task.actionHref} />}
          nativeButton={false}
          className="opacity-0 transition-opacity group-hover:opacity-100"
        >
          {task.actionLabel}
          <IconChevronRight className="ml-1 size-3" />
        </Button>
      </div>
    </li>
  )
}
