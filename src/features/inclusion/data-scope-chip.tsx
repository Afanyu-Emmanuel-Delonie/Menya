import { IconLock } from "@tabler/icons-react"

import { useInclusionContext } from "@/features/inclusion/inclusion-context"

/** "Aggregate data · shared by [Org]" (partner) or "Pseudonymised · your institution" (internal). */
export function DataScopeChip() {
  const { mode, organisation } = useInclusionContext()
  if (!organisation) return null

  const text = mode === "partner" ? `Aggregate data · shared by ${organisation.name}` : "Pseudonymised · your institution"

  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      <IconLock className="size-3" />
      {text}
    </span>
  )
}

/** All figures on this page are made up for the prototype. */
export function SampleDataNote() {
  return <span className="text-[11px] text-muted-foreground">Sample data</span>
}
