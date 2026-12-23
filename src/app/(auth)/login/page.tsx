"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { IconEye, IconEyeOff, IconAlertTriangle } from "@tabler/icons-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { DemoAccountsPanel } from "@/components/auth/demo-accounts-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/lib/auth/use-auth"
import { getPortalHome } from "@/lib/auth/portals"
import { staffLoginSchema, type StaffLoginValues } from "@/lib/schemas/auth"

const demoStaffAccounts = [
  { label: "Super Admin", detail: "admin@menya.rw" },
  { label: "Bank Admin", detail: "admin@bk.menya.test" },
  { label: "Bank Loan Officer", detail: "officer@bk.menya.test" },
  { label: "SACCO Admin", detail: "admin@sacco.menya.test" },
  { label: "SACCO Loan Officer", detail: "officer@sacco.menya.test" },
  { label: "Inclusion Partner", detail: "partner@inclusion.menya.test" },
  { label: "Savings Group Leader", detail: "leader@twiyubake.menya.test" },
  { label: "Savings Group Member", detail: "member@twiyubake.menya.test" },
  { label: "Member", detail: "grace@menya.test" },
  { label: "Pending Group (awaiting approval)", detail: "leader@abadacogora.menya.test" },
]

export default function LoginPage() {
  const router = useRouter()
  const { startPasswordSignIn, user } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [capsLockOn, setCapsLockOn] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (user) router.replace(getPortalHome(user.accountType))
  }, [user, router])

  useEffect(() => {
    if (formError) errorRef.current?.focus()
  }, [formError])

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StaffLoginValues>({
    resolver: zodResolver(staffLoginSchema),
    defaultValues: { email: "", password: "" },
  })

  function fillDemo(email: string) {
    setValue("email", email)
    setValue("password", "demo1234")
    setFormError(null)
  }

  async function onSubmit(values: StaffLoginValues) {
    const result = startPasswordSignIn(values.email, values.password)
    if (!result.ok) {
      if (result.locked) {
        router.push("/locked")
        return
      }
      setFormError(result.error)
      return
    }
    router.push("/verify")
  }

  return (
    <AuthShell title="Sign in to Menya" subtitle="Enter your work email and password to continue.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        {formError ? (
          <Alert variant="destructive" ref={errorRef} tabIndex={-1}>
            <IconAlertTriangle />
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Work email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@menya.rw"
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
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              className="h-11 pr-10"
              onKeyUp={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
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
          {capsLockOn ? <p className="text-xs text-warning">Caps Lock is on</p> : null}
          {errors.password ? (
            <p id="password-error" className="text-xs text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>

        <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
          <span>Don&apos;t have an account?</span>
          <Link href="/register" className="font-medium text-primary hover:underline">
            Register
          </Link>
        </div>
      </form>

      <DemoAccountsPanel
        accounts={demoStaffAccounts.map((a) => ({
          label: a.label,
          detail: a.detail,
          onSelect: () => fillDemo(a.detail),
        }))}
      />
    </AuthShell>
  )
}
