"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { IconFileText } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { EmptyState } from "@/components/shared/empty-state"
import { DataTable } from "@/components/tables/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { buildApplicationColumns } from "@/features/institution/applications-columns"
import { institutionKindConfig } from "@/features/institution/config"
import { getApplications } from "@/lib/data/institution-customers"
import { setApplicationDecision } from "@/lib/data/application-decisions"
import { can } from "@/lib/roles"
import { useAuth } from "@/lib/auth/use-auth"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import type { CustomerApplicationStatus, LoanApplication } from "@/types/customer"
import type { InstitutionKind } from "@/types/registration"

type TabKey = "all" | "submitted" | "in_review" | "approved" | "declined"

const TAB_LABELS: Record<TabKey, string> = {
  all: "All",
  submitted: "Submitted",
  in_review: "In review",
  approved: "Approved",
  declined: "Declined",
}

export function ApplicationsPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [applications, setApplications] = useState<LoanApplication[] | null>(null)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [pendingDecision, setPendingDecision] = useState<{
    application: LoanApplication
    status: "approved" | "declined"
  } | null>(null)

  const people = institutionKindConfig[type].people
  const isAdmin = user?.role === "admin"
  const canDecide = user ? can(user.role as InstitutionRole, "decisions", "approve") : false
  const tab = (searchParams.get("tab") as TabKey) || "all"

  function load() {
    if (!user?.institutionId) {
      setApplications([])
      return
    }
    setApplications(getApplications(user.institutionId, type))
  }

  useEffect(() => {
    load()
    setPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.institutionId, type])

  const scoped = useMemo(() => {
    if (!applications) return []
    if (user?.role === "loan_officer") return applications.filter((a) => a.officerName === user.name)
    return applications
  }, [applications, user])

  const counts = useMemo(
    () => ({
      all: scoped.length,
      submitted: scoped.filter((a) => a.status === "submitted").length,
      in_review: scoped.filter((a) => a.status === "in_review").length,
      approved: scoped.filter((a) => a.status === "approved").length,
      declined: scoped.filter((a) => a.status === "declined").length,
    }),
    [scoped]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return scoped
      .filter((a) => tab === "all" || a.status === tab)
      .filter((a) => !q || a.customerName.toLowerCase().includes(q))
  }, [scoped, tab, search])

  const pageSize = 10
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  function handleDecide(application: LoanApplication, status: "approved" | "declined") {
    setPendingDecision({ application, status })
  }

  function confirmDecision() {
    if (!pendingDecision || !user?.institutionId) return
    const { application, status } = pendingDecision
    setApplicationDecision(user.institutionId, application.id, status as CustomerApplicationStatus)
    setPendingDecision(null)
    toast.success(`${application.customerName}'s application was ${status}.`)
    load()
  }

  const columns = buildApplicationColumns({ type, canDecide, isAdmin, onDecide: handleDecide })

  if (applications === null) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Loan Applications"
        subtitle={
          isAdmin
            ? `Review loan requests from ${people.toLowerCase()} scored by Menya. Loan Officers decide; Admins review.`
            : `Review and decide on loan requests from ${people.toLowerCase()} scored by Menya.`
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Submitted" value={counts.submitted.toLocaleString()} />
        <StatCard label="In review" value={counts.in_review.toLocaleString()} />
        <StatCard label="Approved" value={counts.approved.toLocaleString()} />
        <StatCard label="Declined" value={counts.declined.toLocaleString()} />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <Tabs
            value={tab}
            onValueChange={(v) => {
              const params = new URLSearchParams(searchParams)
              params.set("tab", v)
              router.replace(`?${params.toString()}`)
              setPage(1)
            }}
          >
            <TabsList>
              {(Object.keys(TAB_LABELS) as TabKey[]).map((key) => (
                <TabsTrigger key={key} value={key}>
                  {TAB_LABELS[key]} ({counts[key]})
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Input
            placeholder={`Search ${people.toLowerCase()}…`}
            className="w-full sm:w-64"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={IconFileText}
            title={`No applications${search ? " match your search" : ""}`}
            description={
              search
                ? "Try a different name or clear your search."
                : `No loan applications from ${people.toLowerCase()} yet.`
            }
          />
        ) : (
          <>
            <DataTable columns={columns} data={pageItems} />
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
      </div>

      <ConfirmDialog
        open={pendingDecision !== null}
        onOpenChange={(open) => !open && setPendingDecision(null)}
        title={pendingDecision?.status === "approved" ? "Approve this application?" : "Decline this application?"}
        description={
          pendingDecision
            ? `${pendingDecision.application.customerName}'s request for ${pendingDecision.application.productName} will be marked as ${pendingDecision.status}.`
            : ""
        }
        confirmLabel={pendingDecision?.status === "approved" ? "Approve" : "Decline"}
        confirmVariant={pendingDecision?.status === "declined" ? "destructive" : "default"}
        isPending={false}
        onConfirm={confirmDecision}
      />
    </div>
  )
}
