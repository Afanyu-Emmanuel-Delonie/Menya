import type { InstitutionKind } from "@/types/registration"
import type { DataSourceConfig } from "@/types/uploads"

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

/** The fixed set of fields Menya maps every upload's columns onto, regardless of source. */
export const menyaUploadFields = [
  "Account/Member number",
  "Phone",
  "Date",
  "Amount",
  "Type",
  "Balance",
  "Description",
] as const

export const requiredUploadFields: (typeof menyaUploadFields)[number][] = [
  "Account/Member number",
  "Phone",
  "Date",
  "Amount",
]

export const dataSourceConfig: Record<InstitutionKind, DataSourceConfig[]> = {
  bank: [
    {
      id: "core_banking",
      label: "Core banking export",
      description: "Account transactions, balances and loan repayments from your core banking system.",
      schedule: "Weekly, Mondays",
      templateFile: "/templates/core_banking_template.csv",
      fields: [...menyaUploadFields],
    },
    {
      id: "momo",
      label: "MoMo statements",
      description: "Mobile money transaction statements for your customers.",
      schedule: "Weekly, Wednesdays",
      templateFile: "/templates/momo_template.csv",
      fields: [...menyaUploadFields],
    },
  ],
  sacco: [
    {
      id: "sacco_ledger",
      label: "SACCO ledger",
      description: "Member savings, loan repayments and share transactions from your SACCO system.",
      schedule: "Weekly, Mondays",
      templateFile: "/templates/sacco_ledger_template.csv",
      fields: [...menyaUploadFields],
    },
    {
      id: "momo",
      label: "MoMo statements",
      description: "Mobile money transaction statements for your members.",
      schedule: "Weekly, Wednesdays",
      templateFile: "/templates/momo_template.csv",
      fields: [...menyaUploadFields],
    },
    {
      id: "share_capital",
      label: "Share capital records",
      description: "Member share capital contributions and balances.",
      schedule: "Monthly, 1st",
      templateFile: "/templates/share_capital_template.csv",
      fields: [...menyaUploadFields],
    },
  ],
}
