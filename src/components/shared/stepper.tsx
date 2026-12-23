import { IconCheck } from "@tabler/icons-react"
import { cn } from "cn"

export function Stepper({
  steps,
  currentIndex,
}: {
  steps: string[]
  currentIndex: number
}) {
  return (
    <ol className="flex w-full items-start" aria-label="Progress">
      {steps.map((step, index) => {
        const isComplete = index < currentIndex
        const isCurrent = index === currentIndex
        const isLast = index === steps.length - 1

        return (
          <li key={step} className={cn("flex items-center", !isLast && "flex-1")}>
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-medium tabular-nums",
                  isComplete && "bg-primary text-primary-foreground",
                  isCurrent && "bg-primary text-primary-foreground ring-4 ring-accent",
                  !isComplete && !isCurrent && "bg-muted text-muted-foreground",
                )}
                aria-current={isCurrent ? "step" : undefined}
              >
                {isComplete ? <IconCheck className="size-4" /> : index + 1}
              </span>
              <span
                className={cn(
                  "max-w-20 text-center text-xs font-medium",
                  isCurrent ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {step}
              </span>
            </div>
            {!isLast ? (
              <div className={cn("mx-2 h-px flex-1 self-start mt-4", isComplete ? "bg-primary" : "bg-border")} />
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
