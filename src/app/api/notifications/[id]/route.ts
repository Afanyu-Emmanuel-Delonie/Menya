import { NextResponse } from "next/server"

import { markNotificationRead } from "@/lib/data/notifications"

export async function PATCH(
  _request: Request,
  ctx: RouteContext<"/api/notifications/[id]">
) {
  const { id } = await ctx.params

  try {
    const updated = await markNotificationRead(id)
    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 404 }
    )
  }
}
