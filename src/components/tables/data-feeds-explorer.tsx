"use client"

import { useCallback, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { flexRender, tableFeatures, useTable } from "@tanstack/react-table"
import { IconEye, IconInbox, IconDots, IconRotateClockwise } from "@tabler/icons-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { EmptyState } from "@/components/shared/empty-state"
import { DataFeedLogSheet } from "@/components/shared/data-feed-log-sheet"
import { FeedSourceTag, FeedStatusBadge } from "@/components/shared/data-apis-badges"
import { makeDataFeedsColumns } from "@/components/tables/data-feeds-columns"
import { durationBetween } from "@/lib/format"
import type { DataFeedRun, FeedSource, FeedStatus } from "@/types/data-apis"

const tableFeatureSet = tableFeatures({})
const PAGE_SIZE = 10

const sourceLabels: Record<FeedSource, string> = {
  core_banking: "Core banking",
  momo: "MoMo",
  sacco_ledger: "SACCO ledger",
  group_records: "Group records",
}

export function DataFeedsExplorer({ data }: { data: DataFeedRun[] }) {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<"all" | FeedStatus>("all")
  const [sourceFilter, setSourceFilter] = useState<"all" | FeedSource>("all")
  const [institutionFilter, setInstitutionFilter] = useState("all")
  const [activeFeed, setActiveFeed] = useState<DataFeedRun | null>(null)
  const [logOpen, setLogOpen] = useState(false)
  const [pageIndex, setPageIndex] = useState(0)

  const institutions = useMemo(
    () => Array.from(new Set(data.map((f) => f.institutionName))).sort(),
    [data]
  )

  const filtered = useMemo(
    () =>
      data
        .filter((f) => statusFilter === "all" || f.status === statusFilter)
        .filter((f) => sourceFilter === "all" || f.source === sourceFilter)
        .filter((f) => institutionFilter === "all" || f.institutionName === institutionFilter),
    [data, statusFilter, sourceFilter, institutionFilter]
  )

  const handleRetry = useCallback(
    async (feed: DataFeedRun) => {
      const response = await fetch(`/api/data-feeds/${feed.id}/retry`, { method: "POST" })
      if (!response.ok) {
        toast.error("Couldn't retry this upload")
        return
      }
      toast.success(`${feed.institutionName} upload retried`)
      router.refresh()
    },
    [router]
  )

  const handleViewLog = useCallback((feed: DataFeedRun) => {
    setActiveFeed(feed)
    setLogOpen(true)
  }, [])

  const columns = useMemo(
    () => makeDataFeedsColumns(handleViewLog, handleRetry),
    [handleViewLog, handleRetry]
  )

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePageIndex = Math.min(pageIndex, pageCount - 1)
  const pageRows = filtered.slice(safePageIndex * PAGE_SIZE, safePageIndex * PAGE_SIZE + PAGE_SIZE)

  const table = useTable({
    features: tableFeatureSet,
    columns,
    data: pageRows,
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v as typeof statusFilter)
            setPageIndex(0)
          }}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="delayed">Delayed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={sourceFilter}
          onValueChange={(v) => {
            setSourceFilter(v as typeof sourceFilter)
            setPageIndex(0)
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Source" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All sources</SelectItem>
            {Object.entries(sourceLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={institutionFilter}
          onValueChange={(v) => {
            setInstitutionFilter(v ?? "all")
            setPageIndex(0)
          }}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Institution" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All institutions</SelectItem>
            {institutions.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={IconInbox}
          title="No upload runs match"
          description="Try clearing the status, source or institution filters."
        />
      ) : (
        <>
          {/* Mobile cards */}
          <div className="flex flex-col divide-y divide-border md:hidden">
            {pageRows.map((feed) => (
              <div key={feed.id} className="flex flex-col gap-1.5 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-foreground">{feed.institutionName}</span>
                    <FeedSourceTag source={feed.source} />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                      <IconDots />
                      <span className="sr-only">Actions</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleViewLog(feed)}>
                        <IconEye />
                        View log
                      </DropdownMenuItem>
                      {feed.status !== "success" ? (
                        <DropdownMenuItem onClick={() => handleRetry(feed)}>
                          <IconRotateClockwise />
                          Retry
                        </DropdownMenuItem>
                      ) : null}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FeedStatusBadge status={feed.status} />
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {feed.records.toLocaleString()} records · {durationBetween(feed.scheduledAt, feed.completedAt)}
                  </span>
                </div>
                <div className="flex flex-col font-mono text-xs text-muted-foreground">
                  <span>{feed.scheduledAt}</span>
                  <span>{feed.completedAt ?? "Not completed"}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="bg-muted/40 hover:bg-muted/40">
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getAllCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Showing {safePageIndex * PAGE_SIZE + 1}–
              {Math.min(filtered.length, (safePageIndex + 1) * PAGE_SIZE)} of {filtered.length}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safePageIndex === 0}
                onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={safePageIndex >= pageCount - 1}
                onClick={() => setPageIndex((p) => Math.min(pageCount - 1, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <DataFeedLogSheet feed={activeFeed} open={logOpen} onOpenChange={setLogOpen} />
    </div>
  )
}
