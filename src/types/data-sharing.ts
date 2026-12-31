import type { InstitutionKind } from "@/types/registration"

export type PartnerType = "ngo" | "government" | "development"

export type Partner = {
  id: string
  name: string
  type: PartnerType
  description: string
}

export type AgreementStatus = "pending" | "active" | "declined" | "revoked" | "expired"

export type AgreementDurationMonths = 3 | 6 | 12

/** What a partner asked to see within the aggregate — never names or account numbers either way. */
export type DataScopeArea = "segments" | "savings_patterns" | "credit_uptake" | "programme_reach"

export type DataSharingAgreement = {
  id: string
  partnerId: string
  orgId: string
  orgKind: InstitutionKind
  orgName: string
  purpose: string
  /** Always aggregate — partners never see raw or named records. */
  scope: "aggregate"
  scopeAreas: DataScopeArea[]
  programmeIds: string[]
  durationMonths: AgreementDurationMonths
  requestedAt: string
  start: string | null
  expires: string | null
  status: AgreementStatus
  declineReason: string | null
  /** Optional note the institution sent along with its approval. */
  responseNote: string | null
  lastAccessAt: string | null
}

export type AccessLogEntry = {
  id: string
  agreementId: string
  partnerId: string
  orgId: string
  userName: string
  page: string
  at: string
}

export type ApproveAgreementInput = {
  /** Must be a subset of the agreement's requested scopeAreas — approval can only narrow scope, never widen it. */
  scopeAreas: DataScopeArea[]
  durationMonths: AgreementDurationMonths
  note?: string | null
}
