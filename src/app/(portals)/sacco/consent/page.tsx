import { ShieldCheck } from "lucide-react"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export default function SaccoConsentPage() {
  return (
    <ComingSoonPage
      title="Consent Requests"
      subtitle="Requests to access member data, and whether they were accepted."
      icon={ShieldCheck}
    />
  )
}
