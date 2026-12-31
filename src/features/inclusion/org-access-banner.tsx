"use client"

import Link from "next/link"
import { IconAlertTriangle, IconBan, IconCalendarOff, IconClock, IconX, type TablerIcon } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { daysUntil, isExpiringSoon } from "@/features/inclusion/agreement-status"
import { useInclusionContext } from "@/features/inclusion/inclusion-context"

/** Shown above every inclusion content page in partner mode: the state of access to the org currently in view. Null in internal mode. */
export function OrgAccessBanner() {
  const { mode, basePath, organisation, activeAgreement, linkedOrgs } = useInclusionContext()
  if (mode !== "partner") return null

  if (linkedOrgs.length === 0) {
    return (
      <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-foreground">
          <IconClock className="size-4 text-muted-foreground" />
          You don&apos;t have access to any institution&apos;s data yet.
        </div>
        <Button size="sm" render={<Link href={`${basePath}/partners`} />} nativeButton={false}>
          Request access
        </Button>
      </div>
    )
  }

  if (!organisation || !activeAgreement) return null
  const { status, expires, declineReason } = activeAgreement

  if (status === "active") {
    if (expires && isExpiringSoon(expires)) {
      const days = daysUntil(expires)
      return (
        <div className="flex items-center gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
          <IconAlertTriangle className="size-4 shrink-0" />
          Access to {organisation.name}&apos;s data expires in {days} day{days === 1 ? "" : "s"}.
        </div>
      )
    }
    return null
  }

  const banners: Partial<Record<typeof status, { icon: TablerIcon; text: string }>> = {
    pending: { icon: IconClock, text: `Your request to ${organisation.name} is pending review.` },
    declined: {
      icon: IconX,
      text: `Your request to ${organisation.name} wasn't approved${declineReason ? `: ${declineReason}` : "."}`,
    },
    revoked: { icon: IconBan, text: `${organisation.name} has revoked your access to this data.` },
    expired: { icon: IconCalendarOff, text: `Your access to ${organisation.name}'s data has expired.` },
  }
  const banner = banners[status]
  if (!banner) return null

  const canRetry = status === "declined" || status === "expired" || status === "revoked"

  return (
    <div className="flex flex-col items-start gap-2 rounded-xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-sm text-foreground">
        <banner.icon className="size-4 shrink-0 text-muted-foreground" />
        {banner.text}
      </div>
      {canRetry ? (
        <Button size="sm" variant="outline" render={<Link href={`${basePath}/partners`} />} nativeButton={false}>
          Request again
        </Button>
      ) : null}
    </div>
  )
}

/** True when partner-mode data content should stay hidden behind the access banner. Always false for internal mode. */
export function useInclusionLocked(): boolean {
  const { mode, loading, organisation, activeAgreement } = useInclusionContext()
  if (mode !== "partner") return false
  if (loading) return true
  return !organisation || activeAgreement?.status !== "active"
}
