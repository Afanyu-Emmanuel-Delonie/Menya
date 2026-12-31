"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  IconPackage,
  IconPlus,
  IconPlayerPause,
  IconPlayerPlay,
  IconPencil,
  IconTrash,
  IconSparkles,
  IconCheck,
  IconX,
  IconCurrencyDollar,
  IconCalendar,
  IconChartBar,
  IconPercentage,
} from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { ProductFormSheet } from "@/features/institution/product-form-sheet"
import { institutionKindConfig } from "@/features/institution/config"
import {
  addProduct,
  approveProduct,
  getProducts,
  rejectProduct,
  removeProduct,
  toggleProductStatus,
} from "@/lib/data/loan-products"
import {
  getAiProductSuggestions,
} from "@/lib/data/product-recommendation"
import { can } from "@/lib/roles"
import { useAuth } from "@/lib/auth/use-auth"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import type { LoanProduct, LoanProductStatus } from "@/types/loan-product"
import type { InstitutionKind } from "@/types/registration"
import { IconRefresh } from "@tabler/icons-react"

function formatRwf(amount: number) {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}M`
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(0)}K`
  return amount.toLocaleString()
}

const statusLabel: Record<LoanProductStatus, string> = {
  active: "Active",
  paused: "Paused",
  pending_approval: "Pending review",
  rejected: "Not approved",
}

const statusTone: Record<LoanProductStatus, StatusTone> = {
  active: "positive",
  paused: "neutral",
  pending_approval: "warning",
  rejected: "negative",
}

function ScoreBar({ score }: { score: number }) {
  const pct = Math.min(100, Math.max(0, score))
  const color = pct >= 60 ? "bg-success" : pct >= 40 ? "bg-warning" : "bg-destructive"
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-6 text-right text-xs tabular-nums text-muted-foreground">{score}</span>
    </div>
  )
}

function ProductCard({
  product,
  canManage,
  onEdit,
  onToggle,
  onRemove,
  onApprove,
  onReject,
}: {
  product: LoanProduct
  canManage: boolean
  onEdit: () => void
  onToggle: () => void
  onRemove: () => void
  onApprove: () => void
  onReject: () => void
}) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 p-4 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <IconPackage className="size-4 text-primary" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-foreground leading-tight">{product.name}</span>
            {product.proposedBy ? (
              <span className="text-xs text-muted-foreground">Proposed by {product.proposedBy}</span>
            ) : null}
          </div>
        </div>
        <StatusBadge label={statusLabel[product.status]} tone={statusTone[product.status]} />
      </div>

      <div className="px-4 pb-3">
        <p className="text-xs text-muted-foreground leading-relaxed">{product.description}</p>
      </div>

      <Separator />

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-px bg-border">
        <div className="flex flex-col gap-1 bg-card px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <IconCurrencyDollar className="size-3" />
            Loan amount
          </div>
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {formatRwf(product.minAmount)}–{formatRwf(product.maxAmount)}{" "}
            <span className="text-xs font-normal text-muted-foreground">RWF</span>
          </span>
        </div>
        <div className="flex flex-col gap-1 bg-card px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <IconCalendar className="size-3" />
            Term
          </div>
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {product.minTermMonths}–{product.maxTermMonths}{" "}
            <span className="text-xs font-normal text-muted-foreground">months</span>
          </span>
        </div>
        <div className="flex flex-col gap-2 bg-card px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <IconChartBar className="size-3" />
            Min. credit score
          </div>
          <ScoreBar score={product.minCreditScore} />
        </div>
        <div className="flex flex-col gap-1 bg-card px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <IconPercentage className="size-3" />
            Interest rate
          </div>
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {product.interestRatePct}%{" "}
            <span className="text-xs font-normal text-muted-foreground">/ year</span>
          </span>
        </div>
      </div>

      {/* AI recommendation */}
      {product.status === "pending_approval" && product.aiRecommendation ? (
        <div className="mx-4 mt-3 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/8 p-3 text-xs text-warning">
          <IconSparkles className="mt-0.5 size-3.5 shrink-0" />
          <span>
            <span className="font-semibold">Menya says: </span>
            {product.aiRecommendation}
          </span>
        </div>
      ) : null}

      {/* Rejection note — shown to both admin and the proposer */}
      {product.status === "rejected" && product.reviewNote ? (
        <div className="mx-4 mt-3 flex flex-col gap-1 rounded-lg border border-destructive/20 bg-destructive/5 p-3">
          <span className="text-xs font-semibold text-destructive">Not approved</span>
          <p className="text-xs text-muted-foreground">{product.reviewNote}</p>
        </div>
      ) : product.status === "rejected" ? (
        <div className="mx-4 mt-3 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground italic">
          No note was left.
        </div>
      ) : null}

      {/* Actions */}
      {canManage && product.status === "pending_approval" ? (
        <div className="mt-auto flex gap-2 border-t border-border p-3">
          <Button className="flex-1" size="sm" onClick={onApprove}>
            <IconCheck className="size-3.5" />
            Approve
          </Button>
          <Button variant="outline" className="flex-1" size="sm" onClick={onReject}>
            <IconX className="size-3.5" />
            Decline
          </Button>
        </div>
      ) : canManage && (product.status === "active" || product.status === "paused") ? (
        <div className="mt-auto flex items-center gap-1.5 border-t border-border p-3">
          <Button variant="outline" size="sm" className="flex-1" onClick={onEdit}>
            <IconPencil className="size-3.5" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={product.status === "active" ? "Pause" : "Activate"}
            onClick={onToggle}
          >
            {product.status === "active" ? (
              <IconPlayerPause className="size-4" />
            ) : (
              <IconPlayerPlay className="size-4" />
            )}
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Remove" onClick={onRemove}>
            <IconTrash className="size-4 text-destructive" />
          </Button>
        </div>
      ) : null}
    </div>
  )
}

