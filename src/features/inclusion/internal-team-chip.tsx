import { IconBuildingBank } from "@tabler/icons-react"

export function InternalTeamChip({ institutionName }: { institutionName: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
      <IconBuildingBank className="size-3.5" />
      {institutionName} · Internal team
    </span>
  )
}
