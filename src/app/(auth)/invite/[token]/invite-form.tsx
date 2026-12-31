"use client"

import { useState } from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { IconCircleCheck, IconEye, IconEyeOff, IconHourglassOff } from "@tabler/icons-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { PasswordStrength } from "@/components/auth/password-strength"
import { newPasswordSchema } from "@/lib/schemas/auth"
import { z } from "zod"

type Values = z.infer<typeof newPasswordSchema>

// The prototype has no backend to look up a real invite, so every live token
// shows the same demo institution and role.
const demoInvite = { institution: "Bank of Kigali", role: "Loan Officer", email: "newofficer@bk.menya.test" }

export function InviteForm({ expired }: { expired: boolean }) {
  const [done, setDone] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(newPasswordSchema), defaultValues: { password: "", confirmPassword: "" } })

  if (expired) {
    return (
      <AuthShell title="This invite has expired" subtitle="">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <IconHourglassOff className="size-7" />
          </span>
          <p className="text-sm text-muted-foreground">
            Ask whoever invited you to send a new invite link.
          </p>
          <Button render={<Link href="/login" />} nativeButton={false} variant="outline" className="h-11 w-full">
            Back to sign in
          </Button>
        </div>
      </AuthShell>
    )
  }

  if (done) {
    return (
      <AuthShell title="You're all set" subtitle="">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
            <IconCircleCheck className="size-7" />
          </span>
          <p className="text-sm text-muted-foreground">
            Your account at {demoInvite.institution} is ready. Sign in to get started.
          </p>
          <Button render={<Link href="/login" />} nativeButton={false} className="h-11 w-full">
            Sign in
          </Button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="You've been invited to Menya"
      subtitle={`${demoInvite.institution} invited you as ${demoInvite.role}.`}
    >
      <form onSubmit={handleSubmit(() => setDone(true))} noValidate className="flex flex-col gap-4">
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2.5">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">{demoInvite.email}</span>
            <span className="text-xs text-muted-foreground">{demoInvite.institution}</span>
          </div>
          <Badge variant="secondary">{demoInvite.role}</Badge>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Create a password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              className="h-11 pr-10"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <IconEyeOff className="size-4" /> : <IconEye className="size-4" />}
            </button>
          </div>
          <PasswordStrength password={watch("password")} />
          {errors.password ? (
            <p id="password-error" className="text-xs text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={errors.confirmPassword ? "confirm-error" : undefined}
            className="h-11"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p id="confirm-error" className="text-xs text-destructive">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthShell>
  )
}
