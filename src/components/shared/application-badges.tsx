import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import type { CustomerApplicationStatus } from "@/types/customer"

const applicationStatusConfig: Record<CustomerApplicationStatus, { label: string; tone: StatusTone }> = {
  submitted: { label: "Submitted", tone: "neutral" },
  in_review: { label: "In review", tone: "info" },
  approved: { label: "Approved", tone: "positive" },
  declined: { label: "Declined", tone: "negative" },
}

export function applicationStatusLabel(status: CustomerApplicationStatus) {
  return applicationStatusConfig[status].label
}

export function ApplicationStatusBadge({ status }: { status: CustomerApplicationStatus }) {
  const config = applicationStatusConfig[status]
  return <StatusBadge label={config.label} tone={config.tone} />
}
