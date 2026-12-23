import { Users } from "lucide-react"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export default function BankCustomersPage() {
  return (
    <ComingSoonPage
      title="Customers"
      subtitle="Everyone who has shared their data with this bank."
      icon={Users}
    />
  )
}
