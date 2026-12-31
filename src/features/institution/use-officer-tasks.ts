import { useEffect, useMemo, useState } from "react"
import {
  IconClipboardList,
  IconShieldExclamation,
} from "@tabler/icons-react"

import { getApplications, getCustomers } from "@/lib/data/institution-customers"
import { useAuth } from "@/lib/auth/use-auth"
import type { Customer, LoanApplication } from "@/types/customer"
import type { InstitutionKind } from "@/types/registration"

export type TaskPriority = "urgent" | "normal"

export type Task = {
  id: string
  icon: typeof IconClipboardList
  title: string
  customerName: string
  maskedId: string
  slaHours: number
  priority: TaskPriority
  tag: string
  actionLabel: string
  actionHref: string
}

function seedFor(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return hash
}

function isConsentExpiringSoon(customer: Customer) {
  if (customer.consentStatus !== "active" || !customer.consentExpiresAt) return false
  const expiry = new Date(customer.consentExpiresAt).getTime()
  if (Number.isNaN(expiry)) return false
  return expiry <= Date.now() + 30 * 24 * 60 * 60 * 1000
}

/** Builds a Loan Officer's "my work queue" tasks: applications to review plus consents expiring soon. */
export function useOfficerTasks(type: InstitutionKind) {
  const { user } = useAuth()
  const [customers, setCustomers] = useState<Customer[] | null>(null)
  const [applications, setApplications] = useState<LoanApplication[] | null>(null)

  useEffect(() => {
    if (!user?.institutionId) return
    setCustomers(getCustomers(user.institutionId, type))
    setApplications(getApplications(user.institutionId, type))
  }, [user?.institutionId, type])

  const myCustomers = useMemo(
    () => (customers ?? []).filter((c) => c.officerName === user?.name),
    [customers, user?.name]
  )
  const myApplications = useMemo(
    () => (applications ?? []).filter((a) => a.officerName === user?.name),
    [applications, user?.name]
  )

  const tasks: Task[] = useMemo(() => {
    const reviewTasks: Task[] = myApplications
      .filter((a) => a.status === "submitted" || a.status === "in_review")
      .map((a) => {
        const seed = seedFor(a.id)
        const slaHours = 12 + (seed % 7) * 12
        return {
          id: `app-${a.id}`,
          icon: IconClipboardList,
          title: `Review ${a.productName.toLowerCase()} request`,
          customerName: a.customerName,
          maskedId: a.customerMaskedId,
          slaHours,
          priority: slaHours >= 72 ? "urgent" : "normal",
          tag: a.status === "submitted" ? "New" : "In review",
          actionLabel: "Open file",
          actionHref: `/${type}/applications/${a.id}`,
        } satisfies Task
      })

    const consentTasks: Task[] = myCustomers
      .filter(isConsentExpiringSoon)
      .map((c) => {
        const seed = seedFor(c.id)
        const slaHours = 48 + (seed % 5) * 12
        return {
          id: `consent-${c.id}`,
          icon: IconShieldExclamation,
          title: "Consent expiring soon",
          customerName: c.name,
          maskedId: c.maskedId,
          slaHours,
          priority: slaHours >= 72 ? "urgent" : "normal",
          tag: "Consent",
          actionLabel: "View profile",
          actionHref: `/${type}/customers/${c.id}`,
        } satisfies Task
      })

    return [...reviewTasks, ...consentTasks].sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === "urgent" ? -1 : 1
      return a.slaHours - b.slaHours
    })
  }, [myApplications, myCustomers, type])

  return {
    loading: customers === null || applications === null,
    tasks,
    myCustomers,
    myApplications,
  }
}
