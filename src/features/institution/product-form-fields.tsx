import type { FieldErrors, UseFormRegister } from "react-hook-form"
import { cn } from "cn"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ProductFormValues } from "@/features/institution/product-form-schema"

export function ProductFormFields({
  register,
  errors,
}: {
  register: UseFormRegister<ProductFormValues>
  errors: FieldErrors<ProductFormValues>
}) {
  return (
    <>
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
        {errors.description ? <p className="text-xs text-destructive">{errors.description.message}</p> : null}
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
          {errors.minTermMonths ? <p className="text-xs text-destructive">{errors.minTermMonths.message}</p> : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="maxTermMonths">Maximum term (months)</Label>
          <Input id="maxTermMonths" type="number" inputMode="numeric" {...register("maxTermMonths", { valueAsNumber: true })} />
          {errors.maxTermMonths ? <p className="text-xs text-destructive">{errors.maxTermMonths.message}</p> : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="minCreditScore">Minimum credit score</Label>
          <Input id="minCreditScore" type="number" inputMode="numeric" {...register("minCreditScore", { valueAsNumber: true })} />
          {errors.minCreditScore ? <p className="text-xs text-destructive">{errors.minCreditScore.message}</p> : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="interestRatePct">Interest rate (% / year)</Label>
          <Input id="interestRatePct" type="number" step="0.1" inputMode="decimal" {...register("interestRatePct", { valueAsNumber: true })} />
          {errors.interestRatePct ? <p className="text-xs text-destructive">{errors.interestRatePct.message}</p> : null}
        </div>
      </div>
    </>
  )
}
