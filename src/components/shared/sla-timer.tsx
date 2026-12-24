import { cn } from "cn"

export function SlaTimer({ hours }: { hours: number }) {
  const tone = hours >= 72 ? "text-destructive" : hours >= 48 ? "text-warning" : "text-muted-foreground"
  const label = hours >= 24 ? `${Math.floor(hours / 24)}d` : `${hours}h`
  return <span className={cn("font-mono text-xs tabular-nums", tone)}>{label}</span>
}
