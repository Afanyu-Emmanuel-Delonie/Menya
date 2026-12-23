import { IconCalendarClock, IconClock, IconCreditCard, IconFingerprint, IconHash, IconBuildingBank, IconPigMoney, IconReceipt2, IconShieldCheck, IconShieldOff, IconShieldX, IconDeviceMobile, IconBuildingStore, IconArrowBackUp, type TablerIcon } from "@tabler/icons-react"

import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import type {
  ConsentChannel,
  ConsentRecordStatus,
  ConsentScope,
} from "@/types/consent-analytics"
import type { CustomerConsentStatus } from "@/types/customer"

const statusConfig: Record<
  ConsentRecordStatus,
  { label: string; tone: StatusTone; icon: TablerIcon }
> = {
  active: { label: "Active", tone: "positive", icon: IconShieldCheck },
  expiring_soon: { label: "Expiring soon", tone: "warning", icon: IconCalendarClock },
  expired: { label: "Expired", tone: "negative", icon: IconShieldOff },
  withdrawn: { label: "Withdrawn", tone: "neutral", icon: IconArrowBackUp },
}

export function ConsentStatusBadge({ status }: { status: ConsentRecordStatus }) {
  const config = statusConfig[status]
  const Icon = config.icon
  return (
    <StatusBadge
      label={
        <span className="inline-flex items-center gap-1">
          <Icon className="size-3" />
          {config.label}
        </span>
      }
      tone={config.tone}
    />
  )
}

const customerStatusConfig: Record<
  CustomerConsentStatus,
  { label: string; tone: StatusTone; icon: TablerIcon }
> = {
  active: { label: "Active", tone: "positive", icon: IconShieldCheck },
  pending: { label: "Pending", tone: "warning", icon: IconClock },
  declined: { label: "Declined", tone: "negative", icon: IconShieldX },
  withdrawn: { label: "Withdrawn", tone: "neutral", icon: IconArrowBackUp },
  expired: { label: "Expired", tone: "negative", icon: IconShieldOff },
}

export function CustomerConsentBadge({
  status,
  expiresAt,
}: {
  status: CustomerConsentStatus
  expiresAt?: string | null
}) {
  const config = customerStatusConfig[status]
  const Icon = config.icon
  return (
    <StatusBadge
      label={
        <span
          className="inline-flex items-center gap-1"
          title={status === "active" && expiresAt ? `Expires ${expiresAt}` : undefined}
        >
          <Icon className="size-3" />
          {config.label}
        </span>
      }
      tone={config.tone}
    />
  )
}

const scopeConfig: Record<ConsentScope, { label: string; icon: TablerIcon }> = {
  transaction_history: { label: "Transaction history", icon: IconReceipt2 },
  savings_balance: { label: "Savings balance", icon: IconPigMoney },
  loan_history: { label: "Loan history", icon: IconBuildingBank },
  credit_score: { label: "Credit score access", icon: IconCreditCard },
  identity_verification: { label: "Identity verification", icon: IconFingerprint },
}

export function ScopeTag({ scope }: { scope: ConsentScope }) {
  const config = scopeConfig[scope]
  const Icon = config.icon
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <Icon className="size-3 shrink-0" />
      {config.label}
    </span>
  )
}

export function scopeLabel(scope: ConsentScope) {
  return scopeConfig[scope].label
}

const channelConfig: Record<ConsentChannel, { label: string; icon: TablerIcon }> = {
  app: { label: "App", icon: IconDeviceMobile },
  ussd: { label: "USSD", icon: IconHash },
  agent: { label: "Agent", icon: IconBuildingStore },
}

export function ChannelTag({ channel }: { channel: ConsentChannel }) {
  const config = channelConfig[channel]
  const Icon = config.icon
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <Icon className="size-3 shrink-0" />
      {config.label}
    </span>
  )
}
