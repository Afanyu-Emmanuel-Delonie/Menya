// Tiny demo store for consent links sent by SMS. Keyed by token so the
// bank/SACCO Consent Requests pages can later read the same state.
const STORAGE_KEY = "menya_demo_consents"

export type ConsentStatus = "pending" | "accepted" | "declined"

export type ConsentRequest = {
  token: string
  institutionName: string
  requestedBy: string
  scopeLabel: string
  durationLabel: string
  memberPhone: string
}

// Every non-"expired" token resolves to the same demo request — there is no
// backend here to look one up by its real contents.
export const demoConsentRequest: Omit<ConsentRequest, "token"> = {
  institutionName: "Bank of Kigali",
  requestedBy: "Diane Umutoni, Loan Officer",
  scopeLabel: "your savings group contribution history",
  durationLabel: "12 months",
  memberPhone: "+250 788 000 201",
}

function readAll(): Record<string, ConsentStatus> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, ConsentStatus>) : {}
  } catch {
    return {}
  }
}

export function getConsentStatus(token: string): ConsentStatus {
  return readAll()[token] ?? "pending"
}

export function setConsentStatus(token: string, status: ConsentStatus): void {
  try {
    const all = readAll()
    all[token] = status
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  } catch {
    // ignore — demo-only state
  }
}
