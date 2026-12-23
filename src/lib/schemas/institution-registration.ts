import { z } from "zod"

export const institutionKindSchema = z.object({
  kind: z.enum(["bank", "sacco"], { error: "Choose Bank or SACCO to continue" }),
})
export type InstitutionKindValues = z.infer<typeof institutionKindSchema>

export const institutionOrgSchema = z.object({
  legalName: z.string().min(2, "Enter the organisation's legal name"),
  licenceNumber: z.string().min(2, "Enter the licence or registration number"),
  tin: z.string().min(2, "Enter the Tax Identification Number"),
  headOfficeDistrict: z.string().min(1, "Choose the head-office district"),
  branchCount: z.string().min(1, "Enter the number of branches"),
})
export type InstitutionOrgValues = z.infer<typeof institutionOrgSchema>

export const institutionAdminContactSchema = z.object({
  fullName: z.string().min(2, "Enter the admin's full name"),
  jobTitle: z.string().min(2, "Enter their job title"),
  email: z.email("Enter a valid work email address"),
  phone: z
    .string()
    .min(1, "Enter a phone number")
    .regex(/^(\+?250|0)?7\d{8}$/, "Enter a valid Rwandan phone number"),
})
export type InstitutionAdminContactValues = z.infer<typeof institutionAdminContactSchema>

export const institutionDocumentsSchema = z.object({
  operatingLicence: z.array(z.object({ name: z.string(), sizeLabel: z.string() })).min(1, "Upload this document"),
  businessRegistration: z
    .array(z.object({ name: z.string(), sizeLabel: z.string() }))
    .min(1, "Upload this document"),
  authorizationLetter: z
    .array(z.object({ name: z.string(), sizeLabel: z.string() }))
    .min(1, "Upload this document"),
})
export type InstitutionDocumentsValues = z.infer<typeof institutionDocumentsSchema>

export const institutionDataAgreementsSchema = z.object({
  dataSources: z.array(z.string()).min(1, "Choose at least one data source"),
  expectedRecordsPerMonth: z.string().min(1, "Choose an estimate"),
  dataProcessingAgreed: z.boolean().refine((v) => v, { message: "You need to agree to continue" }),
  consentPolicyAgreed: z.boolean().refine((v) => v, { message: "You need to agree to continue" }),
})
export type InstitutionDataAgreementsValues = z.infer<typeof institutionDataAgreementsSchema>
