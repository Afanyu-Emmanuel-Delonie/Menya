import type { AgreementStatus } from "@/types/data-sharing"
import type { StatusTone } from "@/components/shared/status-badge"

export const EXPIRING_SOON_WINDOW_DAYS = 14

export function daysUntil(dateIso: string): number {
  const ms = new Date(dateIso).getTime() - Date.now()
  return Math.ceil(ms / (24 * 60 * 60 * 1000))
}

export function isExpiringSoon(expires: string | null): boolean {
  if (!expires) return false
  const days = daysUntil(expires)
  return days >= 0 && days <= EXPIRING_SOON_WINDOW_DAYS
}

export function agreementStatusLabel(status: AgreementStatus, expires: string | null): string {
  if (status === "active" && isExpiringSoon(expires)) return "Expiring soon"
  const labels: Record<AgreementStatus, string> = {
    pending: "Pending",
    active: "Active",
    declined: "Declined",
    revoked: "Revoked",
    expired: "Expired",
  }
  return labels[status]
}

export function agreementStatusTone(status: AgreementStatus, expires: string | null): StatusTone {
  if (status === "active" && isExpiringSoon(expires)) return "warning"
  const tones: Record<AgreementStatus, StatusTone> = {
    pending: "info",
    active: "positive",
    declined: "negative",
    revoked: "negative",
    expired: "neutral",
  }
  return tones[status]
}
