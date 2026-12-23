import {
  IconBuildingBank,
  IconDeviceMobile,
  IconLoader2,
  IconPigMoney,
  IconCircleCheck,
  IconAlertTriangle,
  IconX,
  type TablerIcon,
} from "@tabler/icons-react"

import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import type { UploadSource, UploadStatus } from "@/types/uploads"

const sourceConfig: Record<UploadSource, { label: string; icon: TablerIcon }> = {
  core_banking: { label: "Core banking", icon: IconBuildingBank },
  momo: { label: "MoMo", icon: IconDeviceMobile },
  sacco_ledger: { label: "SACCO ledger", icon: IconBuildingBank },
  share_capital: { label: "Share capital", icon: IconPigMoney },
}

export function UploadSourceTag({ source }: { source: UploadSource }) {
  const config = sourceConfig[source]
  const Icon = config.icon
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      {config.label}
    </span>
  )
}

export function uploadSourceLabel(source: UploadSource) {
  return sourceConfig[source].label
}

const statusConfig: Record<UploadStatus, { label: string; tone: StatusTone; icon: TablerIcon }> = {
  processing: { label: "Processing", tone: "info", icon: IconLoader2 },
  completed: { label: "Completed", tone: "positive", icon: IconCircleCheck },
  completed_with_errors: { label: "Completed with errors", tone: "warning", icon: IconAlertTriangle },
  failed: { label: "Failed", tone: "negative", icon: IconX },
}

export function UploadStatusBadge({ status }: { status: UploadStatus }) {
  const config = statusConfig[status]
  const Icon = config.icon
  return (
    <StatusBadge
      label={
        <span className="inline-flex items-center gap-1">
          <Icon className={Icon === IconLoader2 ? "size-3 animate-spin" : "size-3"} />
          {config.label}
        </span>
      }
      tone={config.tone}
    />
  )
}
