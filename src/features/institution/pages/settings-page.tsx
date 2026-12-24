"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { IconDeviceDesktop, IconDeviceMobile, IconShieldCheck } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { PasswordStrength } from "@/components/auth/password-strength"
import { institutionRoleLabel } from "@/components/layout/nav-config"
import { institutionKindConfig } from "@/features/institution/config"
import { useAuth } from "@/lib/auth/use-auth"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import type { InstitutionKind } from "@/types/registration"

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    password: z.string().min(8, "At least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })

type ChangePasswordValues = z.infer<typeof changePasswordSchema>

const devices = [
  { id: "dev-1", label: "Windows · Chrome", location: "Kigali, Rwanda", current: true, icon: IconDeviceDesktop },
  { id: "dev-2", label: "iPhone · Safari", location: "Kigali, Rwanda", current: false, icon: IconDeviceMobile },
]

export function SettingsPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const [signOutAllOpen, setSignOutAllOpen] = useState(false)
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", password: "", confirmPassword: "" },
  })

  if (!user) return null

  const config = institutionKindConfig[type]

  async function onChangePassword() {
    toast.success("Your password was updated.")
    reset()
  }

  function handleSignOutAll() {
    setSignOutAllOpen(false)
    toast.success("You've been signed out on every other device.")
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" subtitle="Your profile, institution details and account security." />

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Name</span>
                <span className="text-sm font-medium text-foreground">{user.name}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Email</span>
                <span className="text-sm font-medium text-foreground">{user.email}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Role</span>
                <span className="text-sm font-medium text-foreground">
                  {institutionRoleLabel(type, user.role as InstitutionRole)}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">{config.label}</span>
                <span className="text-sm font-medium text-foreground">{user.institutionName}</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              To change your name or institution details, contact Menya support from the Help page.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
              <h2 className="text-sm font-semibold text-foreground">Change password</h2>
              <form onSubmit={handleSubmit(onChangePassword)} className="flex max-w-sm flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="currentPassword">Current password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    {...register("currentPassword")}
                    aria-invalid={!!errors.currentPassword}
                  />
                  {errors.currentPassword ? (
                    <p className="text-xs text-destructive">{errors.currentPassword.message}</p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="newPassword">New password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    autoComplete="new-password"
                    {...register("password")}
                    aria-invalid={!!errors.password}
                  />
                  <PasswordStrength password={watch("password")} />
                  {errors.password ? <p className="text-xs text-destructive">{errors.password.message}</p> : null}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="confirmPassword">Confirm new password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    {...register("confirmPassword")}
                    aria-invalid={!!errors.confirmPassword}
                  />
                  {errors.confirmPassword ? (
                    <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
                  ) : null}
                </div>
                <Button type="submit" className="w-fit" disabled={isSubmitting}>
                  Update password
                </Button>
              </form>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">Two-step verification</h2>
                <StatusBadge
                  label={
                    <span className="inline-flex items-center gap-1">
                      <IconShieldCheck className="size-3" />
                      On
                    </span>
                  }
                  tone="positive"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Every sign-in needs a 6-digit code, in addition to your password. This keeps customer data safe
                and can&apos;t be turned off.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">Active devices</h2>
                <Button variant="outline" size="sm" onClick={() => setSignOutAllOpen(true)}>
                  Sign out other devices
                </Button>
              </div>
              <ul className="flex flex-col divide-y divide-border">
                {devices.map((device) => (
                  <li key={device.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <device.icon className="size-4 text-muted-foreground" />
                      <div className="flex flex-col">
                        <span className="text-sm text-foreground">{device.label}</span>
                        <span className="text-xs text-muted-foreground">{device.location}</span>
                      </div>
                    </div>
                    {device.current ? (
                      <span className="text-xs font-medium text-success">This device</span>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toast.success(`${device.label} was signed out.`)}
                      >
                        Sign out
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={signOutAllOpen}
        onOpenChange={setSignOutAllOpen}
        title="Sign out other devices?"
        description="Every device except this one will be signed out immediately."
        confirmLabel="Sign out other devices"
        confirmVariant="destructive"
        isPending={false}
        onConfirm={handleSignOutAll}
      />
    </div>
  )
}
