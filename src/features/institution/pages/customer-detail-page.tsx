"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { IconArrowLeft, IconShieldOff } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import { CustomerConsentBadge, ScopeTag } from "@/components/shared/consent-badges"
import { RiskTag, ScoreBadge } from "@/components/shared/score-badge"
import { LineChart } from "@/components/charts/line-chart"
import { ExplainabilityList } from "@/components/charts/explainability-list"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ConsentRequestSheet } from "@/features/institution/consent-request-sheet"
import { AssignOfficerDialog } from "@/features/institution/assign-officer-dialog"
import { institutionKindConfig } from "@/features/institution/config"
import { getCustomerDetail } from "@/lib/data/institution-customers"
import { DEMO_USERS } from "@/lib/auth/mock-users"
import { useAuth } from "@/lib/auth/use-auth"
import type {
  BehaviourLevel,
  CustomerApplicationStatus,
  CustomerDetail,
} from "@/types/customer"
import type { InstitutionKind } from "@/types/registration"

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`
}

const behaviourToneClass: Record<BehaviourLevel, string> = {
  strong: "text-success",
  fair: "text-warning",
  weak: "text-destructive",
}

const applicationStatusConfig: Record<CustomerApplicationStatus, { label: string; tone: StatusTone }> = {
  submitted: { label: "Submitted", tone: "neutral" },
  in_review: { label: "In review", tone: "info" },
  approved: { label: "Approved", tone: "positive" },
  declined: { label: "Declined", tone: "negative" },
}

type TabKey = "overview" | "products" | "applications" | "sources" | "consent"

const TAB_LABELS: Record<TabKey, string> = {
  overview: "Overview",
  products: "Recommended products",
  applications: "Applications",
  sources: "Data sources",
  consent: "Consent",
}

export function CustomerDetailPage({ type, id }: { type: InstitutionKind; id: string }) {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [customer, setCustomer] = useState<CustomerDetail | null | undefined>(undefined)
  const [consentSheetOpen, setConsentSheetOpen] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)

  const people = institutionKindConfig[type].people
  const isAdmin = user?.role === "admin"
  const tab = (searchParams.get("tab") as TabKey) || "overview"

  useEffect(() => {
    if (!user?.institutionId) {
      setCustomer(null)
      return
    }
    setCustomer(getCustomerDetail(user.institutionId, type, id) ?? null)
  }, [user?.institutionId, type, id])

  function setTab(next: TabKey) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", next)
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  if (customer === undefined) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="h-48 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={`${people.slice(0, -1)} not found`} />
        <EmptyState
          icon={IconShieldOff}
          title="We couldn't find this profile"
          description="It may have moved, or you don't have access to it."
        />
        <Button variant="outline" className="w-fit" onClick={() => router.push(`/${type}/customers`)}>
          <IconArrowLeft className="size-4" />
          Back to {people.toLowerCase()}
        </Button>
      </div>
    )
  }

  const officerNames = Array.from(
    new Set(
      DEMO_USERS.filter((u) => u.institutionId === user?.institutionId && u.role === "loan_officer").map(
        (u) => u.name
      )
    ).add(customer.officerName ?? "")
  ).filter(Boolean)

  const hasAccess = customer.consentStatus === "active"
  const endedConsent = customer.consentStatus === "expired" || customer.consentStatus === "withdrawn"

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={`/${type}/customers`}
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <IconArrowLeft className="size-4" />
        Back to {people.toLowerCase()}
      </Link>

      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-heading text-2xl font-semibold text-foreground">{customer.name}</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="font-mono">{customer.maskedId}</span>
            <span>·</span>
            <span className="font-mono">{customer.maskedPhone}</span>
            <span>·</span>
            <span>{customer.district}</span>
            <span>·</span>
            <CustomerConsentBadge status={customer.consentStatus} expiresAt={customer.consentExpiresAt} />
            {isAdmin && customer.officerName ? (
              <>
                <span>·</span>
                <span>Assigned to {customer.officerName}</span>
              </>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 gap-2">
          {isAdmin ? (
            <Button variant="outline" onClick={() => setAssignOpen(true)}>
              {customer.officerName ? "Reassign" : "Assign officer"}
            </Button>
          ) : null}
          <Button variant="outline" onClick={() => setConsentSheetOpen(true)}>
            Request consent again
          </Button>
          <Button disabled={!hasAccess} onClick={() => toast(`Starting a loan application for ${customer.name}`)}>
            Start application
          </Button>
        </div>
      </div>

      {hasAccess ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 lg:col-span-2">
            <div className="flex items-center gap-4">
              <ScoreBadge score={customer.inclusionScore!} />
              <RiskTag level={customer.riskLevel!} />
            </div>
            <LineChart data={customer.scoreHistory} />
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-semibold text-foreground">Why this score</h2>
            <ExplainabilityList factors={customer.factors} />
          </div>
        </div>
      ) : endedConsent ? (
        <EmptyState
          icon={IconShieldOff}
          title={`${customer.name.split(" ")[0]}'s consent ${customer.consentStatus === "withdrawn" ? "was withdrawn" : "ended"}${customer.consentTimeline.at(-1) ? ` on ${customer.consentTimeline.at(-1)!.at}` : ""}, so their data is no longer shown.`}
          description="You can ask again — they'll get a new request to accept or decline."
        />
      ) : (
        <EmptyState
          icon={IconShieldOff}
          title={`${customer.name.split(" ")[0]} hasn't consented yet`}
          description="Their score and data stay hidden until they accept a consent request."
        />
      )}

      <Tabs value={hasAccess ? tab : "consent"} onValueChange={(v) => hasAccess && setTab(v as TabKey)}>
        <TabsList>
          {(hasAccess ? (Object.keys(TAB_LABELS) as TabKey[]) : (["consent"] as TabKey[])).map((key) => (
            <TabsTrigger key={key} value={key}>
              {TAB_LABELS[key]}
            </TabsTrigger>
          ))}
        </TabsList>

        {hasAccess ? (
          <>
            <TabsContent value="overview">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {customer.behaviour.map((b) => (
                  <div key={b.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">{b.label}</span>
                      <span className={`text-xs font-semibold capitalize ${behaviourToneClass[b.level]}`}>
                        {b.level}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{b.detail}</p>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="products">
              {customer.recommendedProducts.length ? (
                <div className="flex flex-col gap-3">
                  {customer.recommendedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-foreground">{p.name}</span>
                        <span className="text-xs text-muted-foreground">{p.fitReason}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          Up to {formatRwf(p.maxAmount)} · {p.termMonths} months
                        </span>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => toast(`Starting a ${p.name} application for ${customer.name}`)}
                      >
                        Start application
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={IconShieldOff} title="No matches yet" description="Products appear once there's enough scored data." />
              )}
            </TabsContent>

            <TabsContent value="applications">
              {customer.applications.length ? (
                <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
                  {customer.applications.map((app) => (
                    <li key={app.id} className="flex items-center justify-between gap-2 p-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-foreground">{app.productName}</span>
                        <span className="font-mono text-xs text-muted-foreground">{formatRwf(app.amount)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">{app.submittedAt}</span>
                        <StatusBadge
                          label={applicationStatusConfig[app.status].label}
                          tone={applicationStatusConfig[app.status].tone}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState icon={IconShieldOff} title="No applications yet" description={`${customer.name.split(" ")[0]} hasn't applied for anything yet.`} />
              )}
            </TabsContent>

            <TabsContent value="sources">
              <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
                {customer.dataSourceDetails.map((d) => (
                  <li key={d.source} className="flex items-center justify-between gap-2 p-4">
                    <span className="text-sm text-foreground capitalize">{d.source.replace("_", " ")}</span>
                    <span className="text-xs text-muted-foreground">Updated {d.lastUpdated}</span>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {d.recordCount.toLocaleString()} records
                    </span>
                  </li>
                ))}
              </ul>
            </TabsContent>

          </>
        ) : null}

        <TabsContent value="consent">
          <ConsentTab customer={customer} />
        </TabsContent>
      </Tabs>

      <ConsentRequestSheet
        open={consentSheetOpen}
        onOpenChange={setConsentSheetOpen}
        type={type}
        institutionId={user?.institutionId ?? ""}
        institutionName={user?.institutionName ?? "Your institution"}
        names={[customer.name]}
      />

      <AssignOfficerDialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        officerNames={officerNames}
        onAssign={(name) => {
          setCustomer({ ...customer, officerName: name })
          setAssignOpen(false)
          toast.success(`${customer.name} assigned to ${name}`)
        }}
      />
    </div>
  )
}

function ConsentTab({ customer }: { customer: CustomerDetail }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Timeline</h2>
        <ol className="flex flex-col gap-0">
          {customer.consentTimeline.map((event, i) => (
            <li key={event.label} className="relative flex gap-3">
              <div className="flex flex-col items-center">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                {i < customer.consentTimeline.length - 1 ? (
                  <span className="w-px flex-1 bg-border" />
                ) : null}
              </div>
              <div className="flex flex-col gap-0.5 pb-4">
                <span className="text-sm font-medium text-foreground">{event.label}</span>
                <span className="text-xs text-muted-foreground">
                  {event.at}
                  {event.detail ? ` — ${event.detail}` : ""}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Data categories shared</h2>
        {customer.consentCategories.length ? (
          <ul className="flex flex-col gap-2">
            {customer.consentCategories.map((scope) => (
              <li key={scope}>
                <ScopeTag scope={scope} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No categories were ever shared.</p>
        )}
      </div>
    </div>
  )
}
