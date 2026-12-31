"use client"

import { useState } from "react"
import { IconInboxOff, IconLock } from "@tabler/icons-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AgreementStatusBadge } from "@/features/inclusion/agreement-status-badge"
import { cn } from "cn"
import {
  approveAgreement,
  declineAgreement,
  getAccessLogForOrg,
  getAgreementsForOrg,
  getPartnerById,
  renewAgreement,
  revokeAgreement,
} from "@/lib/data/data-sharing"
import { getProgrammes } from "@/lib/data/inclusion"
import type { AgreementDurationMonths, DataSharingAgreement } from "@/types/data-sharing"

export function DataSharingTab({ orgId }: { orgId: string }) {
  const [refreshKey, setRefreshKey] = useState(0)
  const refresh = () => setRefreshKey((k) => k + 1)

  const agreements = getAgreementsForOrg(orgId)
  const pending = agreements.filter((a) => a.status === "pending")
  const active = agreements.filter((a) => a.status === "active")
  const accessLog = getAccessLogForOrg(orgId)
  const programmes = getProgrammes(orgId)

  return (
    <div className="flex flex-col gap-4" key={refreshKey}>
      <div className="flex items-start gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
        <IconLock className="mt-0.5 size-4 shrink-0" />
        Partners only ever see groups of 10 or more. Members&apos; names never leave your institution.
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold text-foreground">Incoming requests</h3>
          <p className="text-xs text-muted-foreground">Partners asking to share this institution&apos;s aggregate data.</p>
        </div>
        {pending.length === 0 ? (
          <EmptyState icon={IconLock} title="No pending requests" description="New requests from Data Partners will appear here." />
        ) : (
          <div className="flex flex-col gap-3">
            {pending.map((a) => (
              <IncomingRequestRow key={a.id} agreement={a} programmes={programmes} onDone={refresh} />
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold text-foreground">Active agreements</h3>
          <p className="text-xs text-muted-foreground">Partners currently sharing this institution&apos;s aggregate data.</p>
        </div>
        {active.length === 0 ? (
          <EmptyState icon={IconLock} title="No active agreements" description="Approved partners will appear here." />
        ) : (
          <div className="flex flex-col gap-3">
            {active.map((a) => (
              <ActiveAgreementRow key={a.id} agreement={a} onDone={refresh} />
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold text-foreground">Access log</h3>
          <p className="text-xs text-muted-foreground">Who at a partner viewed which page, and when.</p>
        </div>
        {accessLog.length === 0 ? (
          <EmptyState icon={IconInboxOff} title="No access yet" description="Partner activity will be logged here." />
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {accessLog.map((entry) => {
              const partner = getPartnerById(entry.partnerId)
              return (
                <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="text-foreground">
                    {entry.userName} <span className="text-muted-foreground">({partner?.name ?? entry.partnerId})</span>
                  </span>
                  <span className="text-xs text-muted-foreground">viewed {entry.page}</span>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {new Date(entry.at).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

function IncomingRequestRow({
  agreement,
  programmes,
  onDone,
}: {
  agreement: DataSharingAgreement
  programmes: { id: string; name: string }[]
  onDone: () => void
}) {
  const partner = getPartnerById(agreement.partnerId)
  const [approveOpen, setApproveOpen] = useState(false)
  const [declineOpen, setDeclineOpen] = useState(false)

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {partner?.name ?? agreement.partnerId} <span className="font-normal text-muted-foreground">· {partner?.type === "government" ? "Government" : "NGO"}</span>
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{agreement.purpose}</p>
        </div>
        <AgreementStatusBadge status={agreement.status} expires={agreement.expires} />
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
        <span>Requested scope: aggregate only</span>
        <span>Duration requested: {agreement.durationMonths} months</span>
        <span>Requested: {agreement.requestedAt}</span>
      </div>
      <div className="flex gap-2 pt-1">
        <Button size="sm" onClick={() => setApproveOpen(true)}>
          Approve
        </Button>
        <Button size="sm" variant="outline" onClick={() => setDeclineOpen(true)}>
          Decline
        </Button>
      </div>

      <ApproveDialog
        open={approveOpen}
        onOpenChange={setApproveOpen}
        agreement={agreement}
        programmes={programmes}
        onDone={onDone}
      />
      <DeclineDialog open={declineOpen} onOpenChange={setDeclineOpen} agreement={agreement} onDone={onDone} />
    </div>
  )
}

function ApproveDialog({
  open,
  onOpenChange,
  agreement,
  programmes,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  agreement: DataSharingAgreement
  programmes: { id: string; name: string }[]
  onDone: () => void
}) {
  const [selected, setSelected] = useState<string[]>([])
  const [durationMonths, setDurationMonths] = useState<AgreementDurationMonths>(agreement.durationMonths)

  function toggle(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function handleApprove() {
    approveAgreement(agreement.id, { programmeIds: selected, durationMonths })
    toast.success("Request approved. The partner now has access.")
    onOpenChange(false)
    onDone()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Approve data sharing request</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Scope is always aggregate only. Choose which programmes this partner can see, and for how long.
          </p>
          <div className="flex flex-col gap-1.5">
            <Label>Programmes</Label>
            {programmes.length === 0 ? (
              <p className="text-xs text-muted-foreground">No programmes yet — this partner will only see overall segment aggregates.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {programmes.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm text-foreground">
                    <Checkbox checked={selected.includes(p.id)} onCheckedChange={() => toggle(p.id)} />
                    {p.name}
                  </label>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Duration</Label>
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
          <Button onClick={handleApprove}>Approve</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DeclineDialog({
  open,
  onOpenChange,
  agreement,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  agreement: DataSharingAgreement
  onDone: () => void
}) {
  const [reason, setReason] = useState("")

  function handleDecline() {
    if (!reason.trim()) {
      toast.error("Give a reason the partner will see.")
      return
    }
    declineAgreement(agreement.id, reason.trim())
    toast.success("Request declined.")
    setReason("")
    onOpenChange(false)
    onDone()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) setReason("")
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Decline request</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="decline-reason">Reason (shown to the partner)</Label>
          <textarea
            id="decline-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={cn(
              "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            )}
          />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button variant="destructive" onClick={handleDecline}>
            Decline
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ActiveAgreementRow({ agreement, onDone }: { agreement: DataSharingAgreement; onDone: () => void }) {
  const partner = getPartnerById(agreement.partnerId)
  const [renewOpen, setRenewOpen] = useState(false)
  const [revokeOpen, setRevokeOpen] = useState(false)
  const [renewDuration, setRenewDuration] = useState<AgreementDurationMonths>(agreement.durationMonths)

  function handleRenew() {
    renewAgreement(agreement.id, renewDuration)
    toast.success("Agreement renewed.")
    setRenewOpen(false)
    onDone()
  }

  function handleRevoke() {
    revokeAgreement(agreement.id)
    toast.success("Access revoked.")
    setRevokeOpen(false)
    onDone()
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{partner?.name ?? agreement.partnerId}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{agreement.purpose}</p>
        </div>
        <AgreementStatusBadge status={agreement.status} expires={agreement.expires} />
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
        <span>Scope: aggregate only</span>
        <span>Start: {agreement.start}</span>
        <span>Expires: {agreement.expires}</span>
        <span>Last access: {agreement.lastAccessAt ? new Date(agreement.lastAccessAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "Never"}</span>
      </div>
      <div className="flex gap-2 pt-1">
        <Button size="sm" variant="outline" onClick={() => setRenewOpen(true)}>
          Renew
        </Button>
        <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={() => setRevokeOpen(true)}>
          Revoke
        </Button>
      </div>

      <Dialog open={renewOpen} onOpenChange={setRenewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renew agreement</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label>New duration</Label>
            <Select value={String(renewDuration)} onValueChange={(v) => setRenewDuration(Number(v) as AgreementDurationMonths)}>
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

      <ConfirmDialog
        open={revokeOpen}
        onOpenChange={setRevokeOpen}
        title="Revoke access?"
        description={`${partner?.name ?? "This partner"} will immediately lose access to this institution's data.`}
        confirmLabel="Revoke access"
        confirmVariant="destructive"
        isPending={false}
        onConfirm={handleRevoke}
      />
    </div>
  )
}
