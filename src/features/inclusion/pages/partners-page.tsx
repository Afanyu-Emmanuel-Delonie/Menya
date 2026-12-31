"use client"

import { useMemo, useState } from "react"
import { IconHeartHandshake } from "@tabler/icons-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AgreementStatusBadge } from "@/features/inclusion/agreement-status-badge"
import { useInclusionContext } from "@/features/inclusion/inclusion-context"
import {
  getAgreementsForOrg,
  getAgreementsForPartner,
  getPartnerById,
  getRequestableOrgs,
  requestAccess,
} from "@/lib/data/data-sharing"
import { cn } from "cn"
import type { AgreementDurationMonths, DataSharingAgreement, Partner } from "@/types/data-sharing"

export function PartnersPage() {
  const { mode, organisation, partner } = useInclusionContext()
  const [refreshKey, setRefreshKey] = useState(0)

  if (mode === "partner") {
    return <PartnerSidePartnersPage key={refreshKey} partner={partner} onChanged={() => setRefreshKey((k) => k + 1)} />
  }
  return <InternalSidePartnersPage organisation={organisation} />
}

// ─── Partner mode: "Data partners" ──────────────────────────────────────────

function PartnerSidePartnersPage({
  partner,
  onChanged,
}: {
  partner: Partner | null
  onChanged: () => void
}) {
  const [open, setOpen] = useState(false)

  const byOrg = useMemo(() => {
    const agreements = partner ? getAgreementsForPartner(partner.id) : []
    const map = new Map<string, DataSharingAgreement[]>()
    for (const a of agreements) {
      map.set(a.orgId, [...(map.get(a.orgId) ?? []), a])
    }
    for (const list of map.values()) list.sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
    return map
  }, [partner])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title="Data partners" subtitle="Institutions you have requested, or been granted, access to" />
        {partner ? (
          <Button size="sm" onClick={() => setOpen(true)}>
            Request access
          </Button>
        ) : null}
      </div>

      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
        Partners only ever see groups of 10 or more. Members&apos; names never leave the institution.
      </div>

      {byOrg.size === 0 ? (
        <EmptyState
          icon={IconHeartHandshake}
          title="No institutions linked yet"
          description="Request access to an institution to start seeing their aggregate inclusion data."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {[...byOrg.entries()].map(([orgId, history]) => (
            <OrgAgreementCard key={orgId} history={history} />
          ))}
        </div>
      )}

      {partner ? (
        <RequestAccessDialog
          open={open}
          onOpenChange={setOpen}
          partnerId={partner.id}
          existingByOrg={byOrg}
          onRequested={onChanged}
        />
      ) : null}
    </div>
  )
}

function OrgAgreementCard({ history }: { history: DataSharingAgreement[] }) {
  const [expanded, setExpanded] = useState(false)
  const current = history[0]
  const past = history.slice(1)

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{current.orgName}</p>
          <p className="text-xs text-muted-foreground">{current.purpose}</p>
        </div>
        <AgreementStatusBadge status={current.status} expires={current.expires} />
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
        <span>Scope: aggregate only</span>
        {current.start ? <span>Start: {current.start}</span> : null}
        {current.expires ? <span>Expires: {current.expires}</span> : null}
        {current.declineReason ? <span className="text-destructive">Reason: {current.declineReason}</span> : null}
      </div>
      {past.length > 0 ? (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="w-fit text-xs font-medium text-muted-foreground underline-offset-2 hover:underline"
        >
          {expanded ? "Hide" : "Show"} {past.length} earlier agreement{past.length === 1 ? "" : "s"}
        </button>
      ) : null}
      {expanded ? (
        <div className="flex flex-col gap-2 border-t border-border pt-3">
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

function RequestAccessDialog({
  open,
  onOpenChange,
  partnerId,
  existingByOrg,
  onRequested,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  partnerId: string
  existingByOrg: Map<string, DataSharingAgreement[]>
  onRequested: () => void
}) {
  const orgs = getRequestableOrgs().filter((org) => {
    const current = existingByOrg.get(org.id)?.[0]
    return !current || (current.status !== "active" && current.status !== "pending")
  })

  const [orgId, setOrgId] = useState<string>(orgs[0]?.id ?? "")
  const [purpose, setPurpose] = useState("")
  const [durationMonths, setDurationMonths] = useState<AgreementDurationMonths>(6)

  function reset() {
    setOrgId(orgs[0]?.id ?? "")
    setPurpose("")
    setDurationMonths(6)
  }

  function handleSubmit() {
    const org = orgs.find((o) => o.id === orgId)
    if (!org) {
      toast.error("Choose an institution.")
      return
    }
    if (!purpose.trim()) {
      toast.error("Describe why you need this data.")
      return
    }
    requestAccess({ partnerId, orgId: org.id, orgKind: org.kind, orgName: org.name, purpose: purpose.trim(), durationMonths })
    toast.success(`Request sent to ${org.name}.`)
    reset()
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request data access</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Institution</Label>
            {orgs.length === 0 ? (
              <p className="text-xs text-muted-foreground">You already have an active or pending request with every institution.</p>
            ) : (
              <Select value={orgId} onValueChange={(v) => v && setOrgId(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {orgs.map((org) => (
                    <SelectItem key={org.id} value={org.id}>
                      {org.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="request-purpose">Purpose</Label>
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
          <div className="flex flex-col gap-1.5">
            <Label>Duration requested</Label>
            <Select value={String(durationMonths)} onValueChange={(v) => setDurationMonths(Number(v) as AgreementDurationMonths)}>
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
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={handleSubmit} disabled={orgs.length === 0}>
            Send request
          </Button>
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
