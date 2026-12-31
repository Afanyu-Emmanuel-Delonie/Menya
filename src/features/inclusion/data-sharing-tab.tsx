"use client"

import { useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import { toast } from "sonner"
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconClock,
  IconDots,
  IconHistory,
  IconInboxOff,
  IconShieldCheck,
  IconShieldLock,
} from "@tabler/icons-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EmptyState } from "@/components/shared/empty-state"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AgreementStatusBadge } from "@/features/inclusion/agreement-status-badge"
import { daysUntil } from "@/features/inclusion/agreement-status"
import { SCOPE_AREA_OPTIONS, scopeAreaLabel } from "@/features/inclusion/scope-areas"
import { cn } from "cn"
import {
  approveAgreement,
  declineAgreement,
  getAccessLogForAgreement,
  getAgreementsForOrg,
  getPartnerById,
  getViewsThisMonth,
  renewAgreement,
  revokeAgreement,
} from "@/lib/data/data-sharing"
import type {
  AccessLogEntry,
  AgreementDurationMonths,
  DataScopeArea,
  DataSharingAgreement,
  PartnerType,
} from "@/types/data-sharing"
import type { InstitutionKind } from "@/types/registration"

const partnerTypeLabel: Record<PartnerType, string> = {
  ngo: "NGO",
  government: "Government",
  development: "Development partner",
}

const DECLINE_REASON_OPTIONS = [
  "Scope goes beyond aggregate data we share",
  "Purpose doesn't match our data-sharing policy",
  "We need more information from the partner",
  "Not able to support this request right now",
  "Other",
]

function ScopeChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
      {children}
    </span>
  )
}

