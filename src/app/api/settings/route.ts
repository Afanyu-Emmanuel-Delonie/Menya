import { NextResponse } from "next/server"

import { appendAuditLogEntry } from "@/lib/data/audit-log"
import {
  getGeneralSettings,
  getSecuritySettings,
  updateGeneralSettings,
  updateSecuritySettings,
  type GeneralSettings,
  type SecuritySettings,
} from "@/lib/data/settings"

export async function GET() {
  const [general, security] = await Promise.all([getGeneralSettings(), getSecuritySettings()])
  return NextResponse.json({ general, security })
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as {
    general?: Partial<GeneralSettings>
    security?: Partial<SecuritySettings>
  }

  if (body.general) {
    await updateGeneralSettings(body.general)
    appendAuditLogEntry({
      admin: "Gustavo Xavier",
      action: "Updated general platform settings",
      area: "Settings",
      result: "Saved",
      resultTone: "positive",
    })
  }

  if (body.security) {
    await updateSecuritySettings(body.security)
    appendAuditLogEntry({
      admin: "Gustavo Xavier",
      action: "Updated security settings",
      area: "Settings",
      result: "Saved",
      resultTone: "positive",
    })
  }

  const [general, security] = await Promise.all([getGeneralSettings(), getSecuritySettings()])
  return NextResponse.json({ general, security })
}
