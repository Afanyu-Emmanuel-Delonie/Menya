import { IconUpload } from "@tabler/icons-react"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export default function BankUploadsPage() {
  return (
    <ComingSoonPage
      title="Data Uploads"
      subtitle="Batches of customer data sent to Menya for scoring."
      icon={IconUpload}
    />
  )
}
