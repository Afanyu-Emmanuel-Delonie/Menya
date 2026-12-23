import { JoinGroupForm } from "@/app/(auth)/join/[code]/join-group-form"

export default async function JoinGroupPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  return <JoinGroupForm code={code} expired={code === "expired"} />
}
