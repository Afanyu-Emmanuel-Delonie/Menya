import { NextResponse } from "next/server"

import { getWithdrawalInsights } from "@/lib/data/consent-analytics"

export async function GET() {
  const insights = await getWithdrawalInsights()
  return NextResponse.json(insights)
}
