import { Suspense } from "react"

import { JoinGroupForm } from "@/app/(auth)/join/[code]/join-group-form"

export default async function JoinGroupPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  return (
    <Suspense fallback={null}>
      <JoinGroupForm code={code} expired={code === "expired"} />
    </Suspense>
  )
}
