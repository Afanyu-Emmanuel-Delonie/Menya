"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { institutionKindConfig } from "@/features/institution/config"
import { institutionOrgSchema, type InstitutionOrgValues } from "@/lib/schemas/institution-registration"
import { rwandaDistricts } from "@/lib/schemas/auth"
import type { InstitutionKind } from "@/types/registration"

export function OrgStep({
  kind,
  defaultValues,
  onNext,
  onBack,
}: {
  kind: InstitutionKind
  defaultValues: Partial<InstitutionOrgValues>
  onNext: (values: InstitutionOrgValues) => void
  onBack: () => void
}) {
  const config = institutionKindConfig[kind]
  const {
    register,
    control,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<InstitutionOrgValues>({
    resolver: zodResolver(institutionOrgSchema),
    defaultValues: {
      legalName: defaultValues.legalName ?? "",
      licenceNumber: defaultValues.licenceNumber ?? "",
      tin: defaultValues.tin ?? "",
      headOfficeDistrict: defaultValues.headOfficeDistrict ?? "",
      branchCount: defaultValues.branchCount ?? "",
    },
  })

  useEffect(() => {
    setFocus("legalName")
  }, [setFocus])

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground">Organisation details</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Tell us about your {config.label.toLowerCase()}.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="legalName">Legal name</Label>
          <Input
            id="legalName"
            autoComplete="organization"
            aria-invalid={!!errors.legalName}
            aria-describedby={errors.legalName ? "legalName-error" : undefined}
            className="h-11"
            {...register("legalName")}
          />
          {errors.legalName ? (
            <p id="legalName-error" className="text-xs text-destructive">
              {errors.legalName.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="licenceNumber">{config.licenceLabel}</Label>
          <Input
            id="licenceNumber"
            aria-invalid={!!errors.licenceNumber}
            aria-describedby={errors.licenceNumber ? "licenceNumber-error" : "licenceNumber-help"}
            className="h-11"
            {...register("licenceNumber")}
          />
          <p id="licenceNumber-help" className="text-xs text-muted-foreground">
            {config.licenceHelp}
          </p>
          {errors.licenceNumber ? (
            <p id="licenceNumber-error" className="text-xs text-destructive">
              {errors.licenceNumber.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tin">Tax Identification Number (TIN)</Label>
          <Input
            id="tin"
            inputMode="numeric"
            aria-invalid={!!errors.tin}
            aria-describedby={errors.tin ? "tin-error" : undefined}
            className="h-11"
            {...register("tin")}
          />
          {errors.tin ? (
            <p id="tin-error" className="text-xs text-destructive">
              {errors.tin.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="headOfficeDistrict">Head-office district</Label>
          <Controller
            control={control}
            name="headOfficeDistrict"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="headOfficeDistrict" className="!h-11 w-full" aria-invalid={!!errors.headOfficeDistrict}>
                  <SelectValue placeholder="Choose a district" />
                </SelectTrigger>
                <SelectContent>
                  {rwandaDistricts.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.headOfficeDistrict ? (
            <p className="text-xs text-destructive">{errors.headOfficeDistrict.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="branchCount">Number of branches</Label>
          <Input
            id="branchCount"
            inputMode="numeric"
            placeholder="e.g. 6"
            aria-invalid={!!errors.branchCount}
            aria-describedby={errors.branchCount ? "branchCount-error" : undefined}
            className="h-11"
            {...register("branchCount")}
          />
          {errors.branchCount ? (
            <p id="branchCount-error" className="text-xs text-destructive">
              {errors.branchCount.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" className="h-11" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" className="h-11" disabled={isSubmitting}>
          Continue
        </Button>
      </div>
    </form>
  )
}
