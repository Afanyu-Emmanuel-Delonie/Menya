"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { IconSearch, IconUserSearch, IconShieldCheck } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { RiskTag, ScoreBadge } from "@/components/shared/score-badge"
import { ExplainabilityList } from "@/components/charts/explainability-list"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getExternalProfileByCode } from "@/lib/data/external-profiles"
import { getProducts } from "@/lib/data/loan-products"
import { addExternalApplication } from "@/lib/data/external-applications"
import { useAuth } from "@/lib/auth/use-auth"
import type { ExternalProfile } from "@/types/external-profile"
import type { LoanProduct } from "@/types/loan-product"
import type { InstitutionKind } from "@/types/registration"

export function ProfileLookupPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const router = useRouter()
  const isOfficer = user?.role === "loan_officer"
  const [code, setCode] = useState("")
  const [profile, setProfile] = useState<ExternalProfile | null | undefined>(undefined)
  const [products, setProducts] = useState<LoanProduct[]>([])
  const [productId, setProductId] = useState<string | null>(null)

  useEffect(() => {
    if (user && !isOfficer) router.replace(`/${type}/dashboard`)
  }, [user, isOfficer, router, type])

  useEffect(() => {
    if (!user?.institutionId) return
    setProducts(getProducts(user.institutionId, type).filter((p) => p.status === "active"))
  }, [user?.institutionId, type])

  if (!user || !isOfficer) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="h-32 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  function handleLookup(e: React.FormEvent) {
    e.preventDefault()
    if (!code.trim()) return
    const found = getExternalProfileByCode(code)
    setProfile(found ?? null)
    setProductId(found && products.length ? products[0].id : null)
  }

  function handleStartApplication() {
    if (!profile || !user?.institutionId) return
    const product = products.find((p) => p.id === productId)
    if (!product) {
      toast.error("Choose a loan product first.")
      return
    }
    const application = addExternalApplication(user.institutionId, {
      customerId: profile.code,
      customerName: profile.name,
      customerMaskedId: profile.maskedId,
      district: profile.district,
      officerName: user.name,
      inclusionScore: profile.inclusionScore,
      riskLevel: profile.riskLevel,
      productName: product.name,
      amount: product.minAmount,
    })
    toast.success(`Application started for ${profile.name}.`)
    router.push(`/${type}/applications/${application.id}`)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Profile Lookup"
        subtitle="Look up someone's Menya profile to consider them for a loan, even if they aren't already a customer."
      />

      <div className="rounded-xl border border-border bg-card p-4">
        <form onSubmit={handleLookup} className="flex flex-wrap items-end gap-3">
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="profile-code" className="text-sm font-medium text-foreground">
              Menya profile code
            </label>
            <div className="relative max-w-xs">
              <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="profile-code"
                placeholder="MNY-XXXXXX"
                className="h-10 pl-8 font-mono uppercase"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoComplete="off"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Ask the person for the code on their Menya app. Sharing it means they agree to let you view this
              profile for a loan decision.
            </p>
          </div>
          <Button type="submit">Look up</Button>
        </form>
      </div>

      {profile === undefined ? null : profile === null ? (
        <EmptyState
          icon={IconUserSearch}
          title="No profile found"
          description="Check the code with the applicant and try again."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{profile.name}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {profile.maskedId} · {profile.district} · {profile.occupation}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ScoreBadge score={profile.inclusionScore} />
                <RiskTag level={profile.riskLevel} />
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-lg bg-success-soft px-3 py-2 text-xs text-success">
              <IconShieldCheck className="size-3.5 shrink-0" />
              Shared their code so you can review this profile · {profile.profileSource}, Menya member since{" "}
              {profile.memberSince}
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">Why this score</h3>
              <ExplainabilityList factors={profile.factors} />
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <h3 className="text-sm font-semibold text-foreground">Start an application</h3>
            {products.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active loan products to offer yet.</p>
            ) : (
              <>
                <Select value={productId ?? undefined} onValueChange={(v) => setProductId(v)}>
                  <SelectTrigger className="h-10 w-full">
                    <SelectValue placeholder="Choose a product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleStartApplication}>Start application</Button>
              </>
            )}
            <p className="text-xs text-muted-foreground">
              This creates a new application for {profile.name}, visible in Loan Applications like any other.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
