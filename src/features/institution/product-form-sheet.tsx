"use client"

import { useEffect, useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { cn } from "cn"
import { IconSparkles } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { addProduct, proposeProduct, updateProduct } from "@/lib/data/loan-products"
import { getProductRecommendation } from "@/lib/data/product-recommendation"
import type { LoanProduct } from "@/types/loan-product"
import type { InstitutionKind } from "@/types/registration"

const formSchema = z
  .object({
    name: z.string().min(2, "Enter a product name"),
    description: z.string().min(10, "Describe who this product is for"),
    minAmount: z.number("Enter a minimum amount").int().positive("Enter a minimum amount"),
    maxAmount: z.number("Enter a maximum amount").int().positive("Enter a maximum amount"),
    minTermMonths: z.number("Enter a minimum term").int().positive("Enter a minimum term"),
    maxTermMonths: z.number("Enter a maximum term").int().positive("Enter a maximum term"),
    minCreditScore: z.number("Enter a credit score").int().min(0).max(100, "Score must be 0–100"),
    interestRatePct: z.number("Enter an interest rate").positive("Enter an interest rate"),
  })
  .refine((v) => v.maxAmount >= v.minAmount, {
    message: "Maximum amount must be at least the minimum",
    path: ["maxAmount"],
  })
  .refine((v) => v.maxTermMonths >= v.minTermMonths, {
    message: "Maximum term must be at least the minimum",
    path: ["maxTermMonths"],
  })

type FormValues = z.infer<typeof formSchema>

function defaultsFor(product: LoanProduct | null): FormValues {
  if (product) {
    return {
      name: product.name,
      description: product.description,
      minAmount: product.minAmount,
      maxAmount: product.maxAmount,
      minTermMonths: product.minTermMonths,
      maxTermMonths: product.maxTermMonths,
      minCreditScore: product.minCreditScore,
      interestRatePct: product.interestRatePct,
    }
  }
  return {
    name: "",
    description: "",
    minAmount: 0,
    maxAmount: 0,
    minTermMonths: 0,
    maxTermMonths: 0,
    minCreditScore: 0,
    interestRatePct: 0,
  }
}

export function ProductFormSheet({
  open,
  onOpenChange,
  type,
  institutionId,
  product,
  onSaved,
  mode = "manage",
  proposedByName,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: InstitutionKind
  institutionId: string
  product: LoanProduct | null
  onSaved: () => void
  /** "propose" is for a Loan Officer: the product goes live only once an Admin approves it. */
  mode?: "manage" | "propose"
  proposedByName?: string
}) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultsFor(product),
  })

  useEffect(() => {
    if (open) reset(defaultsFor(product))
  }, [open, product, reset])

  const watched = watch(["minAmount", "maxAmount", "minTermMonths", "maxTermMonths", "minCreditScore", "interestRatePct"])
  const recommendation = useMemo(() => {
    const [minAmount, maxAmount, minTermMonths, maxTermMonths, minCreditScore, interestRatePct] = watched
    if (!minAmount || !maxAmount || !minTermMonths || !maxTermMonths) return null
    return getProductRecommendation({
      minAmount,
      maxAmount,
      minTermMonths,
      maxTermMonths,
      minCreditScore: minCreditScore || 0,
      interestRatePct: interestRatePct || 0,
    })
  }, [watched])

  async function onSubmit(values: FormValues) {
    if (mode === "propose") {
      const rec = getProductRecommendation(values)
      proposeProduct(institutionId, type, values, proposedByName ?? "Loan Officer", rec.message)
      toast.success(`${values.name} was submitted for approval.`)
    } else if (product) {
      updateProduct(institutionId, type, product.id, values)
      toast.success(`${values.name} was updated.`)
    } else {
      addProduct(institutionId, type, { ...values, status: "active" })
      toast.success(`${values.name} was added.`)
    }
    onSaved()
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{mode === "propose" ? "Propose a product" : product ? "Edit product" : "Add product"}</SheetTitle>
          <SheetDescription>
            {mode === "propose"
              ? "Your institution's admin reviews this before it goes live."
              : "This is what Menya scoring matches customers against — the amount, term and minimum credit score it takes to qualify."}
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Product name</Label>
            <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
            {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              rows={3}
              {...register("description")}
              aria-invalid={!!errors.description}
              className={cn(
                "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                errors.description && "border-destructive"
              )}
            />
            {errors.description ? (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="minAmount">Minimum amount (RWF)</Label>
              <Input id="minAmount" type="number" inputMode="numeric" {...register("minAmount", { valueAsNumber: true })} />
              {errors.minAmount ? <p className="text-xs text-destructive">{errors.minAmount.message}</p> : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="maxAmount">Maximum amount (RWF)</Label>
              <Input id="maxAmount" type="number" inputMode="numeric" {...register("maxAmount", { valueAsNumber: true })} />
              {errors.maxAmount ? <p className="text-xs text-destructive">{errors.maxAmount.message}</p> : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="minTermMonths">Minimum term (months)</Label>
              <Input id="minTermMonths" type="number" inputMode="numeric" {...register("minTermMonths", { valueAsNumber: true })} />
              {errors.minTermMonths ? (
                <p className="text-xs text-destructive">{errors.minTermMonths.message}</p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="maxTermMonths">Maximum term (months)</Label>
              <Input id="maxTermMonths" type="number" inputMode="numeric" {...register("maxTermMonths", { valueAsNumber: true })} />
              {errors.maxTermMonths ? (
                <p className="text-xs text-destructive">{errors.maxTermMonths.message}</p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="minCreditScore">Minimum credit score</Label>
              <Input id="minCreditScore" type="number" inputMode="numeric" {...register("minCreditScore", { valueAsNumber: true })} />
              {errors.minCreditScore ? (
                <p className="text-xs text-destructive">{errors.minCreditScore.message}</p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="interestRatePct">Interest rate (% / year)</Label>
              <Input id="interestRatePct" type="number" step="0.1" inputMode="decimal" {...register("interestRatePct", { valueAsNumber: true })} />
              {errors.interestRatePct ? (
                <p className="text-xs text-destructive">{errors.interestRatePct.message}</p>
              ) : null}
            </div>
          </div>

          {mode === "propose" && recommendation ? (
            <div
              className={cn(
                "flex items-start gap-2 rounded-lg border p-3 text-xs",
                recommendation.verdict === "good_fit"
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-warning-border bg-warning-soft text-warning"
              )}
            >
              <IconSparkles className="mt-0.5 size-3.5 shrink-0" />
              <span>
                <span className="font-medium">Menya says: </span>
                {recommendation.message}
              </span>
            </div>
          ) : null}
        </form>
        <SheetFooter>
          <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
            {mode === "propose" ? "Submit for approval" : product ? "Save changes" : "Add product"}
          </Button>
          <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
