"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { ProductFormFields } from "@/features/institution/product-form-fields"
import { productFormDefaults, productFormSchema, type ProductFormValues } from "@/features/institution/product-form-schema"
import { addProduct, updateProduct } from "@/lib/data/loan-products"
import type { LoanProduct } from "@/types/loan-product"
import type { InstitutionKind } from "@/types/registration"

/** Admin-only: add or edit a product that's already live. A Loan Officer proposing a new one uses its own page. */
export function ProductFormSheet({
  open,
  onOpenChange,
  type,
  institutionId,
  product,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: InstitutionKind
  institutionId: string
  product: LoanProduct | null
  onSaved: () => void
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: productFormDefaults(product),
  })

  useEffect(() => {
    if (open) reset(productFormDefaults(product))
  }, [open, product, reset])

  async function onSubmit(values: ProductFormValues) {
    if (product) {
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
          <SheetTitle>{product ? "Edit product" : "Add product"}</SheetTitle>
          <SheetDescription>
            This is what Menya scoring matches customers against — the amount, term and minimum credit score it
            takes to qualify.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          <ProductFormFields register={register} errors={errors} />
        </form>
        <SheetFooter>
          <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
            {product ? "Save changes" : "Add product"}
          </Button>
          <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
