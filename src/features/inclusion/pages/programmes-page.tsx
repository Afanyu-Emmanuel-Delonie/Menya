"use client"

import { useState } from "react"
import { IconPlus, IconTargetArrow } from "@tabler/icons-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PageHeader } from "@/components/shared/page-header"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { StatusBadge } from "@/components/shared/status-badge"
import { DataScopeChip, SampleDataNote } from "@/features/inclusion/data-scope-chip"
import { formatCount } from "@/features/inclusion/format"
import { useInclusionContext } from "@/features/inclusion/inclusion-context"
import { OrgAccessBanner, useInclusionLocked } from "@/features/inclusion/org-access-banner"
import { addProgramme, getProgrammes } from "@/lib/data/inclusion"
import { cn } from "cn"
import type { Programme, ProgrammeStatus } from "@/types/inclusion"
import type { InstitutionKind } from "@/types/registration"

const statusTone = { planned: "info", active: "positive", completed: "neutral" } as const
const statusLabel: Record<ProgrammeStatus, string> = { planned: "Planned", active: "Active", completed: "Completed" }

export function ProgrammesPage() {
  const { organisation, permissions } = useInclusionContext()
  const locked = useInclusionLocked()
  const [refreshKey, setRefreshKey] = useState(0)
  const [open, setOpen] = useState(false)

  const programmes = organisation ? getProgrammes(organisation.id) : []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title="Programmes" subtitle="Structured interventions tied to a segment's needs" />
        <div className="flex items-center gap-2">
          {!locked ? <DataScopeChip /> : null}
          {permissions.canManageProgrammes && organisation ? (
            <Button size="sm" onClick={() => setOpen(true)}>
              <IconPlus className="size-4" />
              New programme
            </Button>
          ) : null}
        </div>
      </div>

      <OrgAccessBanner />

      {!locked ? (
        programmes.length === 0 ? (
          <EmptyState icon={IconTargetArrow} title="No programmes yet" description="Programmes you launch for a segment will appear here." />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" key={refreshKey}>
            {programmes.map((p) => (
              <ProgrammeCard key={p.id} programme={p} />
            ))}
          </div>
        )
      ) : null}

      {organisation ? (
        <NewProgrammeDialog
          open={open}
          onOpenChange={setOpen}
          orgId={organisation.id}
          orgKind={organisation.kind}
          onCreated={() => setRefreshKey((k) => k + 1)}
        />
      ) : null}
    </div>
  )
}

function ProgrammeCard({ programme }: { programme: Programme }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">{programme.name}</p>
        <StatusBadge label={statusLabel[programme.status]} tone={statusTone[programme.status]} />
      </div>
      <p className="text-xs text-muted-foreground">{programme.description}</p>
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/40 p-2 text-center">
        <div>
          <p className="font-mono text-sm font-semibold tabular-nums text-foreground">{formatCount(programme.enrolled)}</p>
          <p className="text-[11px] text-muted-foreground">Enrolled</p>
        </div>
        <div>
          <p className="font-mono text-sm font-semibold tabular-nums text-foreground">{programme.completionRatePct}%</p>
          <p className="text-[11px] text-muted-foreground">Completion</p>
        </div>
      </div>
      <SampleDataNote />
    </div>
  )
}

function NewProgrammeDialog({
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
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState<ProgrammeStatus>("planned")

  function reset() {
    setName("")
    setDescription("")
    setStatus("planned")
  }

  function handleCreate() {
    if (!name.trim()) {
      toast.error("Give the programme a name.")
      return
    }
    addProgramme(orgId, {
      orgKind,
      name: name.trim(),
      description: description.trim(),
      segmentIds: [],
      status,
      enrolled: 0,
      completionRatePct: 0,
      startDate: new Date().toISOString().slice(0, 10),
    })
    toast.success("Programme created.")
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
          <DialogTitle>New programme</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="programme-name">Name</Label>
            <Input id="programme-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="programme-description">Description</Label>
            <textarea
              id="programme-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={cn(
                "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              )}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as ProgrammeStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="planned">Planned</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={handleCreate}>Create programme</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
