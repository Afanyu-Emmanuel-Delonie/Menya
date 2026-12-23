import type { TablerIcon } from "@tabler/icons-react"
import { IconHourglass } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"

export function ComingSoonPage({
  title,
  subtitle,
  icon = IconHourglass,
  description = "This page isn't built yet. It's coming in a later phase of the prototype.",
}: {
  title: string
  subtitle?: string
  icon?: TablerIcon
  description?: string
}) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={title} subtitle={subtitle} />
      <EmptyState icon={icon} title="Coming soon" description={description} />
    </div>
  )
}
