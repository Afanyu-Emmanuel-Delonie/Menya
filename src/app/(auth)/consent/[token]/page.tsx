import { ConsentForm } from "@/app/(auth)/consent/[token]/consent-form"

export default async function ConsentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <ConsentForm token={token} expired={token === "expired"} />
}
