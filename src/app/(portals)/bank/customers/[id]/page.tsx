import { Suspense } from "react"

import { CustomerDetailPage } from "@/features/institution/pages/customer-detail-page"

export default async function BankCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <Suspense fallback={null}>
      <CustomerDetailPage type="bank" id={id} />
    </Suspense>
  )
}
