import { NextResponse } from "next/server"

import { addDataFeed, getDataFeeds } from "@/lib/data/data-apis"
import { appendAuditLogEntry } from "@/lib/data/audit-log"
import type { FeedSource } from "@/types/data-apis"

export async function GET() {
  const feeds = await getDataFeeds()
  return NextResponse.json(feeds)
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    institutionId: string
    institutionName: string
    source: FeedSource
    records: number
    mode: "connect" | "upload"
  }

  const feed = await addDataFeed({
    institutionId: body.institutionId,
    institutionName: body.institutionName,
    source: body.source,
    records: body.records,
  })

  appendAuditLogEntry({
    admin: "Amara Diallo",
    action: `${body.mode === "connect" ? "Connected" : "Uploaded"} ${feed.source.replace("_", " ")} data for ${feed.institutionName}`,
    area: "Data & APIs",
    result: "Success",
    resultTone: "positive",
  })

  return NextResponse.json(feed)
}
