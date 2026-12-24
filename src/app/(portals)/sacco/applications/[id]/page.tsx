import { ApplicationDetailPage } from "@/features/institution/pages/application-detail-page"

export default async function SaccoApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ApplicationDetailPage type="sacco" id={id} />
}
