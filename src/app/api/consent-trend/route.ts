import { NextResponse } from "next/server"

import { getConsentTrend } from "@/lib/data/consent-analytics"

export async function GET() {
  const trend = await getConsentTrend()
  return NextResponse.json(trend)
}
