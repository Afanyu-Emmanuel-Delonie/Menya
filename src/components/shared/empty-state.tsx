import type { TablerIcon } from "@tabler/icons-react"

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: TablerIcon
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-6 py-10 text-center">
      <Icon className="size-6 text-muted-foreground" />
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="max-w-sm text-xs text-muted-foreground">{description}</p>
    </div>
  )
}
