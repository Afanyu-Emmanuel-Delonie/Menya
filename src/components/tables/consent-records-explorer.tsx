"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { IconShieldQuestion, IconSearch } from "@tabler/icons-react"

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
import {
  ChannelTag,
  ConsentStatusBadge,
  ScopeTag,
} from "@/components/shared/consent-badges"
import type {
  ConsentChannel,
  ConsentRecord,
  ConsentRecordStatus,
  ConsentScope,
} from "@/types/consent-analytics"

const PAGE_SIZE = 10

export function ConsentRecordsExplorer({ records }: { records: ConsentRecord[] }) {
  const [search, setSearch] = useState("")
  const [scope, setScope] = useState("all")
  const [status, setStatus] = useState("all")
  const [channel, setChannel] = useState("all")
  const [pageIndex, setPageIndex] = useState(0)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return records
      .filter((r) => scope === "all" || r.scope === (scope as ConsentScope))
      .filter((r) => status === "all" || r.status === (status as ConsentRecordStatus))
      .filter((r) => channel === "all" || r.channel === (channel as ConsentChannel))
      .filter((r) => !query || r.institutionName.toLowerCase().includes(query) || r.id.toLowerCase().includes(query))
  }, [records, scope, status, channel, search])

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
            placeholder="Search by institution or record ID"
            className="h-10 pl-8"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              resetToFirstPage()
            }}
          />
        </div>
        <Select
          value={scope}
          onValueChange={(value) => {
            setScope(value ?? "all")
            resetToFirstPage()
          }}
        >
          <SelectTrigger className="h-10 w-44">
            <SelectValue placeholder="Scope" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All scopes</SelectItem>
            <SelectItem value="transaction_history">Transaction history</SelectItem>
            <SelectItem value="savings_balance">Savings balance</SelectItem>
            <SelectItem value="loan_history">Loan history</SelectItem>
            <SelectItem value="credit_score">Credit score access</SelectItem>
            <SelectItem value="identity_verification">Identity verification</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value ?? "all")
            resetToFirstPage()
          }}
        >
          <SelectTrigger className="h-10 w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="expiring_soon">Expiring soon</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="withdrawn">Withdrawn</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={channel}
          onValueChange={(value) => {
            setChannel(value ?? "all")
            resetToFirstPage()
          }}
        >
          <SelectTrigger className="h-10 w-32">
            <SelectValue placeholder="Channel" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All channels</SelectItem>
            <SelectItem value="app">App</SelectItem>
            <SelectItem value="ussd">USSD</SelectItem>
            <SelectItem value="agent">Agent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={IconShieldQuestion}
          title="No consent records match"
          description="Try a different search term, or clear a filter."
        />
      ) : (
        <>
          {/* Mobile cards */}
          <div className="flex flex-col divide-y divide-border md:hidden">
            {pageRows.map((record) => (
              <div key={record.id} className="flex flex-col gap-1.5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <Link href={record.institutionLink} className="font-medium text-foreground hover:underline">
                    {record.institutionName}
                  </Link>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">{record.id}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ScopeTag scope={record.scope} />
                  <span className="text-muted-foreground">·</span>
                  <ChannelTag channel={record.channel} />
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <ConsentStatusBadge status={record.status} />
                  <span className="text-xs text-muted-foreground">
                    {record.grantedAt} – {record.expiresAt}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>Record</TableHead>
                  <TableHead>Institution</TableHead>
                  <TableHead>Scope</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Granted</TableHead>
                  <TableHead>Expires</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">{record.id}</TableCell>
                    <TableCell>
                      <Link href={record.institutionLink} className="font-medium text-foreground hover:underline">
                        {record.institutionName}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <ScopeTag scope={record.scope} />
                    </TableCell>
                    <TableCell>
                      <ChannelTag channel={record.channel} />
                    </TableCell>
                    <TableCell>
                      <ConsentStatusBadge status={record.status} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{record.grantedAt}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{record.expiresAt}</TableCell>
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

      <p className="text-xs text-muted-foreground">
        Records show institution and scope only — never member identities or raw financial data.
      </p>
    </div>
  )
}
