"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  institutionAdminContactSchema,
  type InstitutionAdminContactValues,
} from "@/lib/schemas/institution-registration"

export function AdminContactStep({
  defaultValues,
  onNext,
  onBack,
}: {
  defaultValues: Partial<InstitutionAdminContactValues>
  onNext: (values: InstitutionAdminContactValues) => void
  onBack: () => void
}) {
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<InstitutionAdminContactValues>({
    resolver: zodResolver(institutionAdminContactSchema),
    defaultValues: {
      fullName: defaultValues.fullName ?? "",
      jobTitle: defaultValues.jobTitle ?? "",
      email: defaultValues.email ?? "",
      phone: defaultValues.phone ?? "",
    },
  })

  useEffect(() => {
    setFocus("fullName")
  }, [setFocus])

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground">Admin contact</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">This person becomes your first Admin.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            autoComplete="name"
            aria-invalid={!!errors.fullName}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            className="h-11"
            {...register("fullName")}
          />
          {errors.fullName ? (
            <p id="fullName-error" className="text-xs text-destructive">
              {errors.fullName.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="jobTitle">Job title</Label>
          <Input
            id="jobTitle"
            autoComplete="organization-title"
            placeholder="e.g. Head of Retail"
            aria-invalid={!!errors.jobTitle}
            aria-describedby={errors.jobTitle ? "jobTitle-error" : undefined}
            className="h-11"
            {...register("jobTitle")}
          />
          {errors.jobTitle ? (
            <p id="jobTitle-error" className="text-xs text-destructive">
              {errors.jobTitle.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Work email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="h-11"
            {...register("email")}
          />
          {errors.email ? (
            <p id="email-error" className="text-xs text-destructive">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="phone">Phone number</Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="07XX XXX XXX"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className="h-11"
            {...register("phone")}
          />
          {errors.phone ? (
            <p id="phone-error" className="text-xs text-destructive">
              {errors.phone.message}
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
