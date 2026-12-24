import type { LoanApplication } from "@/types/customer"

function storageKey(institutionId: string) {
  return `menya_external_applications_${institutionId}`
}

function readAll(institutionId: string): LoanApplication[] {
  try {
    const raw = window.localStorage.getItem(storageKey(institutionId))
    return raw ? (JSON.parse(raw) as LoanApplication[]) : []
  } catch {
    return []
  }
}

function writeAll(institutionId: string, applications: LoanApplication[]) {
  try {
    window.localStorage.setItem(storageKey(institutionId), JSON.stringify(applications))
  } catch {
    // ignore — demo-only state
  }
}

export function getExternalApplications(institutionId: string): LoanApplication[] {
  return readAll(institutionId)
}

export function addExternalApplication(
  institutionId: string,
  input: Omit<LoanApplication, "id" | "status" | "submittedAt" | "isExternal">
): LoanApplication {
  const application: LoanApplication = {
    ...input,
    id: `ext-app-${Date.now()}`,
    status: "submitted",
    submittedAt: new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    isExternal: true,
  }
  writeAll(institutionId, [application, ...readAll(institutionId)])
  return application
}
