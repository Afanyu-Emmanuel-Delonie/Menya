import type { ConsentScope } from "@/types/consent-analytics"

export type ConsentTerms = {
  scopes: ConsentScope[]
  durationMonths: number
}

export const DEFAULT_CONSENT_TERMS: ConsentTerms = {
  scopes: ["transaction_history", "savings_balance", "loan_history", "credit_score"],
  durationMonths: 12,
}

function storageKey(institutionId: string) {
  return `menya_consent_terms_${institutionId}`
}

export function getConsentTerms(institutionId: string): ConsentTerms {
  try {
    const raw = window.localStorage.getItem(storageKey(institutionId))
    if (!raw) return DEFAULT_CONSENT_TERMS
    return JSON.parse(raw) as ConsentTerms
  } catch {
    return DEFAULT_CONSENT_TERMS
  }
}

export function setConsentTerms(institutionId: string, terms: ConsentTerms) {
  try {
    window.localStorage.setItem(storageKey(institutionId), JSON.stringify(terms))
  } catch {
    // ignore storage errors — nothing to persist to
  }
}

export function durationLabel(months: number) {
  if (months === 6) return "6 months"
  if (months === 12) return "1 year"
  if (months === 24) return "2 years"
  return `${months} months`
}
