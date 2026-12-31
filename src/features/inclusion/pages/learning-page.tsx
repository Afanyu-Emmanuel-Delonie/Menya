"use client"

import { useState } from "react"
import { IconPlus, IconSchool } from "@tabler/icons-react"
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
import { addLearningModule, getLearningModules } from "@/lib/data/inclusion"
import type { LearningFormat, LearningModule } from "@/types/inclusion"
import type { InstitutionKind } from "@/types/registration"

const formatLabel: Record<LearningFormat, string> = { video: "Video", workshop: "Workshop", sms_course: "SMS course" }

export function LearningPage() {
  const { organisation, permissions } = useInclusionContext()
  const locked = useInclusionLocked()
  const [refreshKey, setRefreshKey] = useState(0)
  const [open, setOpen] = useState(false)

  const modules = organisation ? getLearningModules(organisation.id) : []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title="Learning" subtitle="Financial-literacy content and how well it's working" />
        <div className="flex items-center gap-2">
          {!locked ? <DataScopeChip /> : null}
          {permissions.canManageProgrammes && organisation ? (
            <Button size="sm" onClick={() => setOpen(true)}>
              <IconPlus className="size-4" />
              New module
            </Button>
          ) : null}
        </div>
      </div>

      <OrgAccessBanner />

      {!locked ? (
        modules.length === 0 ? (
          <EmptyState icon={IconSchool} title="No learning modules yet" description="Content you publish for members will appear here." />
        ) : (
          <div className="flex flex-col gap-2" key={refreshKey}>
            {modules.map((m) => (
              <ModuleRow key={m.id} module={m} />
            ))}
          </div>
        )
      ) : null}

      {organisation ? (
        <NewModuleDialog open={open} onOpenChange={setOpen} orgId={organisation.id} orgKind={organisation.kind} onCreated={() => setRefreshKey((k) => k + 1)} />
      ) : null}
    </div>
  )
}

function ModuleRow({ module: m }: { module: LearningModule }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-foreground">{m.title}</p>
          <StatusBadge label={formatLabel[m.format]} tone="info" />
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{m.topic}</p>
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>
          <span className="font-mono font-semibold tabular-nums text-foreground">{m.completions.toLocaleString()}</span> completions
        </span>
        <span>
          <span className="font-mono font-semibold tabular-nums text-success">+{m.avgScoreImprovementPct}%</span> avg score
        </span>
        <SampleDataNote />
      </div>
    </div>
  )
}

function NewModuleDialog({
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
  const [topic, setTopic] = useState("")
  const [format, setFormat] = useState<LearningFormat>("video")

  function reset() {
    setTitle("")
    setTopic("")
    setFormat("video")
  }

  function handleCreate() {
    if (!title.trim() || !topic.trim()) {
      toast.error("Give the module a title and topic.")
      return
    }
    addLearningModule(orgId, { orgKind, title: title.trim(), topic: topic.trim(), format, completions: 0, avgScoreImprovementPct: 0 })
    toast.success("Learning module created.")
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
          <DialogTitle>New learning module</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="module-title">Title</Label>
            <Input id="module-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="module-topic">Topic</Label>
            <Input id="module-topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Savings habits" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as LearningFormat)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="video">Video</SelectItem>
                <SelectItem value="workshop">Workshop</SelectItem>
                <SelectItem value="sms_course">SMS course</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={handleCreate}>Create module</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
