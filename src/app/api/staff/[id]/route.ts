import { NextResponse } from "next/server"

import { appendAuditLogEntry } from "@/lib/data/audit-log"
import {
  getStaffMemberById,
  removeStaffMember,
  updateStaffMemberRole,
  updateStaffMemberStatus,
} from "@/lib/data/staff"
import type { StaffRole, StaffStatus } from "@/types/staff"

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/staff/[id]">
) {
  const { id } = await ctx.params
  const body = (await request.json()) as {
    role?: Exclude<StaffRole, "super_admin">
    status?: Extract<StaffStatus, "active" | "suspended">
  }

  const existing = await getStaffMemberById(id)
  if (!existing) {
    return NextResponse.json({ error: "Staff member not found" }, { status: 404 })
  }

  try {
    if (body.role) {
      const updated = await updateStaffMemberRole(id, body.role)
      appendAuditLogEntry({
        admin: "Gustavo Xavier",
        action: `Changed ${updated.name}'s role to ${updated.role}`,
        area: "Settings",
        result: "Updated",
        resultTone: "neutral",
      })
      return NextResponse.json(updated)
    }

    if (body.status) {
      const updated = await updateStaffMemberStatus(id, body.status)
      appendAuditLogEntry({
        admin: "Gustavo Xavier",
        action:
          body.status === "suspended"
            ? `Suspended ${updated.name}`
            : `Reactivated ${updated.name}`,
        area: "Settings",
        result: body.status === "suspended" ? "Suspended" : "Active",
        resultTone: body.status === "suspended" ? "negative" : "positive",
      })
      return NextResponse.json(updated)
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 400 }
    )
  }

  return NextResponse.json({ error: "Nothing to update" }, { status: 400 })
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/staff/[id]">
) {
  const { id } = await ctx.params
  const existing = await getStaffMemberById(id)
  if (!existing) {
    return NextResponse.json({ error: "Staff member not found" }, { status: 404 })
  }

  try {
    await removeStaffMember(id)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 400 }
    )
  }

  appendAuditLogEntry({
    admin: "Gustavo Xavier",
    action: `Removed ${existing.name} from staff`,
    area: "Settings",
    result: "Removed",
    resultTone: "negative",
  })

  return new NextResponse(null, { status: 204 })
}
