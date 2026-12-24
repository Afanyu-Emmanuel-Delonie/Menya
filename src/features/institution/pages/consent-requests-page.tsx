"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { IconSettings, IconShieldCheck } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { EmptyState } from "@/components/shared/empty-state"
import { ScopeTag } from "@/components/shared/consent-badges"
import { CustomerConsentBadge } from "@/components/shared/consent-badges"
import { Button } from "@/components/ui/button"
import { ConsentRequestSheet } from "@/features/institution/consent-request-sheet"
import { ConsentTermsDialog } from "@/features/institution/consent-terms-dialog"
import { institutionKindConfig } from "@/features/institution/config"
import { getConsentTerms, durationLabel, type ConsentTerms } from "@/lib/data/consent-terms"
import { getCustomers } from "@/lib/data/institution-customers"
import { useAuth } from "@/lib/auth/use-auth"
import type { Customer } from "@/types/customer"
import type { InstitutionKind } from "@/types/registration"

export function ConsentRequestsPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const [customers, setCustomers] = useState<Customer[] | null>(null)
  const [terms, setTerms] = useState<ConsentTerms | null>(null)
  const [termsOpen, setTermsOpen] = useState(false)
  const [consentTarget, setConsentTarget] = useState<Customer | null>(null)
  const [page, setPage] = useState(1)

  const isAdmin = user?.role === "admin"
  const people = institutionKindConfig[type].people

  useEffect(() => {
    if (!user?.institutionId) {
      setCustomers([])
      return
    }
    setCustomers(getCustomers(user.institutionId, type))
    setTerms(getConsentTerms(user.institutionId))
    setPage(1)
  }, [user?.institutionId, type])

  const scoped = useMemo(() => {
    if (!customers) return []
    if (user?.role === "loan_officer") return customers.filter((c) => c.officerName === user.name)
    return customers
  }, [customers, user])

  const counts = useMemo(
    () => ({
      active: scoped.filter((c) => c.consentStatus === "active").length,
      pending: scoped.filter((c) => c.consentStatus === "pending").length,
      expiring: scoped.filter((c) => {
        if (c.consentStatus !== "active" || !c.consentExpiresAt) return false
        const expiry = new Date(c.consentExpiresAt).getTime()
        if (Number.isNaN(expiry)) return false
        return expiry <= Date.now() + 30 * 24 * 60 * 60 * 1000
      }).length,
      declinedOrWithdrawn: scoped.filter(
        (c) => c.consentStatus === "declined" || c.consentStatus === "withdrawn"
      ).length,
    }),
    [scoped]
  )

  const needsResponse = useMemo(
    () =>
      scoped.filter(
        (c) =>
          c.consentStatus === "pending" ||
          c.consentStatus === "declined" ||
          c.consentStatus === "withdrawn" ||
          c.consentStatus === "expired"
      ),
    [scoped]
  )

  const pageSize = 10
  const totalPages = Math.max(1, Math.ceil(needsResponse.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = needsResponse.slice((safePage - 1) * pageSize, safePage * pageSize)

  if (customers === null || terms === null) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <PageHeader
          title="Consent Requests"
          subtitle={`Ask ${people.toLowerCase()} for permission before Menya scores their data.`}
        />
        {isAdmin ? (
          <Button variant="outline" onClick={() => setTermsOpen(true)}>
            <IconSettings className="size-4" />
            Edit consent terms
          </Button>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Current consent terms</h2>
          <span className="text-xs text-muted-foreground">Lasts {durationLabel(terms.durationMonths)}</span>
        </div>
        {terms.scopes.length ? (
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {terms.scopes.map((scope) => (
              <ScopeTag key={scope} scope={scope} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No data categories selected yet.</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Link href={`/${type}/customers?tab=consented`}>
          <StatCard label="Active consent" value={counts.active.toLocaleString()} />
        </Link>
        <Link href={`/${type}/customers?tab=pending`}>
          <StatCard label="Pending" value={counts.pending.toLocaleString()} />
        </Link>
        <Link href={`/${type}/customers?tab=expiring`}>
          <StatCard
            label="Expiring in 30 days"
            value={counts.expiring.toLocaleString()}
            valueClassName={counts.expiring > 0 ? "text-warning" : undefined}
          />
        </Link>
        <Link href={`/${type}/customers?tab=declined`}>
          <StatCard label="Declined or withdrawn" value={counts.declinedOrWithdrawn.toLocaleString()} />
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-foreground">Needs a response</h2>
        {needsResponse.length === 0 ? (
          <EmptyState
            icon={IconShieldCheck}
            title="Everyone has responded"
            description={`No ${people.toLowerCase()} are waiting on a consent decision right now.`}
          />
        ) : (
          <>
            <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
              {pageItems.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 p-3">
                  <Link href={`/${type}/customers/${c.id}`} className="flex flex-col hover:underline">
                    <span className="text-sm font-medium text-foreground">{c.name}</span>
                    <span className="text-xs text-muted-foreground">{c.district}</span>
                  </Link>
                  <div className="flex shrink-0 items-center gap-3">
                    <CustomerConsentBadge status={c.consentStatus} expiresAt={c.consentExpiresAt} />
                    <Button variant="outline" size="sm" onClick={() => setConsentTarget(c)}>
                      Request again
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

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

      <ConsentRequestSheet
        open={consentTarget !== null}
        onOpenChange={(open) => !open && setConsentTarget(null)}
        type={type}
        institutionId={user?.institutionId ?? ""}
        institutionName={user?.institutionName ?? "Your institution"}
        names={consentTarget ? [consentTarget.name] : []}
      />

      <ConsentTermsDialog
        open={termsOpen}
        onOpenChange={setTermsOpen}
        institutionId={user?.institutionId ?? ""}
        onSaved={setTerms}
      />
    </div>
  )
}
