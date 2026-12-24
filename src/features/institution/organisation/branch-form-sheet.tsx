"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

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
import { addBranch, updateBranch } from "@/lib/data/branches"
import type { Branch } from "@/types/branch"
import type { InstitutionKind } from "@/types/registration"

const formSchema = z.object({
  name: z.string().min(2, "Enter a branch name"),
  code: z.string().min(2, "Enter a branch code"),
  district: z.string().min(1, "Enter a district"),
  sector: z.string().min(1, "Enter a sector"),
  address: z.string().min(2, "Enter an address"),
  managerName: z.string().min(2, "Enter the branch manager's name"),
})

type FormValues = z.infer<typeof formSchema>

function defaultsFor(branch: Branch | null): FormValues {
  if (branch) {
    return {
      name: branch.name,
      code: branch.code,
      district: branch.district,
      sector: branch.sector,
      address: branch.address,
      managerName: branch.managerName,
    }
  }
  return { name: "", code: "", district: "", sector: "", address: "", managerName: "" }
}

export function BranchFormSheet({
  open,
  onOpenChange,
  type,
  institutionId,
  branch,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: InstitutionKind
  institutionId: string
  branch: Branch | null
  onSaved: () => void
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: defaultsFor(branch) })

  useEffect(() => {
    if (open) reset(defaultsFor(branch))
  }, [open, branch, reset])

  async function onSubmit(values: FormValues) {
    if (branch) {
      updateBranch(institutionId, type, branch.id, values)
      toast.success(`${values.name} was updated.`)
    } else {
      addBranch(institutionId, type, { ...values, status: "active" })
      toast.success(`${values.name} was added.`)
    }
    onSaved()
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{branch ? "Edit branch" : "Add a branch"}</SheetTitle>
          <SheetDescription>Customers, applications and team members can belong to this branch.</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="branch-name">Branch name</Label>
            <Input id="branch-name" {...register("name")} aria-invalid={!!errors.name} />
            {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="branch-code">Branch code</Label>
            <Input id="branch-code" className="font-mono" {...register("code")} aria-invalid={!!errors.code} />
            {errors.code ? <p className="text-xs text-destructive">{errors.code.message}</p> : null}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="branch-district">District</Label>
              <Input id="branch-district" {...register("district")} aria-invalid={!!errors.district} />
              {errors.district ? <p className="text-xs text-destructive">{errors.district.message}</p> : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="branch-sector">Sector</Label>
              <Input id="branch-sector" {...register("sector")} aria-invalid={!!errors.sector} />
              {errors.sector ? <p className="text-xs text-destructive">{errors.sector.message}</p> : null}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="branch-address">Address</Label>
            <Input id="branch-address" {...register("address")} aria-invalid={!!errors.address} />
            {errors.address ? <p className="text-xs text-destructive">{errors.address.message}</p> : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="branch-manager">Branch manager</Label>
            <Input id="branch-manager" {...register("managerName")} aria-invalid={!!errors.managerName} />
            {errors.managerName ? <p className="text-xs text-destructive">{errors.managerName.message}</p> : null}
          </div>
        </form>
        <SheetFooter>
          <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
            {branch ? "Save changes" : "Add branch"}
          </Button>
          <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
