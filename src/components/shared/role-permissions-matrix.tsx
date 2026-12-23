"use client"

import { useState } from "react"
import { toast } from "sonner"
import {
  BellRing,
  Building2,
  Cpu,
  Database,
  LayoutDashboard,
  Lock,
  ScrollText,
  Settings as SettingsIcon,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { RoleBadge } from "@/components/shared/role-badge"
import { cn } from "cn"
import type { AccessLevel, PlatformSection, RolePermissions, StaffRole } from "@/types/staff"

const sectionConfig: Record<PlatformSection, { label: string; icon: LucideIcon }> = {
  dashboard: { label: "Dashboard", icon: LayoutDashboard },
  models: { label: "Models", icon: Cpu },
  institutions: { label: "Institutions", icon: Building2 },
  data_apis: { label: "Data & APIs", icon: Database },
  alerts_incidents: { label: "Alerts & Incidents", icon: BellRing },
  consent_analytics: { label: "Consent Analytics", icon: ShieldCheck },
  audit_logs: { label: "Audit Logs", icon: ScrollText },
  settings: { label: "Settings", icon: SettingsIcon },
}

const sections = Object.keys(sectionConfig) as PlatformSection[]

const editableRoles: { value: Exclude<StaffRole, "super_admin">; label: string }[] = [
  { value: "admin", label: "Admin" },
  { value: "analyst", label: "Analyst" },
  { value: "support", label: "Support" },
]

const levelOptions: { value: AccessLevel; label: string; dotClass: string }[] = [
  { value: "none", label: "No access", dotClass: "bg-muted-foreground/40" },
  { value: "view", label: "View only", dotClass: "bg-info" },
  { value: "edit", label: "Can edit", dotClass: "bg-success" },
]

function LevelDot({ level }: { level: AccessLevel }) {
  const option = levelOptions.find((o) => o.value === level)!
  return <span className={cn("inline-block size-1.5 rounded-full", option.dotClass)} />
}

export function RolePermissionsMatrix({ permissions: initial }: { permissions: RolePermissions }) {
  const [permissions, setPermissions] = useState(initial)

  async function handleChange(role: Exclude<StaffRole, "super_admin">, section: PlatformSection, level: AccessLevel) {
    const previous = permissions[role][section]
    if (previous === level) return

    setPermissions((prev) => ({
      ...prev,
      [role]: { ...prev[role], [section]: level },
    }))

    const response = await fetch("/api/role-permissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, section, level }),
    })

    if (!response.ok) {
      setPermissions((prev) => ({
        ...prev,
        [role]: { ...prev[role], [section]: previous },
      }))
      const data = await response.json().catch(() => null)
      toast.error(data?.error ?? "Something went wrong")
      return
    }

    toast.success(`${sectionConfig[section].label}: ${editableRoles.find((r) => r.value === role)?.label} set to "${levelOptions.find((o) => o.value === level)?.label}"`)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        {levelOptions.map((option) => (
          <span key={option.value} className="inline-flex items-center gap-1.5">
            <LevelDot level={option.value} />
            {option.label}
          </span>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>Section</TableHead>
              <TableHead>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="size-3.5" />
                  Super Admin
                </span>
              </TableHead>
              {editableRoles.map((role) => (
                <TableHead key={role.value}>
                  <RoleBadge role={role.value} />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sections.map((section) => {
              const config = sectionConfig[section]
              const Icon = config.icon
              return (
                <TableRow key={section}>
                  <TableCell>
                    <span className="inline-flex items-center gap-2 font-medium text-foreground">
                      <Icon className="size-4 text-muted-foreground" />
                      {config.label}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <LevelDot level="edit" />
                      Full access
                    </span>
                  </TableCell>
                  {editableRoles.map((role) => {
                    const level = permissions[role.value][section]
                    return (
                      <TableCell key={role.value}>
                        <Select
                          value={level}
                          onValueChange={(value) => handleChange(role.value, section, value as AccessLevel)}
                        >
                          <SelectTrigger size="sm" aria-label={`${role.label} access to ${config.label}`}>
                            <LevelDot level={level} />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {levelOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                <LevelDot level={option.value} />
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
