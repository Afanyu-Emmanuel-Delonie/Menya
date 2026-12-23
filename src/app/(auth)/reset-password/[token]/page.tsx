import { ResetPasswordForm } from "@/app/(auth)/reset-password/[token]/reset-password-form"

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <ResetPasswordForm expired={token === "expired"} />
}
