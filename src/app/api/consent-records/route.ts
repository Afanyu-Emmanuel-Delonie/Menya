import { NextResponse } from "next/server"

import { getConsentRecords } from "@/lib/data/consent-analytics"

export async function GET() {
  const records = await getConsentRecords()
  return NextResponse.json(records)
}
