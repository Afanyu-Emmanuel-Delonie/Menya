import { Suspense } from "react"

import { CustomersPage } from "@/features/institution/pages/customers-page"

export default function BankCustomersPage() {
  return (
    <Suspense fallback={null}>
      <CustomersPage type="bank" />
    </Suspense>
  )
}
