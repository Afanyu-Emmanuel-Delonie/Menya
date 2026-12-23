"use client"

import { useMemo, useState } from "react"
import { IconFileDescription, IconSearch } from "@tabler/icons-react"
import { cn } from "cn"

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
import { EmptyState } from "@/components/shared/empty-state"
import type { AuditLogEntry } from "@/lib/data/audit-log"

const PAGE_SIZE = 10

const resultToneClass: Record<AuditLogEntry["resultTone"], string> = {
  positive: "text-success",
  negative: "text-destructive",
  neutral: "text-muted-foreground",
}

export function AuditLogExplorer({ entries }: { entries: AuditLogEntry[] }) {
  const [search, setSearch] = useState("")
  const [area, setArea] = useState("all")
  const [admin, setAdmin] = useState("all")
  const [pageIndex, setPageIndex] = useState(0)

  const areas = useMemo(() => Array.from(new Set(entries.map((e) => e.area))).sort(), [entries])
  const admins = useMemo(() => Array.from(new Set(entries.map((e) => e.admin))).sort(), [entries])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return entries
      .filter((e) => area === "all" || e.area === area)
      .filter((e) => admin === "all" || e.admin === admin)
      .filter((e) => !query || e.action.toLowerCase().includes(query))
  }, [entries, area, admin, search])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePageIndex = Math.min(pageIndex, pageCount - 1)
  const pageRows = filtered.slice(safePageIndex * PAGE_SIZE, safePageIndex * PAGE_SIZE + PAGE_SIZE)

  function resetToFirstPage() {
    setPageIndex(0)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative max-w-xs flex-1">
          <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search actions"
            className="h-10 pl-8"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              resetToFirstPage()
            }}
          />
        </div>
        <Select
          value={area}
          onValueChange={(value) => {
            setArea(value ?? "all")
            resetToFirstPage()
          }}
        >
          <SelectTrigger className="h-10 w-44">
            <SelectValue placeholder="Area" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All areas</SelectItem>
            {areas.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={admin}
          onValueChange={(value) => {
            setAdmin(value ?? "all")
            resetToFirstPage()
          }}
        >
          <SelectTrigger className="h-10 w-40">
            <SelectValue placeholder="Admin" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Everyone</SelectItem>
            {admins.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={IconFileDescription}
          title="No activity matches"
          description="Try a different search term, or clear a filter."
        />
      ) : (
        <>
          {/* Mobile cards */}
          <div className="flex flex-col divide-y divide-border md:hidden">
            {pageRows.map((entry) => (
              <div key={entry.id} className="flex flex-col gap-1 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">{entry.admin}</span>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">{entry.time}</span>
                </div>
                <span className="text-sm text-muted-foreground">{entry.action}</span>
                <div className="mt-1 flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground">{entry.area}</span>
                  <span className="text-muted-foreground">·</span>
                  <span className={cn("font-medium", resultToneClass[entry.resultTone])}>{entry.result}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>Time</TableHead>
                  <TableHead>Admin</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-mono text-xs tabular-nums text-muted-foreground">
                      {entry.time}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{entry.admin}</TableCell>
                    <TableCell className="text-muted-foreground">{entry.action}</TableCell>
                    <TableCell className="text-muted-foreground">{entry.area}</TableCell>
                    <TableCell className={cn("font-medium", resultToneClass[entry.resultTone])}>
                      {entry.result}
                    </TableCell>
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
    </div>
  )
}
