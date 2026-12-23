import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import type { StaffRole, StaffStatus } from "@/types/staff"

const roleConfig: Record<StaffRole, { label: string; tone: StatusTone }> = {
  super_admin: { label: "Super Admin", tone: "info" },
  admin: { label: "Admin", tone: "positive" },
  analyst: { label: "Analyst", tone: "warning" },
  support: { label: "Support", tone: "neutral" },
}

export function RoleBadge({ role }: { role: StaffRole }) {
  const config = roleConfig[role]
  return <StatusBadge label={config.label} tone={config.tone} />
}

const statusConfig: Record<StaffStatus, { label: string; tone: StatusTone }> = {
  active: { label: "Active", tone: "positive" },
  invited: { label: "Invited", tone: "warning" },
  suspended: { label: "Suspended", tone: "negative" },
}

export function StaffStatusBadge({ status }: { status: StaffStatus }) {
  const config = statusConfig[status]
  return <StatusBadge label={config.label} tone={config.tone} />
}

export { roleConfig }
