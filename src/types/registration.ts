export type ApplicationStatus = "submitted" | "in_review" | "changes_requested" | "approved" | "rejected"

export type InstitutionKind = "bank" | "sacco"

export type MockDocument = {
  name: string
  sizeLabel: string
}

export type InstitutionOrgDetails = {
  legalName: string
  licenceNumber: string
  tin: string
  headOfficeDistrict: string
  branchCount: string
}

export type InstitutionAdminContact = {
  fullName: string
  jobTitle: string
  email: string
  phone: string
}

export type InstitutionDocuments = {
  operatingLicence: MockDocument[]
  businessRegistration: MockDocument[]
  authorizationLetter: MockDocument[]
}

export type InstitutionDataAgreements = {
  dataSources: string[]
  expectedRecordsPerMonth: string
  dataProcessingAgreed: boolean
  consentPolicyAgreed: boolean
}

export type ReviewNote = {
  step: number
  stepLabel: string
  note: string
  at: string
}

export type RejectionNote = {
  reason: string
  at: string
}

export type InstitutionApplication = {
  id: string
  referenceNumber: string
  applicationType: "institution"
  kind: InstitutionKind
  status: ApplicationStatus
  submittedAt: string
  org: InstitutionOrgDetails
  adminContact: InstitutionAdminContact
  documents: InstitutionDocuments
  dataAgreements: InstitutionDataAgreements
  reviewNote?: ReviewNote
  rejection?: RejectionNote
}

export type InstitutionDraft = {
  kind?: InstitutionKind
  org?: Partial<InstitutionOrgDetails>
  adminContact?: Partial<InstitutionAdminContact>
  documents?: Partial<InstitutionDocuments>
  dataAgreements?: Partial<InstitutionDataAgreements>
}
