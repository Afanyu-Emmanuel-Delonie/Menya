import {
  CalendarClock,
  CreditCard,
  Fingerprint,
  Hash,
  Landmark,
  PiggyBank,
  ReceiptText,
  ShieldCheck,
  ShieldOff,
  Smartphone,
  Store,
  Undo2,
  type LucideIcon,
} from "lucide-react"

import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import type {
  ConsentChannel,
  ConsentRecordStatus,
  ConsentScope,
} from "@/types/consent-analytics"

const statusConfig: Record<
  ConsentRecordStatus,
  { label: string; tone: StatusTone; icon: LucideIcon }
> = {
  active: { label: "Active", tone: "positive", icon: ShieldCheck },
  expiring_soon: { label: "Expiring soon", tone: "warning", icon: CalendarClock },
  expired: { label: "Expired", tone: "negative", icon: ShieldOff },
  withdrawn: { label: "Withdrawn", tone: "neutral", icon: Undo2 },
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

const scopeConfig: Record<ConsentScope, { label: string; icon: LucideIcon }> = {
  transaction_history: { label: "Transaction history", icon: ReceiptText },
  savings_balance: { label: "Savings balance", icon: PiggyBank },
  loan_history: { label: "Loan history", icon: Landmark },
  credit_score: { label: "Credit score access", icon: CreditCard },
  identity_verification: { label: "Identity verification", icon: Fingerprint },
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

const channelConfig: Record<ConsentChannel, { label: string; icon: LucideIcon }> = {
  app: { label: "App", icon: Smartphone },
  ussd: { label: "USSD", icon: Hash },
  agent: { label: "Agent", icon: Store },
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
