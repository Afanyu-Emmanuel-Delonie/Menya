"use client"

import { useState } from "react"
import { IconCircleCheck } from "@tabler/icons-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AlertSeverityBadge, AlertStatusBadge, CategoryTag } from "@/components/shared/alert-badges"
import { EmptyState } from "@/components/shared/empty-state"
import type { PlatformAlert } from "@/types/alert"

const PAGE_SIZE = 10

export function AlertsTable({
  alerts,
  onChanged,
}: {
  alerts: PlatformAlert[]
  onChanged: () => void
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [pageIndex, setPageIndex] = useState(0)

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll() {
    setSelected((prev) => (prev.size === alerts.length ? new Set() : new Set(alerts.map((a) => a.id))))
  }

  async function bulkAction(action: "acknowledge" | "resolve") {
    const ids = Array.from(selected)
    await Promise.all(ids.map((id) => fetch(`/api/alerts/${id}/${action}`, { method: "POST" })))
    toast.success(
      `${ids.length} alert${ids.length === 1 ? "" : "s"} ${
        action === "acknowledge" ? "acknowledged" : "resolved"
      }`
    )
    setSelected(new Set())
    onChanged()
  }

  const pageCount = Math.max(1, Math.ceil(alerts.length / PAGE_SIZE))
  const safePageIndex = Math.min(pageIndex, pageCount - 1)
  const pageRows = alerts.slice(safePageIndex * PAGE_SIZE, safePageIndex * PAGE_SIZE + PAGE_SIZE)

  if (alerts.length === 0) {
    return (
      <EmptyState
        icon={IconCircleCheck}
        title="All clear — no open alerts"
        description="Nothing matches these filters right now."
      />
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {selected.size > 0 ? (
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm">
          <span>{selected.size} selected</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => bulkAction("acknowledge")}>
              Acknowledge
            </Button>
            <Button size="sm" variant="outline" onClick={() => bulkAction("resolve")}>
              Resolve
            </Button>
          </div>
        </div>
      ) : null}

      {/* Mobile cards */}
      <div className="flex flex-col divide-y divide-border md:hidden">
        {pageRows.map((alert) => (
          <label key={alert.id} className="flex items-start gap-3 py-3">
            <Checkbox
              className="mt-0.5"
              checked={selected.has(alert.id)}
              onCheckedChange={() => toggle(alert.id)}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium text-foreground">{alert.title}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{alert.triggeredAt}</span>
              </div>
              <CategoryTag category={alert.category} />
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <AlertSeverityBadge severity={alert.severity} />
                <AlertStatusBadge status={alert.status} />
              </div>
            </div>
          </label>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-8">
                <Checkbox checked={selected.size === alerts.length} onCheckedChange={toggleAll} />
              </TableHead>
              <TableHead>Alert</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Triggered</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((alert) => (
              <TableRow key={alert.id}>
                <TableCell>
                  <Checkbox checked={selected.has(alert.id)} onCheckedChange={() => toggle(alert.id)} />
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium text-foreground">{alert.title}</span>
                    <CategoryTag category={alert.category} />
                  </div>
                </TableCell>
                <TableCell>
                  <AlertSeverityBadge severity={alert.severity} />
                </TableCell>
                <TableCell>
                  <AlertStatusBadge status={alert.status} />
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{alert.triggeredAt}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Showing {safePageIndex * PAGE_SIZE + 1}–
          {Math.min(alerts.length, (safePageIndex + 1) * PAGE_SIZE)} of {alerts.length}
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
    </div>
  )
}
