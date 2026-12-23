"use client"

import { useState } from "react"
import { IconPencil } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { institutionKindConfig } from "@/features/institution/config"
import type {
  InstitutionAdminContact,
  InstitutionDataAgreements,
  InstitutionDocuments,
  InstitutionKind,
  InstitutionOrgDetails,
} from "@/types/registration"

type CompleteDraft = {
  kind: InstitutionKind
  org: InstitutionOrgDetails
  adminContact: InstitutionAdminContact
  documents: InstitutionDocuments
  dataAgreements: InstitutionDataAgreements
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  )
}

function SummarySection({
  title,
  stepIndex,
  onEdit,
  children,
}: {
  title: string
  stepIndex: number
  onEdit: (step: number) => void
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-sm font-semibold text-foreground">{title}</h2>
        <button
          type="button"
          onClick={() => onEdit(stepIndex)}
          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <IconPencil className="size-3" />
          Edit
        </button>
      </div>
      <div className="mt-2 flex flex-col divide-y">{children}</div>
    </div>
  )
}

export function ReviewStep({
  draft,
  onEdit,
  onBack,
  onSubmit,
  isSubmitting,
}: {
  draft: CompleteDraft
  onEdit: (step: number) => void
  onBack: () => void
  onSubmit: () => void
  isSubmitting: boolean
}) {
  const [confirmed, setConfirmed] = useState(false)
  const config = institutionKindConfig[draft.kind]
  const allDocuments = [
    ...draft.documents.operatingLicence,
    ...draft.documents.businessRegistration,
    ...draft.documents.authorizationLetter,
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground">Review & submit</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Check everything looks right before you submit.</p>
      </div>

      <div className="flex flex-col gap-4">
        <SummarySection title="Organisation" stepIndex={1} onEdit={onEdit}>
          <SummaryRow label="Type" value={config.label} />
          <SummaryRow label="Legal name" value={draft.org.legalName} />
          <SummaryRow label={config.licenceLabel} value={draft.org.licenceNumber} />
          <SummaryRow label="TIN" value={draft.org.tin} />
          <SummaryRow label="Head office" value={draft.org.headOfficeDistrict} />
          <SummaryRow label="Branches" value={draft.org.branchCount} />
        </SummarySection>

        <SummarySection title="Admin contact" stepIndex={2} onEdit={onEdit}>
          <SummaryRow label="Name" value={draft.adminContact.fullName} />
          <SummaryRow label="Job title" value={draft.adminContact.jobTitle} />
          <SummaryRow label="Email" value={draft.adminContact.email} />
          <SummaryRow label="Phone" value={draft.adminContact.phone} />
        </SummarySection>

        <SummarySection title="Documents" stepIndex={3} onEdit={onEdit}>
          <SummaryRow label="Files uploaded" value={`${allDocuments.length}`} />
        </SummarySection>

        <SummarySection title="Data & agreements" stepIndex={4} onEdit={onEdit}>
          <SummaryRow label="Data sources" value={`${draft.dataAgreements.dataSources.length} selected`} />
          <SummaryRow label="Expected records / month" value={draft.dataAgreements.expectedRecordsPerMonth} />
          <SummaryRow label="Agreements" value="Both accepted" />
        </SummarySection>
      </div>

      <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
        <Checkbox checked={confirmed} onCheckedChange={(v) => setConfirmed(!!v)} className="mt-0.5" />
        Everything above is accurate to the best of my knowledge.
      </label>

      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" className="h-11" onClick={onBack}>
          Back
        </Button>
        <Button type="button" className="h-11" disabled={!confirmed || isSubmitting} onClick={onSubmit}>
          {isSubmitting ? "Submitting…" : "Submit application"}
        </Button>
      </div>
    </div>
  )
}
