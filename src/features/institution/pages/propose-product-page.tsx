"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { cn } from "cn"
import {
  IconArrowLeft,
  IconSparkles,
  IconPackage,
  IconCurrencyDollar,
  IconCalendar,
  IconChartBar,
  IconPercentage,
  IconArrowRight,
  IconRefresh,
} from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  productFormDefaults,
  productFormSchema,
  type ProductFormValues,
} from "@/features/institution/product-form-schema"
import { getProducts, proposeProduct } from "@/lib/data/loan-products"
import {
  getAiProductSuggestions,
  getProductRecommendation,
  type AiProductSuggestion,
} from "@/lib/data/product-recommendation"
import { useAuth } from "@/lib/auth/use-auth"
import type { InstitutionKind } from "@/types/registration"

function formatRwf(amount: number) {
  if (!amount) return "—"
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}M`
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(0)}K`
  return amount.toLocaleString()
}

function ScoreBar({ score }: { score: number }) {
  const pct = Math.min(100, Math.max(0, score || 0))
  const color = pct >= 60 ? "bg-success" : pct >= 40 ? "bg-warning" : "bg-destructive"
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-6 text-right text-xs tabular-nums text-muted-foreground">{score || 0}</span>
    </div>
  )
}

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</h3>
      {children}
    </div>
  )
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}

