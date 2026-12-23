"use client"

import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import type { SecuritySettings } from "@/lib/data/settings"

const formSchema = z.object({
  requireTwoFactor: z.boolean(),
  sessionTimeoutMinutes: z.number().int().min(5, "Must be at least 5 minutes"),
  auditLogRetentionDays: z.number().int().min(30, "Must be at least 30 days"),
})

type FormValues = z.infer<typeof formSchema>

export function SecuritySettingsForm({ settings }: { settings: SecuritySettings }) {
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
      body: JSON.stringify({ security: values }),
    })

    if (!response.ok) {
      const data = await response.json().catch(() => null)
      toast.error(data?.error ?? "Something went wrong")
      return
    }

    toast.success("Security settings saved")
    router.refresh()
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-semibold text-foreground">Security & compliance</h2>
        <p className="text-xs text-muted-foreground">
          Applies to every staff account — Super Admin included.
        </p>
      </div>

      <Controller
        control={control}
        name="requireTwoFactor"
        render={({ field }) => (
          <label className="group/field-label flex items-start justify-between gap-4 rounded-lg border border-border p-3">
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">Require two-factor authentication</span>
              <span className="text-xs text-muted-foreground">
                All staff must verify sign-in with a second factor.
              </span>
            </span>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </label>
        )}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sessionTimeoutMinutes">Staff session timeout (minutes)</Label>
          <Input
            id="sessionTimeoutMinutes"
            type="number"
            min={5}
            {...register("sessionTimeoutMinutes", { valueAsNumber: true })}
            aria-invalid={!!errors.sessionTimeoutMinutes}
          />
          {errors.sessionTimeoutMinutes ? (
            <p className="text-xs text-destructive">{errors.sessionTimeoutMinutes.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="auditLogRetentionDays">Audit log retention (days)</Label>
          <Input
            id="auditLogRetentionDays"
            type="number"
            min={30}
            {...register("auditLogRetentionDays", { valueAsNumber: true })}
            aria-invalid={!!errors.auditLogRetentionDays}
          />
          {errors.auditLogRetentionDays ? (
            <p className="text-xs text-destructive">{errors.auditLogRetentionDays.message}</p>
          ) : null}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
