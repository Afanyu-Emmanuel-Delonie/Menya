import { DEFAULT_ACCESS_LOG, DEFAULT_AGREEMENTS, PARTNERS, REQUESTABLE_ORGS } from "@/mock/data-sharing"
import type {
  AccessLogEntry,
  AgreementDurationMonths,
  ApproveAgreementInput,
  DataScopeArea,
  DataSharingAgreement,
  Partner,
} from "@/types/data-sharing"
import type { InstitutionKind } from "@/types/registration"

const AGREEMENTS_KEY = "menya_data_sharing_agreements"
const ACCESS_LOG_KEY = "menya_data_sharing_access_log"

function readAll<T>(key: string, seed: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) return JSON.parse(raw) as T[]
  } catch {
    // fall through to seed
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(seed))
  } catch {
    // ignore — demo-only state
  }
  return seed
}

function writeAll<T>(key: string, items: T[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // ignore — demo-only state
  }
}

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10)
}

function addMonths(isoDay: string, months: number) {
  const d = new Date(isoDay)
  d.setMonth(d.getMonth() + months)
  return isoDate(d)
}

export function getPartners(): Partner[] {
  return PARTNERS
}

export function getPartnerById(id: string): Partner | undefined {
  return PARTNERS.find((p) => p.id === id)
}

export function getRequestableOrgs() {
  return REQUESTABLE_ORGS
}

// ─── Agreements ─────────────────────────────────────────────────────────────

export function getAgreements(): DataSharingAgreement[] {
  return readAll(AGREEMENTS_KEY, DEFAULT_AGREEMENTS)
}

export function getAgreementsForOrg(orgId: string): DataSharingAgreement[] {
  return getAgreements().filter((a) => a.orgId === orgId)
}

export function getAgreementsForPartner(partnerId: string): DataSharingAgreement[] {
  return getAgreements().filter((a) => a.partnerId === partnerId)
}

export function getAgreementById(id: string): DataSharingAgreement | undefined {
  return getAgreements().find((a) => a.id === id)
}

function updateAgreement(id: string, patch: Partial<DataSharingAgreement>): DataSharingAgreement | undefined {
  const all = getAgreements()
  let updated: DataSharingAgreement | undefined
  const next = all.map((a) => {
    if (a.id !== id) return a
    updated = { ...a, ...patch }
    return updated
  })
  writeAll(AGREEMENTS_KEY, next)
  return updated
}

export function approveAgreement(id: string, input: ApproveAgreementInput): DataSharingAgreement | undefined {
  const today = isoDate(new Date())
  return updateAgreement(id, {
    status: "active",
    start: today,
    expires: addMonths(today, input.durationMonths),
    scopeAreas: input.scopeAreas,
    durationMonths: input.durationMonths,
    declineReason: null,
    responseNote: input.note?.trim() || null,
  })
}

export function declineAgreement(id: string, reason: string): DataSharingAgreement | undefined {
  return updateAgreement(id, { status: "declined", declineReason: reason, start: null, expires: null })
}

export function revokeAgreement(id: string): DataSharingAgreement | undefined {
  return updateAgreement(id, { status: "revoked" })
}

export function renewAgreement(id: string, durationMonths: AgreementDurationMonths): DataSharingAgreement | undefined {
  const today = isoDate(new Date())
  return updateAgreement(id, {
    status: "active",
    start: today,
    expires: addMonths(today, durationMonths),
    durationMonths,
  })
}

export function requestAccess(input: {
  partnerId: string
  orgId: string
  orgKind: InstitutionKind
  orgName: string
  purpose: string
  scopeAreas: DataScopeArea[]
  durationMonths: AgreementDurationMonths
}): DataSharingAgreement {
  const all = getAgreements()
  const agreement: DataSharingAgreement = {
    id: `agr-${Date.now()}`,
    partnerId: input.partnerId,
    orgId: input.orgId,
    orgKind: input.orgKind,
    orgName: input.orgName,
    purpose: input.purpose,
    scope: "aggregate",
    scopeAreas: input.scopeAreas,
    programmeIds: [],
    durationMonths: input.durationMonths,
    requestedAt: isoDate(new Date()),
    start: null,
    expires: null,
    status: "pending",
    declineReason: null,
    responseNote: null,
    lastAccessAt: null,
  }
  writeAll(AGREEMENTS_KEY, [...all, agreement])
  return agreement
}

/** A partner withdraws their own still-pending request — it disappears rather than becoming "declined". */
export function withdrawAgreement(id: string): void {
  writeAll(
    AGREEMENTS_KEY,
    getAgreements().filter((a) => a.id !== id)
  )
}

// ─── Access log ─────────────────────────────────────────────────────────────

export function getAccessLog(): AccessLogEntry[] {
  return readAll(ACCESS_LOG_KEY, DEFAULT_ACCESS_LOG)
}

export function getAccessLogForOrg(orgId: string): AccessLogEntry[] {
  return getAccessLog()
    .filter((l) => l.orgId === orgId)
    .sort((a, b) => b.at.localeCompare(a.at))
}

export function getAccessLogForAgreement(agreementId: string): AccessLogEntry[] {
  return getAccessLog()
    .filter((l) => l.agreementId === agreementId)
    .sort((a, b) => b.at.localeCompare(a.at))
}

/** How many times this agreement's partner viewed a page during the current calendar month. */
export function getViewsThisMonth(agreementId: string): number {
  const now = new Date()
  return getAccessLog().filter((l) => {
    if (l.agreementId !== agreementId) return false
    const d = new Date(l.at)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  }).length
}

export function logPartnerAccess(agreementId: string, partnerId: string, orgId: string, userName: string, page: string) {
  const entry: AccessLogEntry = {
    id: `log-${Date.now()}-${page}`,
    agreementId,
    partnerId,
    orgId,
    userName,
    page,
    at: new Date().toISOString(),
  }
  writeAll(ACCESS_LOG_KEY, [...getAccessLog(), entry])
  updateAgreement(agreementId, { lastAccessAt: entry.at })
}
