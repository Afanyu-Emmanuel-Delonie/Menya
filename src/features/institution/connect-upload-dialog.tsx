"use client"

import { useState } from "react"
import { toast } from "sonner"
import { IconLink, IconUpload } from "@tabler/icons-react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { dataSourceConfig } from "@/features/institution/config"
import type { InstitutionKind } from "@/types/registration"
import type { FeedSource } from "@/types/data-apis"

const validFeedSources: FeedSource[] = ["core_banking", "momo", "sacco_ledger", "group_records"]

export function ConnectUploadDialog({
  type,
  institutionId,
  institutionName,
  onDone,
}: {
  type: InstitutionKind
  institutionId: string
  institutionName: string
  onDone: () => void
}) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<"connect" | "upload">("connect")
  const [source, setSource] = useState<FeedSource | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const sources = dataSourceConfig[type].filter((s): s is typeof s & { id: FeedSource } =>
    validFeedSources.includes(s.id as FeedSource)
  )

  function reset() {
    setMode("connect")
    setSource(null)
    setFile(null)
    setSubmitting(false)
  }

  async function handleSubmit() {
    if (!source) {
      toast.error("Choose a data source first.")
      return
    }
    if (mode === "upload" && !file) {
      toast.error("Choose a file to upload.")
      return
    }

    setSubmitting(true)
    const records =
      mode === "connect"
        ? 1000 + Math.floor(Math.random() * 4000)
        : Math.max(50, Math.round((file?.size ?? 5000) / 40))

    const res = await fetch("/api/data-feeds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ institutionId, institutionName, source, records, mode }),
    })
    setSubmitting(false)

    if (!res.ok) {
      toast.error("Something went wrong. Try again.")
      return
    }

    toast.success(mode === "connect" ? "Data source connected." : "File uploaded and queued for scoring.")
    setOpen(false)
    reset()
    onDone()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <Button onClick={() => setOpen(true)}>Add data</Button>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add data</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <Select value={source ?? undefined} onValueChange={(v) => setSource(v as FeedSource)}>
            <SelectTrigger className="h-10 w-full">
              <SelectValue placeholder="Choose a source" />
            </SelectTrigger>
            <SelectContent>
              {sources.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Tabs value={mode} onValueChange={(v) => setMode(v as "connect" | "upload")}>
            <TabsList>
              <TabsTrigger value="connect">
                <IconLink className="size-4" />
                Connect
              </TabsTrigger>
              <TabsTrigger value="upload">
                <IconUpload className="size-4" />
                Upload a file
              </TabsTrigger>
            </TabsList>

            <TabsContent value="connect" className="pt-2">
              <p className="text-sm text-muted-foreground">
                {source
                  ? `Menya will pull updates on this schedule: ${sources.find((s) => s.id === source)?.schedule}.`
                  : "Menya pulls updates on a regular schedule once a source is connected."}
              </p>
            </TabsContent>

            <TabsContent value="upload" className="pt-2">
              <label className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-sm text-muted-foreground hover:bg-muted/40">
                <IconUpload className="size-5" />
                {file ? file.name : "CSV or XLSX, max 10 MB"}
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={handleSubmit} disabled={submitting}>
            {mode === "connect" ? "Connect" : "Upload"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
