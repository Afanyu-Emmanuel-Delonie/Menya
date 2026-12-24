import type { CustomerApplicationStatus } from "@/types/customer"

function storageKey(institutionId: string) {
  return `menya_application_decisions_${institutionId}`
}

function readAll(institutionId: string): Record<string, CustomerApplicationStatus> {
  try {
    const raw = window.localStorage.getItem(storageKey(institutionId))
    return raw ? (JSON.parse(raw) as Record<string, CustomerApplicationStatus>) : {}
  } catch {
    return {}
  }
}

export function getApplicationDecision(
  institutionId: string,
  applicationId: string
): CustomerApplicationStatus | undefined {
  return readAll(institutionId)[applicationId]
}

export function setApplicationDecision(
  institutionId: string,
  applicationId: string,
  status: CustomerApplicationStatus
) {
  try {
    const all = readAll(institutionId)
    all[applicationId] = status
    window.localStorage.setItem(storageKey(institutionId), JSON.stringify(all))
  } catch {
    // ignore — demo-only state
  }
}
