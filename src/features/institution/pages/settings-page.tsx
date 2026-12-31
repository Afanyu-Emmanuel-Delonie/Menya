"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import {
  IconBuildingBank,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconMapPin,
  IconPhone,
  IconMail,
  IconShieldCheck,
  IconUser,
  IconId,
  IconCalendar,
  IconBuilding,
  IconShare,
} from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { PasswordStrength } from "@/components/auth/password-strength"
import { institutionRoleLabel } from "@/components/layout/nav-config"
import { institutionKindConfig } from "@/features/institution/config"
import { DataSharingTab } from "@/features/inclusion/data-sharing-tab"
import { useAuth } from "@/lib/auth/use-auth"
import { can } from "@/lib/roles"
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

// Mock institution profile data keyed by institutionId
const institutionProfiles: Record<
  string,
  {
    legalName: string
    licenceNumber: string
    tin: string
    district: string
    address: string
    phone: string
    email: string
    website: string
    joinedAt: string
    status: "active" | "pending" | "suspended"
    membersScored: number
    consentRate: number
  }
> = {
  "bank-of-kigali": {
    legalName: "Bank of Kigali PLC",
    licenceNumber: "BNR/BK/2004/001",
    tin: "100012345",
    district: "Gasabo",
    address: "KN 4 Ave, Kigali City Tower, Kigali",
    phone: "+250 788 140 000",
    email: "info@bk.rw",
    website: "www.bk.rw",
    joinedAt: "10 Feb 2024",
    status: "active",
    membersScored: 184230,
    consentRate: 0.91,
  },
  "umurenge-sacco-nyarugenge": {
    legalName: "Umurenge SACCO Nyarugenge",
    licenceNumber: "RCA/SC/2018/042",
    tin: "100098765",
    district: "Nyarugenge",
    address: "Nyarugenge Market Road, Kigali",
    phone: "+250 788 300 100",
    email: "info@sacco-nyarugenge.rw",
    website: "—",
    joinedAt: "01 Mar 2024",
    status: "active",
    membersScored: 21560,
    consentRate: 0.79,
  },
}

function getProfile(institutionId: string, type: InstitutionKind) {
  return (
    institutionProfiles[institutionId] ?? {
      legalName: institutionId,
      licenceNumber: "—",
      tin: "—",
      district: "—",
      address: "—",
      phone: "—",
      email: "—",
      website: "—",
      joinedAt: "—",
      status: "active" as const,
      membersScored: 0,
      consentRate: 0,
    }
  )
}

