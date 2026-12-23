import { Users } from "lucide-react"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export default function SaccoCustomersPage() {
  return (
    <ComingSoonPage
      title="Members"
      subtitle="Everyone who has shared their data with this SACCO."
      icon={Users}
    />
  )
}
