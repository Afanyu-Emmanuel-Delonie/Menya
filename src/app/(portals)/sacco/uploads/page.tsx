import { IconUpload } from "@tabler/icons-react"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export default function SaccoUploadsPage() {
  return (
    <ComingSoonPage
      title="Data Uploads"
      subtitle="Batches of member data sent to Menya for scoring."
      icon={IconUpload}
    />
  )
}
