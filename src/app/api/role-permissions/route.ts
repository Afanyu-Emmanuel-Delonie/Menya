import { NextResponse } from "next/server"

import { appendAuditLogEntry } from "@/lib/data/audit-log"
import { getRolePermissions, updateRolePermission } from "@/lib/data/staff"
import type { AccessLevel, PlatformSection, StaffRole } from "@/types/staff"

const sectionLabels: Record<PlatformSection, string> = {
  dashboard: "Dashboard",
  models: "Models",
  institutions: "Institutions",
  data_apis: "Data & APIs",
  alerts_incidents: "Alerts & Incidents",
  consent_analytics: "Consent Analytics",
  audit_logs: "Audit Logs",
  settings: "Settings",
}

const roleLabels: Record<Exclude<StaffRole, "super_admin">, string> = {
  admin: "Admin",
  analyst: "Analyst",
  support: "Support",
}

export async function GET() {
  const permissions = await getRolePermissions()
  return NextResponse.json(permissions)
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as {
    role?: Exclude<StaffRole, "super_admin">
    section?: PlatformSection
    level?: AccessLevel
  }

  if (!body.role || !body.section || !body.level) {
    return NextResponse.json({ error: "role, section and level are required" }, { status: 400 })
  }

  const updated = await updateRolePermission(body.role, body.section, body.level)

  appendAuditLogEntry({
    admin: "Gustavo Xavier",
    action: `Set ${roleLabels[body.role]} access to ${sectionLabels[body.section]} to "${body.level}"`,
    area: "Settings",
    result: "Updated",
    resultTone: "neutral",
  })

  return NextResponse.json(updated)
}
