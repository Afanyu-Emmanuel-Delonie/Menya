"use client"

import { useState } from "react"
import { IconPlus, IconSpeakerphone } from "@tabler/icons-react"
import { toast } from "sonner"

import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DataScopeChip, SampleDataNote } from "@/features/inclusion/data-scope-chip"
import { useInclusionContext } from "@/features/inclusion/inclusion-context"
import { OrgAccessBanner, useInclusionLocked } from "@/features/inclusion/org-access-banner"
import { addOutreachActivity, getOutreachActivities } from "@/lib/data/inclusion"
import type { OutreachActivity, OutreachChannel } from "@/types/inclusion"
import type { InstitutionKind } from "@/types/registration"

const channelLabel: Record<OutreachChannel, string> = {
  field_visit: "Field visit",
  radio: "Radio",
  sms: "SMS",
  community_event: "Community event",
}

export function OutreachPage() {
  const { organisation, permissions } = useInclusionContext()
  const locked = useInclusionLocked()
  const [refreshKey, setRefreshKey] = useState(0)
  const [open, setOpen] = useState(false)

  const activities = organisation ? getOutreachActivities(organisation.id) : []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title="Outreach" subtitle="Field visits, broadcasts and events that bring members in" />
        <div className="flex items-center gap-2">
          {!locked ? <DataScopeChip /> : null}
          {permissions.canManageProgrammes && organisation ? (
            <Button size="sm" onClick={() => setOpen(true)}>
              <IconPlus className="size-4" />
              Log activity
            </Button>
          ) : null}
        </div>
      </div>

      <OrgAccessBanner />

      {!locked ? (
        activities.length === 0 ? (
          <EmptyState icon={IconSpeakerphone} title="No outreach activity logged yet" description="Field visits, radio spots and events will appear here." />
        ) : (
          <div className="flex flex-col gap-2" key={refreshKey}>
            {activities.map((a) => (
              <ActivityRow key={a.id} activity={a} />
            ))}
          </div>
        )
      ) : null}

      {organisation ? (
        <NewActivityDialog open={open} onOpenChange={setOpen} orgId={organisation.id} orgKind={organisation.kind} onCreated={() => setRefreshKey((k) => k + 1)} />
      ) : null}
    </div>
  )
}

function ActivityRow({ activity: a }: { activity: OutreachActivity }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-foreground">{a.title}</p>
          <StatusBadge label={channelLabel[a.channel]} tone="info" />
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {a.district} · {a.date}
        </p>
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>
          <span className="font-mono font-semibold tabular-nums text-foreground">{a.reached.toLocaleString()}</span> reached
        </span>
        <SampleDataNote />
      </div>
    </div>
  )
}

function NewActivityDialog({
  open,
  onOpenChange,
  orgId,
  orgKind,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  orgId: string
  orgKind: InstitutionKind
  onCreated: () => void
}) {
  const [title, setTitle] = useState("")
  const [district, setDistrict] = useState("")
  const [channel, setChannel] = useState<OutreachChannel>("field_visit")

  function reset() {
    setTitle("")
    setDistrict("")
    setChannel("field_visit")
  }

  function handleCreate() {
    if (!title.trim() || !district.trim()) {
      toast.error("Give the activity a title and district.")
      return
    }
    addOutreachActivity(orgId, {
      orgKind,
      title: title.trim(),
      channel,
      district: district.trim(),
      date: new Date().toISOString().slice(0, 10),
      reached: 0,
    })
    toast.success("Outreach activity logged.")
    reset()
    onOpenChange(false)
    onCreated()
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
          <DialogTitle>Log outreach activity</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="activity-title">Title</Label>
            <Input id="activity-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="activity-district">District</Label>
            <Input id="activity-district" value={district} onChange={(e) => setDistrict(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Channel</Label>
            <Select value={channel} onValueChange={(v) => setChannel(v as OutreachChannel)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="field_visit">Field visit</SelectItem>
                <SelectItem value="radio">Radio</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
                <SelectItem value="community_event">Community event</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={handleCreate}>Log activity</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
