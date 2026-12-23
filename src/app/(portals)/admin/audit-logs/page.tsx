import { StatCard } from "@/components/shared/stat-card"
import { AuditLogExplorer } from "@/components/tables/audit-log-explorer"
import { getAuditLogEntries } from "@/lib/data/audit-log"

export default function AdminAuditLogsPage() {
  const entries = getAuditLogEntries()

  const today = entries.filter((e) => e.time.startsWith("16 Nov 2026")).length
  const areaCount = new Set(entries.map((e) => e.area)).size
  const systemActions = entries.filter((e) => e.admin === "System").length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Audit Logs</h1>
        <p className="text-sm text-muted-foreground">
          Every admin and system action taken on the platform, for accountability and review
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total entries" value={entries.length.toLocaleString()} />
        <StatCard label="Today" value={String(today)} />
        <StatCard label="Areas touched" value={String(areaCount)} />
        <StatCard label="Automated (System)" value={String(systemActions)} />
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <AuditLogExplorer entries={entries} />
      </div>
    </div>
  )
}
