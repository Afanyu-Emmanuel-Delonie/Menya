import { NextResponse } from "next/server"

import { markAllNotificationsRead } from "@/lib/data/notifications"

export async function POST() {
  await markAllNotificationsRead()
  return new NextResponse(null, { status: 204 })
}
