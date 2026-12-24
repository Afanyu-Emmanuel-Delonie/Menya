"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { IconAlertTriangle, IconCircleCheck, IconClock, IconRefresh, IconSearch } from "@tabler/icons-react"
import { toast } from "sonner"

import { StatCard } from "@/components/shared/stat-card"
import { FeedSourceTag, FeedStatusBadge } from "@/components/shared/data-apis-badges"
import { DataFeedLogSheet } from "@/components/shared/data-feed-log-sheet"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ConnectUploadDialog } from "@/features/institution/connect-upload-dialog"
import { getDataFeeds } from "@/lib/data/data-apis"
import { durationBetween } from "@/lib/format"
import { useAuth } from "@/lib/auth/use-auth"
import type { DataFeedRun } from "@/types/data-apis"
import type { InstitutionKind } from "@/types/registration"

export function UploadsPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const router = useRouter()
  const [feeds, setFeeds] = useState<DataFeedRun[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selected, setSelected] = useState<DataFeedRun | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [retryingId, setRetryingId] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  function reload() {
    getDataFeeds().then((all) =>
      setFeeds(all.filter((f) => f.institutionId === user?.institutionId))
    )
  }

  useEffect(() => {
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.institutionId])

  const total = feeds.length
  const successful = feeds.filter((f) => f.status === "success").length
  const failed = feeds.filter((f) => f.status === "failed").length
  const delayed = feeds.filter((f) => f.status === "delayed").length
  const totalRecords = feeds.reduce((sum, f) => sum + f.records, 0)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return feeds
      .filter((f) => statusFilter === "all" || f.status === statusFilter)
      .filter((f) => !q || f.source.replace("_", " ").includes(q) || f.scheduledAt.toLowerCase().includes(q))
  }, [feeds, statusFilter, search])

  function handleRowClick(feed: DataFeedRun) {
    setSelected(feed)
    setSheetOpen(true)
  }

  function handleRetry(feed: DataFeedRun, e: React.MouseEvent) {
    e.stopPropagation()
    setRetryingId(feed.id)
    startTransition(async () => {
      const res = await fetch(`/api/data-feeds/${feed.id}/retry`, { method: "POST" })
      setRetryingId(null)
      if (!res.ok) {
        toast.error("Retry failed")
        return
      }
      toast.success("Feed re-queued successfully")
      router.refresh()
      reload()
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Data Uploads</h1>
          <p className="text-sm text-muted-foreground">
            Your own customer data, connected or uploaded for scoring. This doesn&apos;t include external
            profile lookups.
          </p>
        </div>
        {user?.institutionId ? (
          <ConnectUploadDialog
            type={type}
            institutionId={user.institutionId}
            institutionName={user.institutionName ?? ""}
            onDone={reload}
          />
        ) : null}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total runs"
          value={String(total)}
        />
        <StatCard
          label="Successful"
          value={String(successful)}
          caption={total ? `${Math.round((successful / total) * 100)}% success rate` : undefined}
        />
        <StatCard
          label="Failed / delayed"
          value={String(failed + delayed)}
          caption={failed + delayed > 0 ? "Needs attention" : "All clear"}
        />
        <StatCard
          label="Records uploaded"
          value={totalRecords.toLocaleString()}
          valueClassName="font-mono tabular-nums"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 p-4">
          <div className="relative max-w-xs flex-1">
            <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search uploads…"
              className="h-10 pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "all")}>
            <SelectTrigger className="h-10 w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="delayed">Delayed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-4 pt-0">
            <EmptyState
              icon={IconCircleCheck}
              title="No uploads match"
              description="Try adjusting the filters."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead>Source</TableHead>
                <TableHead>Scheduled</TableHead>
                <TableHead>Completed</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((feed) => (
                <TableRow
                  key={feed.id}
                  className="cursor-pointer"
                  onClick={() => handleRowClick(feed)}
                >
                  <TableCell>
                    <FeedSourceTag source={feed.source} />
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {feed.scheduledAt}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {feed.completedAt ?? "—"}
                  </TableCell>
                  <TableCell className="font-mono text-xs tabular-nums">
                    {durationBetween(feed.scheduledAt, feed.completedAt)}
                  </TableCell>
                  <TableCell className="font-mono text-sm tabular-nums">
                    {feed.records > 0 ? feed.records.toLocaleString() : "—"}
                  </TableCell>
                  <TableCell>
                    <FeedStatusBadge status={feed.status} />
                  </TableCell>
                  <TableCell>
                    {feed.status === "failed" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 gap-1.5"
                        disabled={retryingId === feed.id}
                        onClick={(e) => handleRetry(feed, e)}
                      >
                        <IconRefresh className={retryingId === feed.id ? "animate-spin size-3" : "size-3"} />
                        Retry
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Summary footer */}
        {filtered.length > 0 ? (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
            <span>{filtered.length} run{filtered.length !== 1 ? "s" : ""}</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <IconCircleCheck className="size-3.5 text-success" />
                {successful} successful
              </span>
              {delayed > 0 ? (
                <span className="flex items-center gap-1.5">
                  <IconClock className="size-3.5 text-warning" />
                  {delayed} delayed
                </span>
              ) : null}
              {failed > 0 ? (
                <span className="flex items-center gap-1.5">
                  <IconAlertTriangle className="size-3.5 text-destructive" />
                  {failed} failed
                </span>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <DataFeedLogSheet feed={selected} open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  )
}