function ScopeChips({ areas }: { areas: DataScopeArea[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <ScopeChip>Aggregate only</ScopeChip>
      {areas.map((area) => (
        <ScopeChip key={area}>{scopeAreaLabel(area)}</ScopeChip>
      ))}
    </div>
  )
}

function formatDate(iso: string | null) {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

function formatDateTime(iso: string | null) {
  if (!iso) return "Never"
  return new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
}

export function DataSharingTab({ orgId, type }: { orgId: string; type: InstitutionKind }) {
  const [agreements, setAgreements] = useState<DataSharingAgreement[] | null>(null)
  const [error, setError] = useState(false)
  const [reviewing, setReviewing] = useState<DataSharingAgreement | null>(null)
  const [accessLogFor, setAccessLogFor] = useState<DataSharingAgreement | null>(null)
  const [renewing, setRenewing] = useState<DataSharingAgreement | null>(null)
  const [revoking, setRevoking] = useState<DataSharingAgreement | null>(null)

  function load() {
    setError(false)
    setAgreements(null)
    try {
      const data = getAgreementsForOrg(orgId)
      setAgreements(data)
    } catch {
      setError(true)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgId])

  if (error) {
    return (
      <EmptyState
        icon={IconAlertTriangle}
        title="Couldn't load data sharing settings"
        description="Something went wrong loading this institution's partners and agreements."
      />
    )
  }

  if (agreements === null) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
    )
  }

  const pending = agreements.filter((a) => a.status === "pending")
  const active = agreements.filter((a) => a.status === "active")
  const history = agreements
    .filter((a) => a.status === "declined" || a.status === "revoked" || a.status === "expired")
    .sort((a, b) => (b.expires ?? b.requestedAt).localeCompare(a.expires ?? a.requestedAt))

  function handleApprove(agreement: DataSharingAgreement, scopeAreas: DataScopeArea[], durationMonths: AgreementDurationMonths, note: string) {
    approveAgreement(agreement.id, { scopeAreas, durationMonths, note })
    const partner = getPartnerById(agreement.partnerId)
    toast.success(`Sharing approved. ${partner?.name ?? "The partner"} now has access.`)
    setReviewing(null)
    load()
  }

  function handleDecline(agreement: DataSharingAgreement, reason: string) {
    declineAgreement(agreement.id, reason)
    toast.success("Request declined.")
    setReviewing(null)
    load()
  }

  function handleRenew(agreement: DataSharingAgreement, durationMonths: AgreementDurationMonths) {
    renewAgreement(agreement.id, durationMonths)
    toast.success("Agreement renewed.")
    setRenewing(null)
    load()
  }

  function handleRevoke(agreement: DataSharingAgreement) {
    revokeAgreement(agreement.id)
    const partner = getPartnerById(agreement.partnerId)
    toast.success(`${partner?.name ?? "The partner"} no longer has access.`)
    setRevoking(null)
    load()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-2 rounded-xl border border-info/30 bg-info/10 p-4 text-sm text-info">
        <IconShieldLock className="mt-0.5 size-4 shrink-0" />
        <span>
          Partners only ever see groups of 10 or more. Members&apos; names, phones and account numbers never leave
          your institution.
        </span>
      </div>

      {/* ── Requests ── */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex flex-col gap-0.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            Requests
            {pending.length > 0 ? <Badge variant="secondary">{pending.length}</Badge> : null}
          </h3>
          <p className="text-xs text-muted-foreground">Partners asking to share this institution&apos;s aggregate data.</p>
        </div>
        {pending.length === 0 ? (
          <EmptyState icon={IconClock} title="No requests yet" description="New requests from Data Partners will appear here." />
        ) : (
          <div className="flex flex-col gap-3">
            {pending.map((agreement) => (
              <RequestCard key={agreement.id} agreement={agreement} onReview={() => setReviewing(agreement)} />
            ))}
          </div>
        )}
      </div>

      {/* ── Active agreements ── */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold text-foreground">Active agreements</h3>
          <p className="text-xs text-muted-foreground">Partners currently sharing this institution&apos;s aggregate data.</p>
        </div>
        {active.length === 0 ? (
          <EmptyState icon={IconCircleCheck} title="No active agreements" description="Approved partners will appear here." />
        ) : (
          <ActiveAgreementsTable
            agreements={active}
            onViewAccessLog={setAccessLogFor}
            onRenew={setRenewing}
            onRevoke={setRevoking}
          />
        )}
      </div>

      {/* ── Internal inclusion team ── */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <IconShieldCheck className="size-4.5 text-primary" />
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="text-sm font-semibold text-foreground">Internal inclusion team</h3>
            <p className="max-w-xl text-xs text-muted-foreground">
              Staff with the Inclusion Officer role see your own institution&apos;s data automatically, already
              pseudonymised. This doesn&apos;t require an agreement and isn&apos;t shared with any external partner.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          render={<Link href={`/${type}/organisation?tab=roles`} />}
          nativeButton={false}
        >
          Manage roles
        </Button>
      </div>

      {/* ── History ── */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex flex-col gap-0.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <IconHistory className="size-4 text-muted-foreground" />
            History
          </h3>
          <p className="text-xs text-muted-foreground">Declined, revoked and expired agreements.</p>
        </div>
        {history.length === 0 ? (
          <EmptyState icon={IconInboxOff} title="No history yet" description="Declined, revoked and expired agreements will appear here." />
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {history.map((agreement) => {
              const partner = getPartnerById(agreement.partnerId)
              return (
                <li key={agreement.id} className="flex flex-col gap-1.5 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{partner?.name ?? agreement.partnerId}</span>
                    <AgreementStatusBadge status={agreement.status} expires={agreement.expires} />
                  </div>
                  <p className="text-xs text-muted-foreground">{agreement.purpose}</p>
                  {agreement.declineReason ? (
                    <p className="text-xs text-destructive">Reason: {agreement.declineReason}</p>
                  ) : null}
                  <span className="text-xs text-muted-foreground">
                    {agreement.status === "declined"
                      ? `Declined ${formatDate(agreement.requestedAt)}`
                      : agreement.status === "revoked"
                        ? `Revoked ${formatDate(agreement.expires)}`
                        : `Expired ${formatDate(agreement.expires)}`}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <ReviewRequestSheet
        agreement={reviewing}
        onOpenChange={(open) => !open && setReviewing(null)}
        onApprove={handleApprove}
        onDecline={handleDecline}
      />
      <AccessLogSheet agreement={accessLogFor} onOpenChange={(open) => !open && setAccessLogFor(null)} />
      <RenewDialog
        agreement={renewing}
        onOpenChange={(open) => !open && setRenewing(null)}
        onRenew={handleRenew}
      />
      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        title="Revoke access?"
        description={`${revoking ? (getPartnerById(revoking.partnerId)?.name ?? "This partner") : "This partner"} will lose access immediately.`}
        confirmLabel="Revoke access"
        confirmVariant="destructive"
        isPending={false}
        onConfirm={() => revoking && handleRevoke(revoking)}
      />
    </div>
  )
}

// ─── Requests ────────────────────────────────────────────────────────────────

function RequestCard({ agreement, onReview }: { agreement: DataSharingAgreement; onReview: () => void }) {
  const partner = getPartnerById(agreement.partnerId)
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {partner?.name ?? agreement.partnerId}{" "}
            <span className="font-normal text-muted-foreground">
              · {partnerTypeLabel[partner?.type ?? "ngo"]}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{agreement.purpose}</p>
        </div>
        <AgreementStatusBadge status={agreement.status} expires={agreement.expires} />
      </div>
      <ScopeChips areas={agreement.scopeAreas} />
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
        <span>Duration requested: {agreement.durationMonths} months</span>
        <span>Requested: {formatDate(agreement.requestedAt)}</span>
      </div>
      <div className="pt-1">
        <Button size="sm" onClick={onReview}>
          Review
        </Button>
      </div>
    </div>
  )
}

function ReviewRequestSheet({
  agreement,
  onOpenChange,
  onApprove,
  onDecline,
}: {
  agreement: DataSharingAgreement | null
  onOpenChange: (open: boolean) => void
  onApprove: (agreement: DataSharingAgreement, scopeAreas: DataScopeArea[], durationMonths: AgreementDurationMonths, note: string) => void
  onDecline: (agreement: DataSharingAgreement, reason: string) => void
}) {
  const [mode, setMode] = useState<"review" | "decline">("review")
  const [scopeAreas, setScopeAreas] = useState<DataScopeArea[]>([])
  const [durationMonths, setDurationMonths] = useState<AgreementDurationMonths>(6)
  const [note, setNote] = useState("")
  const [declineReasonCategory, setDeclineReasonCategory] = useState(DECLINE_REASON_OPTIONS[0])
  const [declineText, setDeclineText] = useState("")

  useEffect(() => {
    if (!agreement) return
    setMode("review")
    setScopeAreas(agreement.scopeAreas)
    setDurationMonths(agreement.durationMonths)
    setNote("")
    setDeclineReasonCategory(DECLINE_REASON_OPTIONS[0])
    setDeclineText("")
  }, [agreement])

  const partner = agreement ? getPartnerById(agreement.partnerId) : undefined

  function toggleScope(area: DataScopeArea) {
    setScopeAreas((prev) => (prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]))
  }

  function handleConfirmDecline() {
    if (!agreement) return
    if (!declineText.trim()) {
      toast.error("Add a short note the partner will see.")
      return
    }
    onDecline(agreement, `${declineReasonCategory}: ${declineText.trim()}`)
  }

  return (
    <Sheet open={agreement !== null} onOpenChange={onOpenChange}>
      <SheetContent>
        {agreement ? (
          <>
            <SheetHeader>
              <SheetTitle>{partner?.name ?? agreement.partnerId}</SheetTitle>
              <SheetDescription>
                {partnerTypeLabel[partner?.type ?? "ngo"]} · requested {formatDate(agreement.requestedAt)}
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 text-sm">
              {partner?.description ? <p className="text-muted-foreground">{partner.description}</p> : null}

              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">Purpose</span>
                <p className="text-foreground">{agreement.purpose}</p>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">Requested scope</span>
                <ScopeChips areas={agreement.scopeAreas} />
              </div>

              {mode === "review" ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <Label>Approve with this scope</Label>
                    <p className="text-xs text-muted-foreground">
                      You can narrow what this partner sees, but not widen it beyond what they requested.
                    </p>
                    <div className="flex flex-col gap-2 pt-1">
                      {agreement.scopeAreas.map((area) => {
                        const option = SCOPE_AREA_OPTIONS.find((o) => o.id === area)
                        return (
                          <label key={area} className="flex items-start gap-2 rounded-lg border border-border p-3">
                            <Checkbox checked={scopeAreas.includes(area)} onCheckedChange={() => toggleScope(area)} className="mt-0.5" />
                            <span className="flex flex-col gap-0.5">
                              <span className="font-medium text-foreground">{option?.label ?? scopeAreaLabel(area)}</span>
                              {option?.description ? (
                                <span className="text-xs text-muted-foreground">{option.description}</span>
                              ) : null}
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>Duration</Label>
                    <Select value={String(durationMonths)} onValueChange={(v) => v && setDurationMonths(Number(v) as AgreementDurationMonths)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 months</SelectItem>
                        <SelectItem value="6">6 months</SelectItem>
                        <SelectItem value="12">12 months</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="approve-note">Note to partner (optional)</Label>
                    <textarea
                      id="approve-note"
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Anything you'd like them to know"
                      className={cn(
                        "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      )}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-col gap-1.5">
                    <Label>Reason</Label>
                    <Select value={declineReasonCategory} onValueChange={(v) => v && setDeclineReasonCategory(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DECLINE_REASON_OPTIONS.map((reason) => (
                          <SelectItem key={reason} value={reason}>
                            {reason}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="decline-text">Note to partner</Label>
                    <textarea
                      id="decline-text"
                      rows={3}
                      value={declineText}
                      onChange={(e) => setDeclineText(e.target.value)}
                      placeholder="Explain what's missing or what would need to change"
                      className={cn(
                        "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      )}
                    />
                  </div>
                </>
              )}
            </div>

            <SheetFooter className="flex-row justify-end gap-2">
              {mode === "review" ? (
                <>
                  <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setMode("decline")}>
                    Decline
                  </Button>
                  <Button disabled={scopeAreas.length === 0} onClick={() => onApprove(agreement, scopeAreas, durationMonths, note)}>
                    Approve sharing
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={() => setMode("review")}>
                    Back
                  </Button>
                  <Button variant="destructive" onClick={handleConfirmDecline}>
                    Confirm decline
                  </Button>
                </>
              )}
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

// ─── Active agreements ───────────────────────────────────────────────────────

function AgreementRowActions({
  agreement,
  onViewAccessLog,
  onRenew,
  onRevoke,
}: {
  agreement: DataSharingAgreement
  onViewAccessLog: () => void
  onRenew: () => void
  onRevoke: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <IconDots />
        <span className="sr-only">Actions for {agreement.orgName}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onViewAccessLog}>View access log</DropdownMenuItem>
        <DropdownMenuItem onClick={onRenew}>Renew</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={onRevoke}>
          Revoke
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ActiveAgreementsTable({
  agreements,
  onViewAccessLog,
  onRenew,
  onRevoke,
}: {
  agreements: DataSharingAgreement[]
  onViewAccessLog: (agreement: DataSharingAgreement) => void
  onRenew: (agreement: DataSharingAgreement) => void
  onRevoke: (agreement: DataSharingAgreement) => void
}) {
  return (
    <>
      {/* Mobile: cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {agreements.map((agreement) => {
          const partner = getPartnerById(agreement.partnerId)
          const expiringSoon = agreement.expires != null && daysUntil(agreement.expires) >= 0 && daysUntil(agreement.expires) <= 14
          return (
            <div key={agreement.id} className="flex flex-col gap-2 rounded-lg border border-border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">{partner?.name ?? agreement.partnerId}</p>
                <AgreementStatusBadge status={agreement.status} expires={agreement.expires} />
              </div>
              <ScopeChips areas={agreement.scopeAreas} />
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span>Start: {formatDate(agreement.start)}</span>
                <span className={expiringSoon ? "font-medium text-warning" : undefined}>Expires: {formatDate(agreement.expires)}</span>
                <span>Last access: {formatDateTime(agreement.lastAccessAt)}</span>
                <span>Views this month: {getViewsThisMonth(agreement.id)}</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button size="sm" variant="outline" onClick={() => onViewAccessLog(agreement)}>
                  View access log
                </Button>
                <Button size="sm" variant="outline" onClick={() => onRenew(agreement)}>
                  Renew
                </Button>
                <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => onRevoke(agreement)}>
                  Revoke
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>Partner</TableHead>
              <TableHead>Scope</TableHead>
              <TableHead>Start</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Last access</TableHead>
              <TableHead>Views this month</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {agreements.map((agreement) => {
              const partner = getPartnerById(agreement.partnerId)
              const expiringSoon = agreement.expires != null && daysUntil(agreement.expires) >= 0 && daysUntil(agreement.expires) <= 14
              return (
                <TableRow key={agreement.id}>
                  <TableCell className="font-medium text-foreground whitespace-normal">
                    {partner?.name ?? agreement.partnerId}
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <ScopeChips areas={agreement.scopeAreas} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(agreement.start)}</TableCell>
                  <TableCell className={cn("text-muted-foreground", expiringSoon && "font-medium text-warning")}>
                    {formatDate(agreement.expires)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDateTime(agreement.lastAccessAt)}</TableCell>
                  <TableCell className="text-muted-foreground tabular-nums">{getViewsThisMonth(agreement.id)}</TableCell>
                  <TableCell>
                    <AgreementRowActions
                      agreement={agreement}
                      onViewAccessLog={() => onViewAccessLog(agreement)}
                      onRenew={() => onRenew(agreement)}
                      onRevoke={() => onRevoke(agreement)}
                    />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </>
  )
}

function AccessLogSheet({
  agreement,
  onOpenChange,
}: {
  agreement: DataSharingAgreement | null
  onOpenChange: (open: boolean) => void
}) {
  const [entries, setEntries] = useState<AccessLogEntry[]>([])

  useEffect(() => {
    if (agreement) setEntries(getAccessLogForAgreement(agreement.id))
  }, [agreement])

  const partner = agreement ? getPartnerById(agreement.partnerId) : undefined

  return (
    <Sheet open={agreement !== null} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{partner?.name ?? "Access log"}</SheetTitle>
          <SheetDescription>Which page they viewed, and when.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 pb-4">
          {entries.length === 0 ? (
            <EmptyState icon={IconInboxOff} title="No access yet" description="Activity will be logged here once this partner views a page." />
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {entries.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="flex flex-col">
                    <span className="text-foreground">{entry.userName}</span>
                    <span className="text-xs text-muted-foreground">viewed {entry.page}</span>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">{formatDateTime(entry.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function RenewDialog({
  agreement,
  onOpenChange,
  onRenew,
}: {
  agreement: DataSharingAgreement | null
  onOpenChange: (open: boolean) => void
  onRenew: (agreement: DataSharingAgreement, durationMonths: AgreementDurationMonths) => void
}) {
  const [durationMonths, setDurationMonths] = useState<AgreementDurationMonths>(6)

  useEffect(() => {
    if (agreement) setDurationMonths(agreement.durationMonths)
  }, [agreement])

  return (
    <Dialog open={agreement !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Renew agreement</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <Label>New duration</Label>
          <Select value={String(durationMonths)} onValueChange={(v) => v && setDurationMonths(Number(v) as AgreementDurationMonths)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">3 months</SelectItem>
              <SelectItem value="6">6 months</SelectItem>
              <SelectItem value="12">12 months</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={() => agreement && onRenew(agreement, durationMonths)}>Renew</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