function ProfileField({ label, value, icon: Icon }: { label: string; value: string; icon?: React.ElementType }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {Icon ? <Icon className="size-3" /> : null}
        {label}
      </span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  )
}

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
  const profile = getProfile(user.institutionId ?? "", type)
  const canManageDataSharing = can(user.role as InstitutionRole, "data", "approve")
  const statusTone =
    profile.status === "active" ? "positive" : profile.status === "suspended" ? "negative" : "neutral"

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
      <PageHeader title="Settings" subtitle="Institution profile, your account and security." />

      <Tabs defaultValue="institution">
        <TabsList>
          <TabsTrigger value="institution">
            <IconBuildingBank className="size-3.5" />
            {config.label} Profile
          </TabsTrigger>
          <TabsTrigger value="account">
            <IconUser className="size-3.5" />
            My Account
          </TabsTrigger>
          <TabsTrigger value="security">
            <IconShieldCheck className="size-3.5" />
            Security
          </TabsTrigger>
          {canManageDataSharing ? (
            <TabsTrigger value="data-sharing">
              <IconShare className="size-3.5" />
              Data sharing
            </TabsTrigger>
          ) : null}
        </TabsList>

        {/* ── Institution Profile ── */}
        <TabsContent value="institution" className="flex flex-col gap-4 pt-4">
          {/* Hero card */}
          <div className="rounded-xl border border-border bg-card">
            <div className="flex items-start justify-between gap-4 p-5">
              <div className="flex items-center gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <IconBuildingBank className="size-7 text-primary" />
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg font-semibold text-foreground">{user.institutionName}</h2>
                  <span className="text-sm text-muted-foreground">{profile.legalName}</span>
                  <div className="flex items-center gap-2 pt-0.5">
                    <StatusBadge
                      label={profile.status.charAt(0).toUpperCase() + profile.status.slice(1)}
                      tone={statusTone}
                    />
                    <span className="text-xs text-muted-foreground">
                      {config.label} · Joined {profile.joinedAt}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Stats row */}
            <div className="grid grid-cols-2 divide-x divide-border sm:grid-cols-4">
              {[
                { label: config.people + " scored", value: profile.membersScored.toLocaleString() },
                { label: "Consent rate", value: `${Math.round(profile.consentRate * 100)}%` },
                { label: "District", value: profile.district },
                { label: "Joined Menya", value: profile.joinedAt },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col gap-0.5 px-5 py-4">
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                  <span className="text-sm font-semibold text-foreground">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Registration details */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex flex-col gap-0.5">
              <h3 className="text-sm font-semibold text-foreground">Registration details</h3>
              <p className="text-xs text-muted-foreground">
                Legal identity and regulatory information for this {config.label.toLowerCase()}.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ProfileField label={config.licenceLabel} value={profile.licenceNumber} icon={IconId} />
              <ProfileField label="TIN" value={profile.tin} icon={IconId} />
              <ProfileField label="District" value={profile.district} icon={IconMapPin} />
              <ProfileField label="Head office address" value={profile.address} icon={IconBuilding} />
            </div>
          </div>

          {/* Contact details */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex flex-col gap-0.5">
              <h3 className="text-sm font-semibold text-foreground">Contact information</h3>
              <p className="text-xs text-muted-foreground">
                Public-facing contact details used in consent notices and member communications.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ProfileField label="Phone" value={profile.phone} icon={IconPhone} />
              <ProfileField label="Email" value={profile.email} icon={IconMail} />
              <ProfileField label="Website" value={profile.website} icon={IconBuilding} />
              <ProfileField label="Member since" value={profile.joinedAt} icon={IconCalendar} />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            To update institution details, contact Menya support from the{" "}
            <a href={`/${type}/help`} className="underline underline-offset-2 hover:text-foreground">
              Help page
            </a>
            .
          </p>
        </TabsContent>

        {/* ── My Account ── */}
        <TabsContent value="account" className="pt-4">
          <div className="rounded-xl border border-border bg-card">
            <div className="flex items-center gap-4 p-5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <IconUser className="size-6 text-primary" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-base font-semibold text-foreground">{user.name}</span>
                <span className="text-sm text-muted-foreground">
                  {institutionRoleLabel(type, user.role as InstitutionRole)} · {user.institutionName}
                </span>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <ProfileField label="Full name" value={user.name} icon={IconUser} />
              <ProfileField label="Email address" value={user.email ?? "—"} icon={IconMail} />
              <ProfileField
                label="Role"
                value={institutionRoleLabel(type, user.role as InstitutionRole)}
                icon={IconId}
              />
              <ProfileField label={config.label} value={user.institutionName ?? "—"} icon={IconBuildingBank} />
            </div>

            <div className="px-5 pb-5">
              <p className="text-xs text-muted-foreground">
                To change your name or email, contact Menya support from the{" "}
                <a href={`/${type}/help`} className="underline underline-offset-2 hover:text-foreground">
                  Help page
                </a>
                .
              </p>
            </div>
          </div>
        </TabsContent>

        {/* ── Security ── */}
        <TabsContent value="security" className="flex flex-col gap-4 pt-4">
          {/* Change password */}
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-sm font-semibold text-foreground">Change password</h2>
              <p className="text-xs text-muted-foreground">Use a strong password you don't use elsewhere.</p>
            </div>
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

          {/* 2FA */}
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <h2 className="text-sm font-semibold text-foreground">Two-step verification</h2>
                <p className="text-xs text-muted-foreground">
                  Every sign-in requires a 6-digit code in addition to your password. This keeps customer data
                  safe and can&apos;t be turned off.
                </p>
              </div>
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
          </div>

          {/* Active devices */}
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <h2 className="text-sm font-semibold text-foreground">Active devices</h2>
                <p className="text-xs text-muted-foreground">Devices currently signed in to your account.</p>
              </div>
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
        </TabsContent>

        {/* ── Data sharing ── */}
        {canManageDataSharing ? (
          <TabsContent value="data-sharing" className="pt-4">
            <DataSharingTab orgId={user.institutionId ?? ""} type={type} />
          </TabsContent>
        ) : null}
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
