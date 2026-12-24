import { ApplicationDetailPage } from "@/features/institution/pages/application-detail-page"

export default async function BankApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ApplicationDetailPage type="bank" id={id} />
}
