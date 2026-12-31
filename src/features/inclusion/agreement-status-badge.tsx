import {
  IconAlertTriangle,
  IconBan,
  IconCalendarOff,
  IconCircleCheck,
  IconClock,
  IconX,
  type TablerIcon,
} from "@tabler/icons-react"

import { StatusBadge } from "@/components/shared/status-badge"
import { agreementStatusLabel, agreementStatusTone, isExpiringSoon } from "@/features/inclusion/agreement-status"
import type { AgreementStatus } from "@/types/data-sharing"

const statusIcon: Record<AgreementStatus, TablerIcon> = {
  pending: IconClock,
  active: IconCircleCheck,
  declined: IconX,
  revoked: IconBan,
  expired: IconCalendarOff,
}

export function AgreementStatusBadge({ status, expires }: { status: AgreementStatus; expires: string | null }) {
  const Icon = status === "active" && isExpiringSoon(expires) ? IconAlertTriangle : statusIcon[status]
  return (
    <StatusBadge
      label={
        <span className="inline-flex items-center gap-1">
          <Icon className="size-3" />
          {agreementStatusLabel(status, expires)}
        </span>
      }
      tone={agreementStatusTone(status, expires)}
    />
  )
}
