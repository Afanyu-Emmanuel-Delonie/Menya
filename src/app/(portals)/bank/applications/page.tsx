import { IconFileText } from "@tabler/icons-react"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export default function BankApplicationsPage() {
  return (
    <ComingSoonPage
      title="Loan Applications"
      subtitle="Applications submitted by customers, with their Menya score."
      icon={IconFileText}
    />
  )
}