function SuggestionCard({
  suggestion,
  active,
  onUse,
}: {
  suggestion: AiProductSuggestion
  active: boolean
  onUse: () => void
}) {
  return (
    <button
      type="button"
      onClick={onUse}
      className={cn(
        "flex w-full flex-col gap-2.5 rounded-xl border p-3.5 text-left transition-all",
        active
          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
          : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <IconPackage className="size-3.5 text-primary" />
          </div>
          <span className="text-sm font-semibold text-foreground">{suggestion.name}</span>
        </div>
        {active ? (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-primary">Selected</span>
        ) : (
          <IconArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
        )}
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">{suggestion.description}</p>

      <div className="flex items-start gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-2 text-xs text-primary">
        <IconSparkles className="mt-0.5 size-3 shrink-0" />
        <span>{suggestion.rationale}</span>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        <span className="text-muted-foreground">Amount</span>
        <span className="tabular-nums font-medium text-foreground">
          {formatRwf(suggestion.minAmount)}–{formatRwf(suggestion.maxAmount)} RWF
        </span>
        <span className="text-muted-foreground">Term</span>
        <span className="tabular-nums font-medium text-foreground">
          {suggestion.minTermMonths}–{suggestion.maxTermMonths} mo
        </span>
        <span className="text-muted-foreground">Min. score</span>
        <span className="tabular-nums font-medium text-foreground">{suggestion.minCreditScore}</span>
        <span className="text-muted-foreground">Rate</span>
        <span className="tabular-nums font-medium text-foreground">{suggestion.interestRatePct}% / yr</span>
      </div>
    </button>
  )
}

export function ProposeProductPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const router = useRouter()
  const [suggestions, setSuggestions] = useState<AiProductSuggestion[] | null>(null)
  const [aiLoading, setAiLoading] = useState(true)
  const [activeSuggestionId, setActiveSuggestionId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: productFormDefaults(null),
  })

  const values = watch()

  const recommendation = useMemo(() => {
    const { minAmount, maxAmount, minTermMonths, maxTermMonths } = values
    if (!minAmount || !maxAmount || !minTermMonths || !maxTermMonths) return null
    return getProductRecommendation(values)
  }, [values])

  function loadSuggestions() {
    setAiLoading(true)
    setSuggestions(null)
    setTimeout(() => {
      const existing = user?.institutionId
        ? getProducts(user.institutionId, type).map((p) => p.name)
        : []
      setSuggestions(getAiProductSuggestions(type, existing))
      setAiLoading(false)
    }, 900)
  }

  // Load on mount
  useEffect(() => {
    loadSuggestions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function applySuggestion(s: AiProductSuggestion) {
    reset({
      name: s.name,
      description: s.description,
      minAmount: s.minAmount,
      maxAmount: s.maxAmount,
      minTermMonths: s.minTermMonths,
      maxTermMonths: s.maxTermMonths,
      minCreditScore: s.minCreditScore,
      interestRatePct: s.interestRatePct,
    })
    setActiveSuggestionId(s.id)
  }

  function onSubmit(data: ProductFormValues) {
    if (!user?.institutionId) return
    const rec = getProductRecommendation(data)
    proposeProduct(user.institutionId, type, data, user.name ?? "Loan Officer", rec.message)
    toast.success(`${data.name} was submitted for approval.`)
    router.push(`/${type}/products`)
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={`/${type}/products`}
        className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <IconArrowLeft className="size-4" />
        Back to products
      </Link>

      <PageHeader
        title="Propose a product"
        subtitle="Your institution's admin reviews this before it goes live."
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_380px]">

          {/* ── Left: form ── */}
          <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-5">
            <FieldGroup label="Basic info">
              <Field id="name" label="Product name" error={errors.name?.message}>
                <Input
                  id="name"
                  placeholder="e.g. School Fees Loan"
                  {...register("name")}
                  aria-invalid={!!errors.name}
                />
              </Field>
              <Field
                id="description"
                label="Description"
                hint="Who is this product for? What's it used for?"
                error={errors.description?.message}
              >
                <textarea
                  id="description"
                  rows={3}
                  placeholder="e.g. Helps members cover school fees at the start of each term."
                  {...register("description")}
                  aria-invalid={!!errors.description}
                  className={cn(
                    "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                    errors.description && "border-destructive"
                  )}
                />
              </Field>
            </FieldGroup>

            <Separator />

            <FieldGroup label="Loan amount (RWF)">
              <div className="grid grid-cols-2 gap-3">
                <Field id="minAmount" label="Minimum" error={errors.minAmount?.message}>
                  <Input
                    id="minAmount"
                    type="number"
                    inputMode="numeric"
                    placeholder="20,000"
                    {...register("minAmount", { valueAsNumber: true })}
                    aria-invalid={!!errors.minAmount}
                  />
                </Field>
                <Field id="maxAmount" label="Maximum" error={errors.maxAmount?.message}>
                  <Input
                    id="maxAmount"
                    type="number"
                    inputMode="numeric"
                    placeholder="500,000"
                    {...register("maxAmount", { valueAsNumber: true })}
                    aria-invalid={!!errors.maxAmount}
                  />
                </Field>
              </div>
            </FieldGroup>

            <Separator />

            <FieldGroup label="Repayment term (months)">
              <div className="grid grid-cols-2 gap-3">
                <Field id="minTermMonths" label="Minimum" error={errors.minTermMonths?.message}>
                  <Input
                    id="minTermMonths"
                    type="number"
                    inputMode="numeric"
                    placeholder="1"
                    {...register("minTermMonths", { valueAsNumber: true })}
                    aria-invalid={!!errors.minTermMonths}
                  />
                </Field>
                <Field id="maxTermMonths" label="Maximum" error={errors.maxTermMonths?.message}>
                  <Input
                    id="maxTermMonths"
                    type="number"
                    inputMode="numeric"
                    placeholder="12"
                    {...register("maxTermMonths", { valueAsNumber: true })}
                    aria-invalid={!!errors.maxTermMonths}
                  />
                </Field>
              </div>
            </FieldGroup>

            <Separator />

            <FieldGroup label="Eligibility">
              <div className="grid grid-cols-2 gap-3">
                <Field
                  id="minCreditScore"
                  label="Minimum credit score"
                  hint="0 – 100"
                  error={errors.minCreditScore?.message}
                >
                  <Input
                    id="minCreditScore"
                    type="number"
                    inputMode="numeric"
                    placeholder="40"
                    {...register("minCreditScore", { valueAsNumber: true })}
                    aria-invalid={!!errors.minCreditScore}
                  />
                </Field>
                <Field
                  id="interestRatePct"
                  label="Interest rate (% / year)"
                  error={errors.interestRatePct?.message}
                >
                  <Input
                    id="interestRatePct"
                    type="number"
                    step="0.1"
                    inputMode="decimal"
                    placeholder="14"
                    {...register("interestRatePct", { valueAsNumber: true })}
                    aria-invalid={!!errors.interestRatePct}
                  />
                </Field>
              </div>
            </FieldGroup>

            <div className="flex items-center gap-2 border-t border-border pt-4">
              <Button type="submit" disabled={isSubmitting}>
                Submit for approval
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push(`/${type}/products`)}>
                Cancel
              </Button>
            </div>
          </div>

          {/* ── Right: AI suggestions + live preview ── */}
          <div className="flex flex-col gap-4 lg:sticky lg:top-6">

            {/* AI suggestions */}
            <div className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <IconSparkles className="size-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">AI suggestions</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  disabled={aiLoading}
                  onClick={loadSuggestions}
                >
                  <IconRefresh className={cn("size-3.5", aiLoading && "animate-spin")} />
                  Refresh
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Based on your existing products and member data. Click one to pre-fill the form.
              </p>

              {aiLoading ? (
                <div className="flex flex-col gap-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-28 animate-pulse rounded-xl bg-primary/10" />
                  ))}
                </div>
              ) : suggestions && suggestions.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {suggestions.map((s) => (
                    <SuggestionCard
                      key={s.id}
                      suggestion={s}
                      active={activeSuggestionId === s.id}
                      onUse={() => applySuggestion(s)}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-muted-foreground">
                  No new suggestions — your catalogue already covers the main gaps.
                </p>
              )}
            </div>

            {/* Live preview */}
            <div className="flex flex-col rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2 px-4 pt-3 pb-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Preview
                </span>
              </div>

              <div className="flex items-center gap-3 px-4 pb-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <IconPackage className="size-3.5 text-primary" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-foreground leading-tight">
                    {values.name || <span className="text-muted-foreground font-normal">Product name</span>}
                  </span>
                  <span className="text-xs text-muted-foreground">Pending review</span>
                </div>
              </div>

              {values.description ? (
                <div className="px-4 pb-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">{values.description}</p>
                </div>
              ) : null}

              <Separator />

              <div className="grid grid-cols-2 gap-px bg-border">
                <div className="flex flex-col gap-1 bg-card px-4 py-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <IconCurrencyDollar className="size-3" />
                    Amount
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-foreground">
                    {values.minAmount && values.maxAmount ? (
                      <>
                        {formatRwf(values.minAmount)}–{formatRwf(values.maxAmount)}{" "}
                        <span className="text-xs font-normal text-muted-foreground">RWF</span>
                      </>
                    ) : (
                      <span className="text-xs font-normal text-muted-foreground">—</span>
                    )}
                  </span>
                </div>
                <div className="flex flex-col gap-1 bg-card px-4 py-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <IconCalendar className="size-3" />
                    Term
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-foreground">
                    {values.minTermMonths && values.maxTermMonths ? (
                      <>
                        {values.minTermMonths}–{values.maxTermMonths}{" "}
                        <span className="text-xs font-normal text-muted-foreground">mo</span>
                      </>
                    ) : (
                      <span className="text-xs font-normal text-muted-foreground">—</span>
                    )}
                  </span>
                </div>
                <div className="flex flex-col gap-2 bg-card px-4 py-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <IconChartBar className="size-3" />
                    Min. score
                  </div>
                  <ScoreBar score={values.minCreditScore || 0} />
                </div>
                <div className="flex flex-col gap-1 bg-card px-4 py-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <IconPercentage className="size-3" />
                    Rate
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-foreground">
                    {values.interestRatePct ? (
                      <>
                        {values.interestRatePct}%{" "}
                        <span className="text-xs font-normal text-muted-foreground">/ yr</span>
                      </>
                    ) : (
                      <span className="text-xs font-normal text-muted-foreground">—</span>
                    )}
                  </span>
                </div>
              </div>

              {recommendation ? (
                <div
                  className={cn(
                    "mx-4 my-3 flex items-start gap-2 rounded-lg border p-3 text-xs",
                    recommendation.verdict === "good_fit"
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-warning/30 bg-warning/10 text-warning"
                  )}
                >
                  <IconSparkles className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    <span className="font-semibold">Menya says: </span>
                    {recommendation.message}
                  </span>
                </div>
              ) : (
                <p className="px-4 py-3 text-xs italic text-muted-foreground">
                  Fill in the form or pick a suggestion to see a preview.
                </p>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
