"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  consentPolicyText,
  dataProcessingAgreementText,
  dataSourceOptions,
  expectedRecordsOptions,
} from "@/features/institution/config"
import {
  institutionDataAgreementsSchema,
  type InstitutionDataAgreementsValues,
} from "@/lib/schemas/institution-registration"

export function DataAgreementsStep({
  defaultValues,
  onNext,
  onBack,
}: {
  defaultValues: Partial<InstitutionDataAgreementsValues>
  onNext: (values: InstitutionDataAgreementsValues) => void
  onBack: () => void
}) {
  const [openSheet, setOpenSheet] = useState<"processing" | "consent" | null>(null)
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InstitutionDataAgreementsValues>({
    resolver: zodResolver(institutionDataAgreementsSchema),
    defaultValues: {
      dataSources: defaultValues.dataSources ?? [],
      expectedRecordsPerMonth: defaultValues.expectedRecordsPerMonth ?? "",
      dataProcessingAgreed: defaultValues.dataProcessingAgreed ?? false,
      consentPolicyAgreed: defaultValues.consentPolicyAgreed ?? false,
    },
  })

  return (
    <>
      <form onSubmit={handleSubmit(onNext)} noValidate className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground">Data & agreements</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">What you&apos;ll send Menya, and the ground rules.</p>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Data sources you&apos;ll send</Label>
          <Controller
            control={control}
            name="dataSources"
            render={({ field }) => (
              <div className="flex flex-col gap-2">
                {dataSourceOptions.map((option) => {
                  const checked = field.value.includes(option.id)
                  return (
                    <label key={option.id} className="flex items-center gap-2.5 text-sm text-foreground">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) =>
                          field.onChange(v ? [...field.value, option.id] : field.value.filter((id) => id !== option.id))
                        }
                      />
                      {option.label}
                    </label>
                  )
                })}
              </div>
            )}
          />
          {errors.dataSources ? <p className="text-xs text-destructive">{errors.dataSources.message}</p> : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="expectedRecordsPerMonth">Expected records per month</Label>
          <Controller
            control={control}
            name="expectedRecordsPerMonth"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="expectedRecordsPerMonth"
                  className="!h-11 w-full sm:w-72"
                  aria-invalid={!!errors.expectedRecordsPerMonth}
                >
                  <SelectValue placeholder="Choose an estimate" />
                </SelectTrigger>
                <SelectContent>
                  {expectedRecordsOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.expectedRecordsPerMonth ? (
            <p className="text-xs text-destructive">{errors.expectedRecordsPerMonth.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-4">
          <Controller
            control={control}
            name="dataProcessingAgreed"
            render={({ field }) => (
              <label className="flex items-start gap-2.5 text-sm text-foreground">
                <Checkbox checked={field.value} onCheckedChange={field.onChange} className="mt-0.5" />
                <span>
                  I agree to Menya&apos;s{" "}
                  <button
                    type="button"
                    onClick={() => setOpenSheet("processing")}
                    className="font-medium text-primary hover:underline"
                  >
                    data-processing agreement
                  </button>
                  .
                </span>
              </label>
            )}
          />
          {errors.dataProcessingAgreed ? (
            <p className="text-xs text-destructive">{errors.dataProcessingAgreed.message}</p>
          ) : null}

          <Controller
            control={control}
            name="consentPolicyAgreed"
            render={({ field }) => (
              <label className="flex items-start gap-2.5 text-sm text-foreground">
                <Checkbox checked={field.value} onCheckedChange={field.onChange} className="mt-0.5" />
                <span>
                  I agree to Menya&apos;s{" "}
                  <button
                    type="button"
                    onClick={() => setOpenSheet("consent")}
                    className="font-medium text-primary hover:underline"
                  >
                    consent policy
                  </button>
                  .
                </span>
              </label>
            )}
          />
          {errors.consentPolicyAgreed ? (
            <p className="text-xs text-destructive">{errors.consentPolicyAgreed.message}</p>
          ) : null}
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

      <Sheet open={openSheet === "processing"} onOpenChange={(open) => !open && setOpenSheet(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Data-processing agreement</SheetTitle>
            <SheetDescription>{dataProcessingAgreementText}</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>

      <Sheet open={openSheet === "consent"} onOpenChange={(open) => !open && setOpenSheet(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Menya consent policy</SheetTitle>
            <SheetDescription>{consentPolicyText}</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </>
  )
}
