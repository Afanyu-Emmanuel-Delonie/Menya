"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { IconArrowLeft, IconFileOff } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { ApplicationStatusBadge } from "@/components/shared/application-badges"
import { ScoreBadge, RiskTag, ConsentNeeded } from "@/components/shared/score-badge"
import { ExplainabilityList } from "@/components/charts/explainability-list"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { institutionKindConfig } from "@/features/institution/config"
import { getApplicationById, getCustomerDetail } from "@/lib/data/institution-customers"
import { getExternalProfileByCode } from "@/lib/data/external-profiles"
import { setApplicationDecision } from "@/lib/data/application-decisions"
import { can } from "@/lib/roles"
import { useAuth } from "@/lib/auth/use-auth"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import type { CustomerApplicationStatus, LoanApplication } from "@/types/customer"
import type { ExplainabilityFactor } from "@/types/models"
import type { InstitutionKind } from "@/types/registration"

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`
}

export function ApplicationDetailPage({ type, id }: { type: InstitutionKind; id: string }) {
  const { user } = useAuth()
  const router = useRouter()
  const [application, setApplication] = useState<LoanApplication | null | undefined>(undefined)
  const [factors, setFactors] = useState<ExplainabilityFactor[]>([])
  const [pendingDecision, setPendingDecision] = useState<"approved" | "declined" | null>(null)

  const people = institutionKindConfig[type].people
  const isAdmin = user?.role === "admin"
  const canDecide = user ? can(user.role as InstitutionRole, "decisions", "approve") : false

  function load() {
    if (!user?.institutionId) return
    const app = getApplicationById(user.institutionId, type, id)
    setApplication(app ?? null)
    if (app) {
      if (app.isExternal) {
        setFactors(getExternalProfileByCode(app.customerId)?.factors ?? [])
      } else {
        const detail = getCustomerDetail(user.institutionId, type, app.customerId)
        setFactors(detail?.factors ?? [])
      }
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.institutionId, type, id])

  function confirmDecision() {
    if (!pendingDecision || !user?.institutionId || !application) return
    setApplicationDecision(user.institutionId, application.id, pendingDecision as CustomerApplicationStatus)
    toast.success(`${application.customerName}'s application was ${pendingDecision}.`)
    setPendingDecision(null)
    load()
  }

  if (application === undefined) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  if (application === null) {
    return (
      <div className="flex flex-col gap-6">
        <Button variant="ghost" className="w-fit" onClick={() => router.push(`/${type}/applications`)}>
          <IconArrowLeft className="size-4" />
          Back to applications
        </Button>
        <EmptyState
          icon={IconFileOff}
          title="Application not found"
          description="This application doesn't exist or you don't have access to it."
        />
      </div>
    )
  }

  const pending = application.status === "submitted" || application.status === "in_review"

  return (
    <div className="flex flex-col gap-6">
      <Link href={`/${type}/applications`} className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <IconArrowLeft className="size-4" />
        Back to applications
      </Link>

      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <PageHeader
          title={application.productName}
          subtitle={`${formatRwf(application.amount)} · Submitted ${application.submittedAt} by ${application.customerName}`}
        />
        <ApplicationStatusBadge status={application.status} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Applicant</h2>
            {!application.isExternal ? (
              <Link href={`/${type}/customers/${application.customerId}`} className="text-sm text-primary hover:underline">
                View {people.toLowerCase().slice(0, -1)} profile
              </Link>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex flex-col">
              <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                {application.customerName}
                {application.isExternal ? (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">
                    External applicant
                  </span>
                ) : null}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {application.customerMaskedId} · {application.district}
              </span>
            </div>
            {application.inclusionScore !== null ? (
              <div className="flex items-center gap-2">
                <ScoreBadge score={application.inclusionScore} />
                {application.riskLevel ? <RiskTag level={application.riskLevel} /> : null}
              </div>
            ) : (
              <ConsentNeeded />
            )}
          </div>
          {application.officerName ? (
            <p className="text-xs text-muted-foreground">Assigned officer: {application.officerName}</p>
          ) : null}
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Why this score</h2>
          {factors.length ? (
            <ExplainabilityList factors={factors} />
          ) : (
            <p className="text-sm text-muted-foreground">No score explanation is available for this applicant.</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Decision</h2>
        {canDecide ? (
          pending ? (
            <div className="flex items-center gap-2">
              <Button onClick={() => setPendingDecision("approved")}>Approve</Button>
              <Button variant="destructive" onClick={() => setPendingDecision("declined")}>
                Decline
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              This application was already <ApplicationStatusBadge status={application.status} /> — no further
              action needed.
            </p>
          )
        ) : (
          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? "Admins review applications. Only a Loan Officer can approve or decline them."
              : "You don't have permission to decide on this application."}
          </p>
        )}
      </div>

      <ConfirmDialog
        open={pendingDecision !== null}
        onOpenChange={(open) => !open && setPendingDecision(null)}
        title={pendingDecision === "approved" ? "Approve this application?" : "Decline this application?"}
        description={`${application.customerName}'s request for ${application.productName} will be marked as ${pendingDecision}.`}
        confirmLabel={pendingDecision === "approved" ? "Approve" : "Decline"}
        confirmVariant={pendingDecision === "declined" ? "destructive" : "default"}
        isPending={false}
        onConfirm={confirmDecision}
      />
    </div>
  )
}
