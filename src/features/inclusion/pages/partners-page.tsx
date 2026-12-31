"use client"

import { useMemo, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import {
  IconBan,
  IconCircleCheck,
  IconClock,
  IconHeartHandshake,
  IconLock,
  IconPlus,
  IconSearch,
} from "@tabler/icons-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { InstitutionTypeTag } from "@/components/shared/institution-badges"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Stepper } from "@/components/shared/stepper"
import { AgreementStatusBadge } from "@/features/inclusion/agreement-status-badge"
import { daysUntil } from "@/features/inclusion/agreement-status"
import { formatCount } from "@/features/inclusion/format"
import { useInclusionContext } from "@/features/inclusion/inclusion-context"
import { SCOPE_AREA_OPTIONS, scopeAreaLabel } from "@/features/inclusion/scope-areas"
import {
  getAgreementsForOrg,
  getAgreementsForPartner,
  getPartnerById,
  getRequestableOrgs,
  renewAgreement,
  requestAccess,
  withdrawAgreement,
} from "@/lib/data/data-sharing"
import { getSegmentsForPartner, PARTNER_MIN_GROUP_SIZE } from "@/lib/data/inclusion"
import { cn } from "cn"
import type { AgreementDurationMonths, DataScopeArea, DataSharingAgreement } from "@/types/data-sharing"

/** A Renew action is offered on an active agreement once it is this close to expiring. */
const RENEWABLE_WINDOW_DAYS = 30

const PURPOSE_CATEGORIES = [
  "Research & evaluation",
  "Programme design",
  "Policy reporting",
  "Financial literacy support",
  "Credit access initiative",
  "Other",
]

export function PartnersPage() {
  const { mode, organisation } = useInclusionContext()

  if (mode === "partner") {
    return <PartnerSidePartnersPage />
  }
  return <InternalSidePartnersPage organisation={organisation} />
}

// ─── Partner mode: "Data partners" ──────────────────────────────────────────

function PartnerSidePartnersPage() {
  const { partner, loading, basePath, selectOrganisation } = useInclusionContext()
  const router = useRouter()
  const [refreshKey, setRefreshKey] = useState(0)
  const [requestOpen, setRequestOpen] = useState(false)
  const [requestOrgId, setRequestOrgId] = useState<string | null>(null)
  const [viewAgreement, setViewAgreement] = useState<DataSharingAgreement | null>(null)

  const refresh = () => setRefreshKey((k) => k + 1)

  const byOrg = useMemo(() => {
    const agreements = partner ? getAgreementsForPartner(partner.id) : []
    const map = new Map<string, DataSharingAgreement[]>()
    for (const a of agreements) {
      map.set(a.orgId, [...(map.get(a.orgId) ?? []), a])
    }
    for (const list of map.values()) list.sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
    return map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partner, refreshKey])

  const histories = [...byOrg.values()]
  const activeHistories = histories.filter((h) => h[0].status === "active")
  const pendingHistories = histories.filter((h) => h[0].status === "pending")
  const endedHistories = histories.filter((h) => h[0].status === "declined" || h[0].status === "revoked" || h[0].status === "expired")

  const expiringSoonCount = activeHistories.filter((h) => {
    const expires = h[0].expires
    if (!expires) return false
    const days = daysUntil(expires)
    return days >= 0 && days <= RENEWABLE_WINDOW_DAYS
  }).length

  const consentedMembersCovered = activeHistories.reduce(
    (sum, h) => sum + getSegmentsForPartner(h[0].orgId).reduce((s, seg) => s + seg.memberCount, 0),
    0
  )

  function openRequestDialog(orgId: string | null = null) {
    setRequestOrgId(orgId)
    setRequestOpen(true)
  }

  function handleUseThisData(orgId: string) {
    selectOrganisation(orgId)
    router.push(`${basePath}/overview`)
  }

  if (loading) {
    return <PartnersLoadingSkeleton />
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          title="Data partners"
          subtitle="Banks and SACCOs that share aggregate data with you. They decide what you see and can stop sharing at any time."
        />
        {partner ? (
          <Button size="sm" onClick={() => openRequestDialog()}>
            <IconPlus className="size-4" />
            Request access
          </Button>
        ) : null}
      </div>

      {histories.length === 0 ? (
        <EmptyState
          icon={IconLock}
          title="No institutions linked yet"
          description="Request access to a bank or SACCO to start seeing their aggregate inclusion data."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Active agreements" value={String(activeHistories.length)} />
            <StatCard label="Pending requests" value={String(pendingHistories.length)} />
            <StatCard label="Expiring in 30 days" value={String(expiringSoonCount)} />
            <StatCard label="Consented members covered" value={formatCount(consentedMembersCovered)} caption="Aggregate" />
          </div>

          <Tabs defaultValue="active">
            <TabsList>
              <TabsTrigger value="active">Active ({activeHistories.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({pendingHistories.length})</TabsTrigger>
              <TabsTrigger value="ended">Ended ({endedHistories.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="mt-4">
              {activeHistories.length === 0 ? (
                <EmptyState icon={IconCircleCheck} title="No active agreements" description="Institutions that approve your request will appear here." />
              ) : (
                <div className="flex flex-col gap-3">
                  {activeHistories.map((history) => (
                    <ActiveAgreementCard
                      key={history[0].orgId}
                      history={history}
                      onUseThisData={() => handleUseThisData(history[0].orgId)}
                      onViewAgreement={() => setViewAgreement(history[0])}
                      onRenewed={refresh}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="pending" className="mt-4">
              {pendingHistories.length === 0 ? (
                <EmptyState icon={IconClock} title="No pending requests" description="Requests you send will show up here while institutions review them." />
              ) : (
                <div className="flex flex-col gap-3">
                  {pendingHistories.map((history) => (
                    <PendingAgreementCard key={history[0].orgId} agreement={history[0]} onWithdrawn={refresh} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="ended" className="mt-4">
              {endedHistories.length === 0 ? (
                <EmptyState icon={IconBan} title="No ended agreements" description="Declined, revoked or expired agreements will appear here." />
              ) : (
                <div className="flex flex-col gap-3">
                  {endedHistories.map((history) => (
                    <EndedAgreementCard
                      key={history[0].orgId}
                      agreement={history[0]}
                      onRequestAgain={() => openRequestDialog(history[0].orgId)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
        <IconLock className="mt-0.5 size-4 shrink-0" />
        <span>
          Groups under {PARTNER_MIN_GROUP_SIZE} members are hidden from every view. Every page you open is logged and
          visible to the institution that shared it with you.
        </span>
      </div>

      {partner ? (
        <RequestAccessDialog
          key={requestOrgId ?? "none"}
          open={requestOpen}
          onOpenChange={setRequestOpen}
          partnerId={partner.id}
          existingByOrg={byOrg}
          initialOrgId={requestOrgId}
          onRequested={refresh}
        />
      ) : null}

      <AgreementDetailsSheet agreement={viewAgreement} onOpenChange={(open) => !open && setViewAgreement(null)} />
    </div>
  )
}

function PartnersLoadingSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-8 w-56 rounded-lg" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

function ScopeChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
      {children}
    </span>
  )
}

function ScopeChips({ agreement }: { agreement: DataSharingAgreement }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <ScopeChip>Aggregate only</ScopeChip>
      {agreement.scopeAreas.map((area) => (
        <ScopeChip key={area}>{scopeAreaLabel(area)}</ScopeChip>
      ))}
    </div>
  )
}

function HistoryDisclosure({ past }: { past: DataSharingAgreement[] }) {
  const [expanded, setExpanded] = useState(false)
  if (past.length === 0) return null

  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-fit text-xs font-medium text-muted-foreground underline-offset-2 hover:underline"
      >
        {expanded ? "Hide" : "Show"} {past.length} earlier agreement{past.length === 1 ? "" : "s"}
      </button>
      {expanded ? (
        <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
          {past.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {a.start ?? a.requestedAt} → {a.expires ?? "—"}
              </span>
              <AgreementStatusBadge status={a.status} expires={a.expires} />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function ActiveAgreementCard({
  history,
  onUseThisData,
  onViewAgreement,
  onRenewed,
}: {
  history: DataSharingAgreement[]
  onUseThisData: () => void
  onViewAgreement: () => void
  onRenewed: () => void
}) {
  const current = history[0]
  const past = history.slice(1)
  const [renewOpen, setRenewOpen] = useState(false)

  const showRenew = current.expires != null && daysUntil(current.expires) >= 0 && daysUntil(current.expires) <= RENEWABLE_WINDOW_DAYS

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-foreground">{current.orgName}</p>
            <InstitutionTypeTag type={current.orgKind} />
          </div>
          <p className="text-xs text-muted-foreground">{current.purpose}</p>
        </div>
        <AgreementStatusBadge status={current.status} expires={current.expires} />
      </div>

      <ScopeChips agreement={current} />

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
        <span>Start: {current.start ?? "—"}</span>
        <span>Expires: {current.expires ?? "—"}</span>
        <span>
          Last data update:{" "}
          {current.lastAccessAt
            ? new Date(current.lastAccessAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
            : "Never"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <Button size="sm" onClick={onUseThisData}>
          Use this data
        </Button>
        <Button size="sm" variant="outline" onClick={onViewAgreement}>
          View agreement
        </Button>
        {showRenew ? (
          <Button size="sm" variant="outline" onClick={() => setRenewOpen(true)}>
            Renew
          </Button>
        ) : null}
      </div>

      <HistoryDisclosure past={past} />

      <RenewDialog
        open={renewOpen}
        onOpenChange={setRenewOpen}
        agreement={current}
        onRenewed={() => {
          setRenewOpen(false)
          onRenewed()
        }}
      />
    </div>
  )
}

function RenewDialog({
  open,
  onOpenChange,
  agreement,
  onRenewed,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  agreement: DataSharingAgreement
  onRenewed: () => void
}) {
  const [durationMonths, setDurationMonths] = useState<AgreementDurationMonths>(agreement.durationMonths)

  function handleRenew() {
    renewAgreement(agreement.id, durationMonths)
    toast.success(`Renewal sent — access to ${agreement.orgName}'s data continues.`)
    onRenewed()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
          <Button onClick={handleRenew}>Renew</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function PendingAgreementCard({ agreement, onWithdrawn }: { agreement: DataSharingAgreement; onWithdrawn: () => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  function handleWithdraw() {
    withdrawAgreement(agreement.id)
    toast.success(`Request to ${agreement.orgName} withdrawn.`)
    setConfirmOpen(false)
    onWithdrawn()
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-foreground">{agreement.orgName}</p>
            <InstitutionTypeTag type={agreement.orgKind} />
          </div>
          <p className="text-xs text-muted-foreground">{agreement.purpose}</p>
        </div>
        <AgreementStatusBadge status={agreement.status} expires={agreement.expires} />
      </div>

      <ScopeChips agreement={agreement} />

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
        <span>Sent: {agreement.requestedAt}</span>
        <span>Duration requested: {agreement.durationMonths} months</span>
        <span>Waiting for approval</span>
      </div>

      <div className="pt-1">
        <Button size="sm" variant="outline" onClick={() => setConfirmOpen(true)}>
          Withdraw
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Withdraw this request?"
        description={`${agreement.orgName} will no longer see your pending request. You can send a new one any time.`}
        confirmLabel="Withdraw request"
        confirmVariant="destructive"
        isPending={false}
        onConfirm={handleWithdraw}
      />
    </div>
  )
}

function EndedAgreementCard({ agreement, onRequestAgain }: { agreement: DataSharingAgreement; onRequestAgain: () => void }) {
  const endedLine =
    agreement.status === "expired"
      ? `Expired ${agreement.expires}`
      : agreement.status === "revoked"
        ? `Revoked ${agreement.expires ? `on ${agreement.expires}` : ""}`
        : `Declined ${agreement.requestedAt}`

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-foreground">{agreement.orgName}</p>
            <InstitutionTypeTag type={agreement.orgKind} />
          </div>
          <p className="text-xs text-muted-foreground">{agreement.purpose}</p>
        </div>
        <AgreementStatusBadge status={agreement.status} expires={agreement.expires} />
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
        <span>{endedLine}</span>
        {agreement.declineReason ? <span className="text-destructive">Reason: {agreement.declineReason}</span> : null}
      </div>

      <div className="pt-1">
        <Button size="sm" variant="outline" onClick={onRequestAgain}>
          Request again
        </Button>
      </div>
    </div>
  )
}

function AgreementDetailsSheet({
  agreement,
  onOpenChange,
}: {
  agreement: DataSharingAgreement | null
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Sheet open={agreement !== null} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{agreement?.orgName ?? "Agreement"}</SheetTitle>
          <SheetDescription>Full terms of this data-sharing agreement.</SheetDescription>
        </SheetHeader>
        {agreement ? (
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <InstitutionTypeTag type={agreement.orgKind} />
              <AgreementStatusBadge status={agreement.status} expires={agreement.expires} />
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">Purpose</span>
              <p className="text-foreground">{agreement.purpose}</p>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">Data scope</span>
              <ScopeChips agreement={agreement} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-xs font-medium text-muted-foreground">Requested</span>
                <p className="text-foreground">{agreement.requestedAt}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-muted-foreground">Duration</span>
                <p className="text-foreground">{agreement.durationMonths} months</p>
              </div>
              <div>
                <span className="text-xs font-medium text-muted-foreground">Start</span>
                <p className="text-foreground">{agreement.start ?? "—"}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-muted-foreground">Expires</span>
                <p className="text-foreground">{agreement.expires ?? "—"}</p>
              </div>
            </div>

            <div>
              <span className="text-xs font-medium text-muted-foreground">Last data update</span>
              <p className="text-foreground">
                {agreement.lastAccessAt
                  ? new Date(agreement.lastAccessAt).toLocaleString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Never"}
              </p>
            </div>

            {agreement.declineReason ? (
              <div>
                <span className="text-xs font-medium text-muted-foreground">Reason</span>
                <p className="text-destructive">{agreement.declineReason}</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

function RequestAccessDialog({
  open,
  onOpenChange,
  partnerId,
  existingByOrg,
  initialOrgId,
  onRequested,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  partnerId: string
  existingByOrg: Map<string, DataSharingAgreement[]>
  initialOrgId: string | null
  onRequested: () => void
}) {
  const orgs = getRequestableOrgs().filter((org) => {
    const current = existingByOrg.get(org.id)?.[0]
    return !current || (current.status !== "active" && current.status !== "pending")
  })

  const steps = ["Institution", "Purpose", "Scope", "Duration", "Review"]
  const [step, setStep] = useState(0)
  const [query, setQuery] = useState("")
  const [orgId, setOrgId] = useState<string>(initialOrgId ?? "")
  const [purposeCategory, setPurposeCategory] = useState(PURPOSE_CATEGORIES[0])
  const [purpose, setPurpose] = useState("")
  const [scopeAreas, setScopeAreas] = useState<DataScopeArea[]>([])
  const [durationMonths, setDurationMonths] = useState<AgreementDurationMonths>(6)

  const filteredOrgs = orgs.filter((o) => o.name.toLowerCase().includes(query.toLowerCase()))
  const selectedOrg = orgs.find((o) => o.id === orgId)

  function reset() {
    setStep(0)
    setQuery("")
    setOrgId(initialOrgId ?? "")
    setPurposeCategory(PURPOSE_CATEGORIES[0])
    setPurpose("")
    setScopeAreas([])
    setDurationMonths(6)
  }

  function toggleScope(area: DataScopeArea) {
    setScopeAreas((prev) => (prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]))
  }

  function handleNext() {
    if (step === 0 && !orgId) {
      toast.error("Choose an institution.")
      return
    }
    if (step === 1 && !purpose.trim()) {
      toast.error("Describe why you need this data.")
      return
    }
    if (step === 2 && scopeAreas.length === 0) {
      toast.error("Choose at least one data area.")
      return
    }
    setStep((s) => s + 1)
  }

  function handleSend() {
    if (!selectedOrg) return
    requestAccess({
      partnerId,
      orgId: selectedOrg.id,
      orgKind: selectedOrg.kind,
      orgName: selectedOrg.name,
      purpose: `${purposeCategory}: ${purpose.trim()}`,
      scopeAreas,
      durationMonths,
    })
    toast.success(`Request sent to ${selectedOrg.name}.`)
    onOpenChange(false)
    onRequested()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) reset()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request data access</DialogTitle>
        </DialogHeader>

        <Stepper steps={steps} currentIndex={step} />

        <div className="flex min-h-[220px] flex-col gap-4">
          {step === 0 ? (
            <div className="flex flex-col gap-3">
              <Label htmlFor="partner-org-search">Search institutions</Label>
              <div className="relative">
                <IconSearch className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="partner-org-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name…"
                  className="pl-8"
                />
              </div>
              {filteredOrgs.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {orgs.length === 0
                    ? "You already have an active or pending request with every institution."
                    : "No institution matches that search."}
                </p>
              ) : (
                <div className="flex max-h-56 flex-col gap-1 overflow-y-auto">
                  {filteredOrgs.map((org) => (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => setOrgId(org.id)}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                        orgId === org.id ? "border-primary bg-accent" : "border-border hover:bg-muted/50"
                      )}
                    >
                      <span className="font-medium text-foreground">{org.name}</span>
                      <InstitutionTypeTag type={org.kind} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {step === 1 ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Programme / purpose</Label>
                <Select value={purposeCategory} onValueChange={(v) => v && setPurposeCategory(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PURPOSE_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="request-purpose">Tell them more</Label>
                <textarea
                  id="request-purpose"
                  rows={3}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="What will this aggregate data be used for?"
                  className={cn(
                    "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  )}
                />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">Choose which aggregate data areas you need.</p>
              <div className="flex flex-col gap-2">
                {SCOPE_AREA_OPTIONS.map((opt) => (
                  <label key={opt.id} className="flex items-start gap-2 rounded-lg border border-border p-3 text-sm">
                    <Checkbox checked={scopeAreas.includes(opt.id)} onCheckedChange={() => toggleScope(opt.id)} className="mt-0.5" />
                    <span className="flex flex-col gap-0.5">
                      <span className="font-medium text-foreground">{opt.label}</span>
                      <span className="text-xs text-muted-foreground">{opt.description}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <IconLock className="size-3 shrink-0" />
                You will never see names or account numbers.
              </p>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="flex flex-col gap-1.5">
              <Label>Duration requested</Label>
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
          ) : null}

          {step === 4 && selectedOrg ? (
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between rounded-lg bg-muted/40 p-3">
                <p className="font-medium text-foreground">{selectedOrg.name}</p>
                <InstitutionTypeTag type={selectedOrg.kind} />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">Purpose</span>
                <p className="text-foreground">
                  {purposeCategory}: {purpose.trim()}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">Data scope</span>
                <div className="flex flex-wrap gap-1.5">
                  <ScopeChip>Aggregate only</ScopeChip>
                  {scopeAreas.map((a) => (
                    <ScopeChip key={a}>{scopeAreaLabel(a)}</ScopeChip>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">Duration</span>
                <p className="text-foreground">{durationMonths} months</p>
              </div>
            </div>
          ) : null}
        </div>

        <DialogFooter>
          {step > 0 ? (
            <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
          ) : (
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          )}
          {step < 4 ? (
            <Button onClick={handleNext} disabled={orgs.length === 0}>
              Next
            </Button>
          ) : (
            <Button onClick={handleSend}>Send request</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Internal mode: "Partners" (read-only) ──────────────────────────────────

function InternalSidePartnersPage({ organisation }: { organisation: { id: string; name: string } | null }) {
  const agreements = organisation ? getAgreementsForOrg(organisation.id) : []
  const active = agreements.filter((a) => a.status === "active" || a.status === "pending")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Partners" subtitle="External partners with access to this institution's aggregate data" />

      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
        Managed from Settings → Data sharing. This list is read-only, so your team can see who else has access.
      </div>

      {active.length === 0 ? (
        <EmptyState icon={IconHeartHandshake} title="No external partners yet" description="Partners approved in Settings → Data sharing will appear here." />
      ) : (
        <div className="flex flex-col gap-3">
          {active.map((a) => {
            const p = getPartnerById(a.partnerId)
            return (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">{p?.name ?? a.partnerId}</p>
                  <p className="text-xs text-muted-foreground">{a.purpose}</p>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  {a.expires ? <span>Expires {a.expires}</span> : null}
                  <AgreementStatusBadge status={a.status} expires={a.expires} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
