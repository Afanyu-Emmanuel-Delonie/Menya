import { IconShieldExclamation } from "@tabler/icons-react"

import { GeneralSettingsForm } from "@/components/shared/general-settings-form"
import { InviteStaffSheet } from "@/components/shared/invite-staff-sheet"
import { RolePermissionsMatrix } from "@/components/shared/role-permissions-matrix"
import { SecuritySettingsForm } from "@/components/shared/security-settings-form"
import { SettingsTabs } from "@/components/shared/settings-tabs"
import { StaffTable } from "@/components/tables/staff-table"
import { getGeneralSettings, getSecuritySettings } from "@/lib/data/settings"
import { getRolePermissions, getStaffMembers } from "@/lib/data/staff"

export default async function AdminSettingsPage() {
  const [staff, permissions, general, security] = await Promise.all([
    getStaffMembers(),
    getRolePermissions(),
    getGeneralSettings(),
    getSecuritySettings(),
  ])

  const generalTab = <GeneralSettingsForm settings={general} />

  const teamTab = (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold text-foreground">Staff</h2>
            <p className="text-xs text-muted-foreground">
              Everyone with a Menya staff account, and what they can sign in as.
            </p>
          </div>
          <InviteStaffSheet />
        </div>
        <StaffTable staff={staff} />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold text-foreground">Role access</h2>
          <p className="text-xs text-muted-foreground">
            What each role can see or change across Menya. Only the Super Admin can edit this —
            it&apos;s how you control where other staff are let in.
          </p>
        </div>
        <RolePermissionsMatrix permissions={permissions} />
      </div>
    </div>
  )

  const securityTab = <SecuritySettingsForm settings={security} />

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Platform configuration, staff and role access — Super Admin only
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-3 text-sm">
        <IconShieldExclamation className="mt-0.5 size-4 shrink-0 text-warning" />
        <p className="text-foreground">
          This page is restricted to the Super Admin. Admin, Analyst and Support staff don&apos;t
          see it — their own access across Menya is set from the Role access table below.
        </p>
      </div>

      <SettingsTabs general={generalTab} team={teamTab} security={securityTab} />
    </div>
  )
}
