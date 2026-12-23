import { ShieldCheck } from "lucide-react"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export default function BankConsentPage() {
  return (
    <ComingSoonPage
      title="Consent Requests"
      subtitle="Requests to access customer data, and whether they were accepted."
      icon={ShieldCheck}
    />
  )
}
