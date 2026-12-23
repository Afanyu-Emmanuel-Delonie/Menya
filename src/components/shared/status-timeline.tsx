import { IconCheck } from "@tabler/icons-react"
import { cn } from "cn"

export type TimelineTone = "neutral" | "positive" | "warning" | "negative"

const toneDot: Record<TimelineTone, string> = {
  neutral: "bg-primary text-primary-foreground",
  positive: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  negative: "bg-destructive text-destructive-foreground",
}

export function StatusTimeline({
  steps,
  currentIndex,
  tone = "neutral",
}: {
  steps: string[]
  currentIndex: number
  tone?: TimelineTone
}) {
  return (
    <ol className="flex flex-col gap-0">
      {steps.map((step, index) => {
        const isDone = index < currentIndex
        const isCurrent = index === currentIndex
        const isLast = index === steps.length - 1

        return (
          <li key={step} className="relative flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full",
                  isDone && "bg-primary text-primary-foreground",
                  isCurrent && toneDot[tone],
                  !isDone && !isCurrent && "bg-muted text-muted-foreground",
                )}
              >
                {isDone ? <IconCheck className="size-3" /> : null}
              </span>
              {!isLast ? (
                <span className={cn("w-px flex-1", isDone ? "bg-primary" : "bg-border")} />
              ) : null}
            </div>
            <div className="pb-5">
              <span
                className={cn(
                  "text-sm font-medium",
                  isDone || isCurrent ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {step}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
