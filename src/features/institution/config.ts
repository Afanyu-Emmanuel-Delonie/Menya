import type { InstitutionKind } from "@/types/registration"

export type InstitutionKindConfig = {
  label: string
  description: string
  licenceLabel: string
  licenceHelp: string
  /** What this institution calls the people it serves, for the portal's nav and copy. */
  people: string
  documentLabels: {
    operatingLicence: string
    businessRegistration: string
    authorizationLetter: string
  }
}

export const institutionKindConfig: Record<InstitutionKind, InstitutionKindConfig> = {
  bank: {
    label: "Bank",
    description: "A commercial bank regulated by the National Bank of Rwanda.",
    licenceLabel: "Banking licence number",
    licenceHelp: "Issued by the National Bank of Rwanda (BNR).",
    people: "Customers",
    documentLabels: {
      operatingLicence: "Banking licence",
      businessRegistration: "Business registration certificate",
      authorizationLetter: "Letter of authorisation",
    },
  },
  sacco: {
    label: "SACCO",
    description: "A Savings and Credit Cooperative registered with RCA.",
    licenceLabel: "Cooperative registration number",
    licenceHelp: "Issued by the Rwanda Cooperative Agency (RCA).",
    people: "Members",
    documentLabels: {
      operatingLicence: "Cooperative registration certificate",
      businessRegistration: "Business registration certificate",
      authorizationLetter: "Letter of authorisation",
    },
  },
}

export const dataSourceOptions = [
  { id: "savings", label: "Savings account activity" },
  { id: "loans", label: "Loan repayment history" },
  { id: "momo", label: "Mobile money transactions" },
  { id: "group_contributions", label: "Savings group contributions" },
] as const

export const expectedRecordsOptions = [
  "Fewer than 1,000",
  "1,000 – 10,000",
  "10,000 – 50,000",
  "More than 50,000",
] as const

export const dataProcessingAgreementText =
  "Menya processes the records your institution sends only to generate inclusion scores and the plain-language " +
  "reasons behind them. Data is encrypted in transit and at rest, kept only as long as the related consent is " +
  "active, and never sold or shared with anyone outside the consent you and your customers agree to. You can " +
  "request a full export or deletion of your institution's data at any time."

export const consentPolicyText =
  "Every customer record your institution sends is only ever scored or shown to anyone else once that customer " +
  "has given consent through Menya — your institution cannot submit someone's data and expect a score back " +
  "without it. Customers see who is asking, what for, and can withdraw consent at any time, which immediately " +
  "stops any new access to their data."
