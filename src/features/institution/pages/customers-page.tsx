"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { IconDownload, IconShieldCheck, IconUpload } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { EmptyState } from "@/components/shared/empty-state"
import { DataTable } from "@/components/tables/data-table"
import { CustomerConsentBadge } from "@/components/shared/consent-badges"
import { ConsentNeeded, RiskTag, ScoreBadge } from "@/components/shared/score-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { buildCustomerColumns, type SortKey } from "@/features/institution/customers-columns"
import { ConsentRequestSheet } from "@/features/institution/consent-request-sheet"
import { AssignOfficerDialog } from "@/features/institution/assign-officer-dialog"
import { institutionKindConfig } from "@/features/institution/config"
import { getCustomers } from "@/lib/data/institution-customers"
import { rwandaDistricts } from "@/lib/schemas/auth"
import { useAuth } from "@/lib/auth/use-auth"
import type { Customer, RiskLevel } from "@/types/customer"
import type { InstitutionKind } from "@/types/registration"

type TabKey = "all" | "consented" | "pending" | "declined" | "expiring"

const TAB_LABELS: Record<TabKey, string> = {
  all: "All",
  consented: "Consented",
  pending: "Pending",
  declined: "Declined/Withdrawn",
  expiring: "Expiring soon",
}

function isExpiringSoon(customer: Customer) {
  if (customer.consentStatus !== "active" || !customer.consentExpiresAt) return false
  const expiry = new Date(customer.consentExpiresAt).getTime()
  if (Number.isNaN(expiry)) return false
  const in30Days = Date.now() + 30 * 24 * 60 * 60 * 1000
  return expiry <= in30Days
}

function toCsv(customers: Customer[]) {
  const header = ["Masked ID", "Name", "District", "Credit score", "Repayment risk", "Best match"]
  const rows = customers.map((c) => [c.maskedId, c.name, c.district, c.inclusionScore, c.riskLevel, c.bestMatchProduct])
  return [header, ...rows].map((r) => r.join(",")).join("\n")
}

