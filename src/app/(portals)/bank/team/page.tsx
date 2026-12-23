import { IconUserCog } from "@tabler/icons-react"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"

export default function BankTeamPage() {
  return (
    <ComingSoonPage
      title="Team"
      subtitle="Admins and loan officers with access to this bank's portal."
      icon={IconUserCog}
    />
  )
}