function useAiSuggestions(type: InstitutionKind, institutionId: string | undefined) {
  const [loading, setLoading] = useState(true)
  const [suggestions, setSuggestions] = useState<LoanProduct[]>([])

  function load(existingNames: string[]) {
    setLoading(true)
    setTimeout(() => {
      const raw = getAiProductSuggestions(type, existingNames)
      setSuggestions(
        raw.map((s) => ({
          id: `ai-${s.id}`,
          name: s.name,
          description: s.description,
          minAmount: s.minAmount,
          maxAmount: s.maxAmount,
          minTermMonths: s.minTermMonths,
          maxTermMonths: s.maxTermMonths,
          minCreditScore: s.minCreditScore,
          interestRatePct: s.interestRatePct,
          status: "pending_approval" as const,
          proposedBy: "Menya AI",
          aiRecommendation: s.rationale,
        }))
      )
      setLoading(false)
    }, 800)
  }

  return { loading, suggestions, load }
}

export function ProductsPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const router = useRouter()
  const [products, setProducts] = useState<LoanProduct[] | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<LoanProduct | null>(null)
  const [removing, setRemoving] = useState<LoanProduct | null>(null)
  const [rejecting, setRejecting] = useState<LoanProduct | null>(null)
  const [rejectNote, setRejectNote] = useState("")
  const ai = useAiSuggestions(type, user?.institutionId)
  const [dismissedAi, setDismissedAi] = useState<Set<string>>(new Set())

  const people = institutionKindConfig[type].people
  const role = user?.role as InstitutionRole | undefined
  const canManage = role ? can(role, "products", "edit") : false
  const canPropose = role ? can(role, "products", "create") : false

  function load() {
    if (!user?.institutionId) return
    const p = getProducts(user.institutionId, type)
    setProducts(p)
    if (canManage) ai.load(p.map((x) => x.name))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.institutionId, type])

  useEffect(() => {
    if (user && !canPropose) router.replace(`/${type}/dashboard`)
  }, [user, canPropose, router, type])

  if (!user || !canPropose || products === null) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    )
  }

  function handleToggle(product: LoanProduct) {
    if (!user?.institutionId) return
    toggleProductStatus(user.institutionId, type, product.id)
    toast.success(`${product.name} is now ${product.status === "active" ? "paused" : "active"}.`)
    load()
  }

  function confirmRemove() {
    if (!removing || !user?.institutionId) return
    removeProduct(user.institutionId, type, removing.id)
    toast.success(`${removing.name} was removed.`)
    setRemoving(null)
    load()
  }

  function handleApprove(product: LoanProduct) {
    if (!user?.institutionId) return
    // AI-proposed products aren't in storage yet — add them directly as active
    if (product.id.startsWith("ai-")) {
      addProduct(user.institutionId, type, { ...product, status: "active" })
      setDismissedAi((prev) => new Set([...prev, product.id]))
      toast.success(`${product.name} is now active.`)
      load()
      return
    }
    approveProduct(user.institutionId, type, product.id)
    toast.success(`${product.name} is now active.`)
    load()
  }

  function confirmReject() {
    if (!rejecting || !user?.institutionId || !rejectNote.trim()) return
    // AI-proposed products are just dismissed locally
    if (rejecting.id.startsWith("ai-")) {
      setDismissedAi((prev) => new Set([...prev, rejecting.id]))
      toast.success(`${rejecting.name} was dismissed.`)
      setRejecting(null)
      setRejectNote("")
      return
    }
    rejectProduct(user.institutionId, type, rejecting.id, rejectNote.trim())
    toast.success(`${rejecting.name} wasn't approved.`)
    setRejecting(null)
    setRejectNote("")
    load()
  }

  const visibleProducts = canManage
    ? products
    : products.filter((p) => p.status !== "rejected" || p.proposedBy === user.name)

  const visibleAi = canManage
    ? ai.suggestions.filter((s) => !dismissedAi.has(s.id))
    : []

  const allPending = [
    ...visibleProducts.filter((p) => p.status === "pending_approval"),
    ...visibleAi,
  ]
  const pending = allPending
  const active = visibleProducts.filter((p) => p.status === "active")
  const paused = visibleProducts.filter((p) => p.status === "paused")
  const rejected = visibleProducts.filter((p) => p.status === "rejected")

  const cardProps = (product: LoanProduct) => ({
    product,
    canManage,
    onEdit: () => { setEditing(product); setFormOpen(true) },
    onToggle: () => handleToggle(product),
    onRemove: () => setRemoving(product),
    onApprove: () => handleApprove(product),
    onReject: () => { setRejecting(product); setRejectNote("") },
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <PageHeader
          title="Loan Products"
          subtitle={
            canManage
              ? `The products Menya scoring matches ${people.toLowerCase()} against.`
              : `Products available to ${people.toLowerCase()}. Propose a new one for your admin to review.`
          }
        />
        {!canManage ? (
          <Button onClick={() => router.push(`/${type}/products/new`)}>
            <IconPlus className="size-4" />
            Propose a product
          </Button>
        ) : null}
      </div>

      {visibleProducts.length === 0 && visibleAi.length === 0 ? (
        <EmptyState
          icon={IconPackage}
          title="No products yet"
          description="Add a loan product so Menya knows what to match customers against."
        />
      ) : (
        <div className="flex flex-col gap-8">
          {(ai.loading || pending.length > 0) && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-foreground">Pending review</h2>
                {ai.loading && canManage ? (
                  <IconRefresh className="size-3.5 animate-spin text-muted-foreground" />
                ) : pending.length > 0 ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-warning/15 text-[11px] font-semibold text-warning">
                    {pending.length}
                  </span>
                ) : null}
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {ai.loading && canManage && pending.length === 0
                  ? Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="h-64 animate-pulse rounded-xl bg-muted" />
                    ))
                  : pending.map((p) => <ProductCard key={p.id} {...cardProps(p)} />)}
              </div>
            </section>
          )}

          {active.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-foreground">Active</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {active.map((p) => <ProductCard key={p.id} {...cardProps(p)} />)}
              </div>
            </section>
          )}

          {paused.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-foreground">Paused</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {paused.map((p) => <ProductCard key={p.id} {...cardProps(p)} />)}
              </div>
            </section>
          )}

          {rejected.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-foreground">Not approved</h2>
              <p className="-mt-1 text-xs text-muted-foreground">
                {canManage
                  ? "These proposals were declined. The proposer can see the note below."
                  : "Your admin left a note on why these weren't approved."}
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {rejected.map((p) => <ProductCard key={p.id} {...cardProps(p)} />)}
              </div>
            </section>
          )}
        </div>
      )}

      <ProductFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        type={type}
        institutionId={user.institutionId ?? ""}
        product={editing}
        onSaved={load}
      />

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Remove this product?"
        description={`${removing?.name ?? ""} will no longer be matched against customers. This can't be undone.`}
        confirmLabel="Remove"
        confirmVariant="destructive"
        isPending={false}
        onConfirm={confirmRemove}
      />

      <Dialog open={rejecting !== null} onOpenChange={(open) => !open && setRejecting(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Why isn&apos;t this ready?</DialogTitle>
          </DialogHeader>
          <p className="px-4 text-sm text-muted-foreground">
            {rejecting?.proposedBy} will see this note on their proposal.
          </p>
          <textarea
            rows={3}
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            placeholder="e.g. The rate is higher than our other products for this risk band."
            className="mx-4 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button variant="destructive" disabled={!rejectNote.trim()} onClick={confirmReject}>
              Send note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
