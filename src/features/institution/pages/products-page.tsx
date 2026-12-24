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
} from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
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
import { approveProduct, getProducts, rejectProduct, removeProduct, toggleProductStatus } from "@/lib/data/loan-products"
import { can } from "@/lib/roles"
import { useAuth } from "@/lib/auth/use-auth"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import type { LoanProduct, LoanProductStatus } from "@/types/loan-product"
import type { InstitutionKind } from "@/types/registration"

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`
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

export function ProductsPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const router = useRouter()
  const [products, setProducts] = useState<LoanProduct[] | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<LoanProduct | null>(null)
  const [removing, setRemoving] = useState<LoanProduct | null>(null)
  const [rejecting, setRejecting] = useState<LoanProduct | null>(null)
  const [rejectNote, setRejectNote] = useState("")

  const people = institutionKindConfig[type].people
  const role = user?.role as InstitutionRole | undefined
  const canManage = role ? can(role, "products", "edit") : false
  const canPropose = role ? can(role, "products", "create") : false

  function load() {
    if (!user?.institutionId) return
    setProducts(getProducts(user.institutionId, type))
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
            <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />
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
    approveProduct(user.institutionId, type, product.id)
    toast.success(`${product.name} is now active.`)
    load()
  }

  function confirmReject() {
    if (!rejecting || !user?.institutionId || !rejectNote.trim()) return
    rejectProduct(user.institutionId, type, rejecting.id, rejectNote.trim())
    toast.success(`${rejecting.name} wasn't approved.`)
    setRejecting(null)
    setRejectNote("")
    load()
  }

  const visibleProducts = canManage
    ? products
    : products.filter((p) => p.status !== "rejected" || p.proposedBy === user.name)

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
        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
        >
          <IconPlus className="size-4" />
          {canManage ? "Add product" : "Propose a product"}
        </Button>
      </div>

      {visibleProducts.length === 0 ? (
        <EmptyState
          icon={IconPackage}
          title="No products yet"
          description="Add a loan product so Menya knows what to match customers against."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <div key={product.id} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-heading text-sm font-semibold text-foreground">{product.name}</h3>
                <StatusBadge label={statusLabel[product.status]} tone={statusTone[product.status]} />
              </div>
              <p className="text-xs text-muted-foreground">{product.description}</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <span className="text-muted-foreground">Amount</span>
                <span className="text-right font-mono tabular-nums text-foreground">
                  {formatRwf(product.minAmount)}–{formatRwf(product.maxAmount)}
                </span>
                <span className="text-muted-foreground">Term</span>
                <span className="text-right font-mono tabular-nums text-foreground">
                  {product.minTermMonths}–{product.maxTermMonths} months
                </span>
                <span className="text-muted-foreground">Minimum credit score</span>
                <span className="text-right font-mono tabular-nums text-foreground">{product.minCreditScore}</span>
                <span className="text-muted-foreground">Interest rate</span>
                <span className="text-right font-mono tabular-nums text-foreground">{product.interestRatePct}%</span>
              </div>

              {product.proposedBy ? (
                <p className="text-xs text-muted-foreground">Proposed by {product.proposedBy}</p>
              ) : null}

              {product.status === "pending_approval" && product.aiRecommendation ? (
                <div className="flex items-start gap-1.5 rounded-lg border border-warning-border bg-warning-soft p-2.5 text-xs text-warning">
                  <IconSparkles className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    <span className="font-medium">Menya says: </span>
                    {product.aiRecommendation}
                  </span>
                </div>
              ) : null}

              {product.status === "rejected" && product.reviewNote ? (
                <div className="rounded-lg border border-border bg-muted/40 p-2.5 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Admin&apos;s note: </span>
                  {product.reviewNote}
                </div>
              ) : null}

              {canManage && product.status === "pending_approval" ? (
                <div className="mt-auto flex items-center gap-1.5 border-t border-border pt-3">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => handleApprove(product)}>
                    <IconCheck className="size-3.5" />
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setRejecting(product)
                      setRejectNote("")
                    }}
                  >
                    <IconX className="size-3.5 text-destructive" />
                    Don&apos;t approve
                  </Button>
                </div>
              ) : canManage && (product.status === "active" || product.status === "paused") ? (
                <div className="mt-auto flex items-center gap-1.5 border-t border-border pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setEditing(product)
                      setFormOpen(true)
                    }}
                  >
                    <IconPencil className="size-3.5" />
                    Edit
                  </Button>
                  <Button variant="outline" size="icon-sm" aria-label="Pause or activate" onClick={() => handleToggle(product)}>
                    {product.status === "active" ? (
                      <IconPlayerPause className="size-4" />
                    ) : (
                      <IconPlayerPlay className="size-4" />
                    )}
                  </Button>
                  <Button variant="outline" size="icon-sm" aria-label="Remove" onClick={() => setRemoving(product)}>
                    <IconTrash className="size-4 text-destructive" />
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <ProductFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        type={type}
        institutionId={user.institutionId ?? ""}
        product={editing}
        onSaved={load}
        mode={canManage ? "manage" : "propose"}
        proposedByName={user.name}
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
