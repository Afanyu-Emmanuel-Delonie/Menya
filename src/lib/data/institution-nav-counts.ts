import type { InstitutionNavCounts } from "@/components/layout/nav-config"

const counts: Record<string, InstitutionNavCounts> = {
  "bank-of-kigali": { consentPending: 4, applicationsNew: 7 },
  "umurenge-sacco-nyarugenge": { consentPending: 2, applicationsNew: 3 },
}

export function getInstitutionNavCounts(institutionId?: string): InstitutionNavCounts {
  if (!institutionId) return {}
  return counts[institutionId] ?? {}
}
