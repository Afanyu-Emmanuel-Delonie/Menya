import { NextResponse } from "next/server"

import { getAuditLogEntries } from "@/lib/data/audit-log"

export async function GET() {
  const entries = getAuditLogEntries()
  return NextResponse.json(entries)
}