function downloadCsv(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function CustomersPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [customers, setCustomers] = useState<Customer[] | null>(null)
  const [search, setSearch] = useState("")
  const [riskFilter, setRiskFilter] = useState<RiskLevel | "any">("any")
  const [scoreFilter, setScoreFilter] = useState<"any" | "low" | "mid" | "high">("any")
  const [districtFilter, setDistrictFilter] = useState<string>("any")
  const [officerFilter, setOfficerFilter] = useState<string>("any")
  const [sourceFilter, setSourceFilter] = useState<"any" | "bank" | "momo" | "sacco_ledger" | "both">("any")
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)
  const [consentTargets, setConsentTargets] = useState<Customer[] | null>(null)
  const [assignTarget, setAssignTarget] = useState<Customer | null>(null)

  const isAdmin = user?.role === "admin"
  const people = institutionKindConfig[type].people
  const tab = (searchParams.get("tab") as TabKey) || "all"

  useEffect(() => {
    if (!user?.institutionId) {
      setCustomers([])
      return
    }
    setCustomers(getCustomers(user.institutionId, type))
  }, [user?.institutionId, type])

  const scoped = useMemo(() => {
    if (!customers) return []
    if (user?.role === "loan_officer") return customers.filter((c) => c.officerName === user.name)
    return customers
  }, [customers, user])

  const officerNames = useMemo(
    () => Array.from(new Set(scoped.map((c) => c.officerName).filter((n): n is string => !!n))),
    [scoped]
  )

  function setTab(next: TabKey) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", next)
    router.replace(`?${params.toString()}`, { scroll: false })
    setPage(1)
  }

  const tabCounts = useMemo(
    () => ({
      all: scoped.length,
      consented: scoped.filter((c) => c.consentStatus === "active").length,
      pending: scoped.filter((c) => c.consentStatus === "pending").length,
      declined: scoped.filter((c) => c.consentStatus === "declined" || c.consentStatus === "withdrawn").length,
      expiring: scoped.filter(isExpiringSoon).length,
    }),
    [scoped]
  )

  const tabFiltered = useMemo(() => {
    switch (tab) {
      case "consented":
        return scoped.filter((c) => c.consentStatus === "active")
      case "pending":
        return scoped.filter((c) => c.consentStatus === "pending")
      case "declined":
        return scoped.filter((c) => c.consentStatus === "declined" || c.consentStatus === "withdrawn")
      case "expiring":
        return scoped.filter(isExpiringSoon)
      default:
        return scoped
    }
  }, [scoped, tab])

  const filtersActive =
    !!search || riskFilter !== "any" || scoreFilter !== "any" || districtFilter !== "any" ||
    officerFilter !== "any" || sourceFilter !== "any"

  const filtered = useMemo(() => {
    return tabFiltered.filter((c) => {
      if (search && !(c.name.toLowerCase().includes(search.toLowerCase()) || c.maskedId.includes(search))) {
        return false
      }
      if (riskFilter !== "any" && c.riskLevel !== riskFilter) return false
      if (scoreFilter !== "any") {
        if (c.inclusionScore === null) return false
        if (scoreFilter === "low" && c.inclusionScore > 40) return false
        if (scoreFilter === "mid" && (c.inclusionScore <= 40 || c.inclusionScore > 70)) return false
        if (scoreFilter === "high" && c.inclusionScore <= 70) return false
      }
      if (districtFilter !== "any" && c.district !== districtFilter) return false
      if (officerFilter !== "any" && c.officerName !== officerFilter) return false
      if (sourceFilter !== "any") {
        if (sourceFilter === "both" && c.dataSources.length < 2) return false
        if (sourceFilter !== "both" && !c.dataSources.includes(sourceFilter)) return false
      }
      return true
    })
  }, [tabFiltered, search, riskFilter, scoreFilter, districtFilter, officerFilter, sourceFilter])

  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    const copy = [...filtered]
    copy.sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      let cmp: number
      if (av === null) cmp = 1
      else if (bv === null) cmp = -1
      else cmp = typeof av === "string" ? av.localeCompare(String(bv)) : (av as number) - (bv as number)
      return sortDir === "asc" ? cmp : -cmp
    })
    return copy
  }, [filtered, sortKey, sortDir])

  const pageSize = 10
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = sorted.slice((safePage - 1) * pageSize, safePage * pageSize)

  function handleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else {
      setSortKey(key)
      setSortDir("asc")
    }
  }

  function clearFilters() {
    setSearch("")
    setRiskFilter("any")
    setScoreFilter("any")
    setDistrictFilter("any")
    setOfficerFilter("any")
    setSourceFilter("any")
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleSelectAll() {
    setSelected((prev) => {
      const pageIds = pageItems.map((c) => c.id)
      const allSelected = pageIds.every((id) => prev.has(id))
      const next = new Set(prev)
      pageIds.forEach((id) => (allSelected ? next.delete(id) : next.add(id)))
      return next
    })
  }

  function handleAssignConfirm(officerName: string) {
    if (!assignTarget || !customers) return
    setCustomers(customers.map((c) => (c.id === assignTarget.id ? { ...c, officerName } : c)))
    toast.success(`${assignTarget.name} assigned to ${officerName}`)
    setAssignTarget(null)
  }

  function handleBulkAssign(officerName: string) {
    if (!customers) return
    setCustomers(customers.map((c) => (selected.has(c.id) ? { ...c, officerName } : c)))
    toast.success(`${selected.size} ${people.toLowerCase()} assigned to ${officerName}`)
    setSelected(new Set())
    setAssignTarget(null)
  }

  function handleExport() {
    const consented = scoped.filter((c) => c.consentStatus === "active")
    downloadCsv(toCsv(consented), `${type}-${people.toLowerCase()}.csv`)
    toast.success(`Exported ${consented.length} consented ${people.toLowerCase()}`)
  }

  if (customers === null) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    )
  }

  if (scoped.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={people}
          subtitle={`People who shared their data with ${user?.institutionName ?? "your institution"} through Menya`}
        />
        <EmptyState
          icon={IconShieldCheck}
          title={`No ${people.toLowerCase()} yet`}
          description={`Once data is uploaded and consent is requested, ${people.toLowerCase()} will show up here.`}
        />
        <div className="flex justify-center gap-3">
          <Button variant="outline" onClick={() => router.push(`/${type}/uploads`)}>
            <IconUpload className="size-4" />
            Upload data
          </Button>
          <Button onClick={() => router.push(`/${type}/consent`)}>
            <IconShieldCheck className="size-4" />
            Request consent
          </Button>
        </div>
      </div>
    )
  }

  const columns = buildCustomerColumns({
    type,
    isAdmin: !!isAdmin,
    sortKey,
    sortDir,
    onSort: handleSort,
    selected,
    onToggleSelect: toggleSelect,
    onToggleSelectAll: toggleSelectAll,
    allSelected: pageItems.length > 0 && pageItems.every((c) => selected.has(c.id)),
    onView: (c) => router.push(`/${type}/customers/${c.id}`),
    onAssign: (c) => setAssignTarget(c),
    onRequestConsent: (c) => setConsentTargets([c]),
    onStartApplication: (c) =>
      toast(`Starting a loan application for ${c.name}`, { description: "Applications are coming soon in this prototype." }),
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <PageHeader
          title={people}
          subtitle={`People who shared their data with ${user?.institutionName ?? "your institution"} through Menya`}
        />
        <div className="flex shrink-0 gap-2">
          {isAdmin ? (
            <Button variant="outline" onClick={handleExport}>
              <IconDownload className="size-4" />
              Export
            </Button>
          ) : null}
          <Button
            onClick={() => {
              const needsConsent = scoped.filter(
                (c) => c.consentStatus === "pending" || c.consentStatus === "declined"
              )
              if (needsConsent.length === 0) {
                toast(`Everyone is already consented, declined or withdrawn`)
                return
              }
              setConsentTargets(needsConsent)
            }}
          >
            <IconShieldCheck className="size-4" />
            Request consent
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button className="text-left" onClick={() => setTab("all")}>
          <StatCard label={`Total ${people.toLowerCase()}`} value={tabCounts.all.toLocaleString()} />
        </button>
        <button className="text-left" onClick={() => setTab("consented")}>
          <StatCard
            label="Active consent"
            value={`${tabCounts.consented} (${Math.round((tabCounts.consented / Math.max(1, tabCounts.all)) * 100)}%)`}
          />
        </button>
        <button className="text-left" onClick={() => setTab("pending")}>
          <StatCard label="Pending consent" value={tabCounts.pending.toLocaleString()} />
        </button>
        <button className="text-left" onClick={() => setTab("expiring")}>
          <StatCard
            label="Expiring in 30 days"
            value={tabCounts.expiring.toLocaleString()}
            valueClassName={tabCounts.expiring > 0 ? "text-warning" : undefined}
          />
        </button>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabKey)}>
        <TabsList>
          {(Object.keys(TAB_LABELS) as TabKey[]).map((key) => (
            <TabsTrigger key={key} value={key}>
              {TAB_LABELS[key]} ({tabCounts[key]})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search by name or ID"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          className="h-9 max-w-xs"
        />
        <Select value={riskFilter} onValueChange={(v) => setRiskFilter(v as RiskLevel | "any")}>
          <SelectTrigger className="!h-9 w-36"><SelectValue placeholder="Risk" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any risk</SelectItem>
            <SelectItem value="low">Low risk</SelectItem>
            <SelectItem value="medium">Medium risk</SelectItem>
            <SelectItem value="high">High risk</SelectItem>
          </SelectContent>
        </Select>
        <Select value={scoreFilter} onValueChange={(v) => setScoreFilter(v as typeof scoreFilter)}>
          <SelectTrigger className="!h-9 w-40"><SelectValue placeholder="Score" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any score</SelectItem>
            <SelectItem value="low">0–40</SelectItem>
            <SelectItem value="mid">41–70</SelectItem>
            <SelectItem value="high">71–100</SelectItem>
          </SelectContent>
        </Select>
        <Select value={districtFilter} onValueChange={(v) => setDistrictFilter(v ?? "any")}>
          <SelectTrigger className="!h-9 w-36"><SelectValue placeholder="District" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any district</SelectItem>
            {rwandaDistricts.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {isAdmin ? (
          <Select value={officerFilter} onValueChange={(v) => setOfficerFilter(v ?? "any")}>
            <SelectTrigger className="!h-9 w-40"><SelectValue placeholder="Officer" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any officer</SelectItem>
              {officerNames.map((n) => (
                <SelectItem key={n} value={n}>{n}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        <Select value={sourceFilter} onValueChange={(v) => setSourceFilter(v as typeof sourceFilter)}>
          <SelectTrigger className="!h-9 w-36"><SelectValue placeholder="Data source" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any source</SelectItem>
            <SelectItem value={type === "bank" ? "bank" : "sacco_ledger"}>
              {type === "bank" ? "Bank" : "SACCO ledger"}
            </SelectItem>
            <SelectItem value="momo">MoMo</SelectItem>
            <SelectItem value="both">Both</SelectItem>
          </SelectContent>
        </Select>
        {filtersActive ? (
          <Button variant="ghost" size="sm" onClick={clearFilters}>Reset</Button>
        ) : null}
      </div>

      {selected.size > 0 ? (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm">
          <span className="font-medium text-foreground">{selected.size} selected</span>
          {isAdmin ? (
            <Button variant="outline" size="sm" onClick={() => setAssignTarget({ id: "__bulk__" } as Customer)}>
              Assign officer
            </Button>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConsentTargets(scoped.filter((c) => selected.has(c.id)))}
          >
            Request consent
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              toast.success(`Reminder sent to ${selected.size} ${people.toLowerCase()}`)
              setSelected(new Set())
            }}
          >
            Send expiry reminder
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear</Button>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          icon={IconShieldCheck}
          title={`No ${people.toLowerCase()} match these filters`}
          description="Try a different search or clear your filters."
        />
      ) : (
        <>
          <div className="hidden sm:block">
            <DataTable columns={columns} data={pageItems} />
          </div>

          <div className="flex flex-col gap-2 sm:hidden">
            {pageItems.map((c) => (
              <button
                key={c.id}
                onClick={() => router.push(`/${type}/customers/${c.id}`)}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 text-left"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="truncate font-medium text-foreground">{c.name}</span>
                  <CustomerConsentBadge status={c.consentStatus} expiresAt={c.consentExpiresAt} />
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {c.inclusionScore !== null ? <ScoreBadge score={c.inclusionScore} /> : <ConsentNeeded />}
                  {c.riskLevel ? <RiskTag level={c.riskLevel} /> : null}
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Page {safePage} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <ConsentRequestSheet
        open={consentTargets !== null}
        onOpenChange={(open) => !open && setConsentTargets(null)}
        type={type}
        institutionId={user?.institutionId ?? ""}
        institutionName={user?.institutionName ?? "Your institution"}
        names={consentTargets?.map((c) => c.name) ?? []}
        onSent={() => setSelected(new Set())}
      />

      <AssignOfficerDialog
        open={assignTarget !== null}
        onOpenChange={(open) => !open && setAssignTarget(null)}
        officerNames={officerNames}
        onAssign={assignTarget?.id === "__bulk__" ? handleBulkAssign : handleAssignConfirm}
      />
    </div>
  )
}
