import { Suspense } from "react"

import { CustomersPage } from "@/features/institution/pages/customers-page"

export default function SaccoCustomersPage() {
  return (
    <Suspense fallback={null}>
      <CustomersPage type="sacco" />
    </Suspense>
  )
}
