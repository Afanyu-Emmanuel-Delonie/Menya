import Link from "next/link"
import { IconShieldCheck } from "@tabler/icons-react"
import { cn } from "cn"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState } from "@/components/shared/empty-state"
import { ConsentStatusBadge, ScopeTag } from "@/components/shared/consent-badges"
import { StatCard } from "@/components/shared/stat-card"
import type { ConsentRecord } from "@/types/consent-analytics"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const NOW = new Date(2026, 10, 16)

function parseDate(value: string) {
  const [day, mon, year] = value.split(" ")
  return new Date(Number(year), MONTHS.indexOf(mon), Number(day))
}

function daysUntil(value: string) {
  return Math.round((parseDate(value).getTime() - NOW.getTime()) / 86400000)
}

export function ConsentCompliancePanel({ records }: { records: ConsentRecord[] }) {
  const tracked = records
    .filter((r) => r.status === "expiring_soon" || r.status === "expired")
    .map((r) => ({ record: r, days: daysUntil(r.expiresAt) }))
    .sort((a, b) => a.days - b.days)

  const expiredCount = tracked.filter((t) => t.record.status === "expired").length
  const within7 = tracked.filter((t) => t.record.status === "expiring_soon" && t.days <= 7).length
  const within30 = tracked.filter((t) => t.record.status === "expiring_soon").length

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Expired, needs renewal" value={String(expiredCount)} />
        <StatCard label="Expiring within 7 days" value={String(within7)} />
        <StatCard label="Expiring within 30 days" value={String(within30)} />
      </div>

      {tracked.length === 0 ? (
        <EmptyState
          icon={IconShieldCheck}
          title="Nothing needs attention"
          description="No consents are expired or expiring in the next 30 days."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead>Institution</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead className="text-right">Time left</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tracked.map(({ record, days }) => (
                <TableRow key={record.id}>
                  <TableCell>
                    <Link href={record.institutionLink} className="font-medium text-foreground hover:underline">
                      {record.institutionName}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <ScopeTag scope={record.scope} />
                  </TableCell>
                  <TableCell>
                    <ConsentStatusBadge status={record.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{record.expiresAt}</TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-mono text-xs font-medium tabular-nums",
                      days < 0 ? "text-destructive" : days <= 7 ? "text-warning" : "text-muted-foreground"
                    )}
                  >
                    {days < 0 ? `Expired ${Math.abs(days)}d ago` : `${days}d left`}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
