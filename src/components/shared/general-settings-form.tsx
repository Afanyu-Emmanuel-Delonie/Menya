"use client"

import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { GeneralSettings } from "@/lib/data/settings"

const timezoneOptions = [
  { value: "Africa/Kigali", label: "Africa/Kigali (CAT)" },
  { value: "Africa/Nairobi", label: "Africa/Nairobi (EAT)" },
  { value: "UTC", label: "UTC" },
]

const formSchema = z.object({
  platformName: z.string().min(2, "Enter a platform name"),
  supportEmail: z.string().email("Enter a valid email"),
  timezone: z.string().min(1, "Choose a timezone"),
  dataRetentionMonths: z.number().int().min(1, "Must be at least 1 month"),
  maintenanceMode: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

export function GeneralSettingsForm({ settings }: { settings: GeneralSettings }) {
  const router = useRouter()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: settings,
  })

  async function onSubmit(values: FormValues) {
    const response = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ general: values }),
    })

    if (!response.ok) {
      const data = await response.json().catch(() => null)
      toast.error(data?.error ?? "Something went wrong")
      return
    }

    toast.success("General settings saved")
    router.refresh()
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-semibold text-foreground">Platform</h2>
        <p className="text-xs text-muted-foreground">
          Basic details shown across Menya and used in staff and institution emails.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="platformName">Platform name</Label>
          <Input id="platformName" {...register("platformName")} aria-invalid={!!errors.platformName} />
          {errors.platformName ? (
            <p className="text-xs text-destructive">{errors.platformName.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="supportEmail">Support email</Label>
          <Input
            id="supportEmail"
            type="email"
            {...register("supportEmail")}
            aria-invalid={!!errors.supportEmail}
          />
          {errors.supportEmail ? (
            <p className="text-xs text-destructive">{errors.supportEmail.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="timezone">Timezone</Label>
          <Controller
            control={control}
            name="timezone"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="timezone" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timezoneOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dataRetentionMonths">Member data retention (months)</Label>
          <Input
            id="dataRetentionMonths"
            type="number"
            min={1}
            {...register("dataRetentionMonths", { valueAsNumber: true })}
            aria-invalid={!!errors.dataRetentionMonths}
          />
          {errors.dataRetentionMonths ? (
            <p className="text-xs text-destructive">{errors.dataRetentionMonths.message}</p>
          ) : null}
        </div>
      </div>

      <Controller
        control={control}
        name="maintenanceMode"
        render={({ field }) => (
          <label className="group/field-label flex items-start justify-between gap-4 rounded-lg border border-border p-3">
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">Maintenance mode</span>
              <span className="text-xs text-muted-foreground">
                Pauses data uploads and scoring for every institution. Staff can still sign in.
              </span>
            </span>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </label>
        )}
      />

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
