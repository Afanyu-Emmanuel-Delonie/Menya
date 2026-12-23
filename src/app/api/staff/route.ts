import { NextResponse } from "next/server"

import { appendAuditLogEntry } from "@/lib/data/audit-log"
import { getStaffMembers, inviteStaffMember } from "@/lib/data/staff"
import type { NewStaffInput } from "@/types/staff"

export async function GET() {
  const staff = await getStaffMembers()
  return NextResponse.json(staff)
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<NewStaffInput>

  if (!body.name || !body.email || !body.role) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 })
  }

  const member = await inviteStaffMember(body as NewStaffInput)
  appendAuditLogEntry({
    admin: "Gustavo Xavier",
    action: `Invited ${member.name} as ${member.role}`,
    area: "Settings",
    result: "Invited",
    resultTone: "neutral",
  })

  return NextResponse.json(member, { status: 201 })
}
