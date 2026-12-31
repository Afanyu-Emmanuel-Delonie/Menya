import type { InstitutionKind } from "@/types/registration"

export type PartnerType = "ngo" | "government"

export type Partner = {
  id: string
  name: string
  type: PartnerType
  description: string
}

export type AgreementStatus = "pending" | "active" | "declined" | "revoked" | "expired"

export type AgreementDurationMonths = 3 | 6 | 12

export type DataSharingAgreement = {
  id: string
  partnerId: string
  orgId: string
  orgKind: InstitutionKind
  orgName: string
  purpose: string
  /** Always aggregate — partners never see raw or named records. */
  scope: "aggregate"
  programmeIds: string[]
  durationMonths: AgreementDurationMonths
  requestedAt: string
  start: string | null
  expires: string | null
  status: AgreementStatus
  declineReason: string | null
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
  programmeIds: string[]
  durationMonths: AgreementDurationMonths
}
