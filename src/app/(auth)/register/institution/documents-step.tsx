"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { FileUploadDropzone } from "@/components/shared/file-upload-dropzone"
import { institutionKindConfig } from "@/features/institution/config"
import { institutionDocumentsSchema } from "@/lib/schemas/institution-registration"
import type { InstitutionDocuments, InstitutionKind, MockDocument } from "@/types/registration"

export function DocumentsStep({
  kind,
  defaultValues,
  onNext,
  onBack,
}: {
  kind: InstitutionKind
  defaultValues: Partial<InstitutionDocuments>
  onNext: (values: InstitutionDocuments) => void
  onBack: () => void
}) {
  const config = institutionKindConfig[kind]
  const [operatingLicence, setOperatingLicence] = useState<MockDocument[]>(defaultValues.operatingLicence ?? [])
  const [businessRegistration, setBusinessRegistration] = useState<MockDocument[]>(
    defaultValues.businessRegistration ?? [],
  )
  const [authorizationLetter, setAuthorizationLetter] = useState<MockDocument[]>(
    defaultValues.authorizationLetter ?? [],
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  function handleContinue() {
    const values = { operatingLicence, businessRegistration, authorizationLetter }
    const result = institutionDocumentsSchema.safeParse(values)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) {
        const key = issue.path[0]
        if (typeof key === "string") fieldErrors[key] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})
    onNext(values)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground">Documents</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          This is a prototype — files aren&apos;t uploaded anywhere, only the file name is kept.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <FileUploadDropzone
          id="operatingLicence"
          label={config.documentLabels.operatingLicence}
          files={operatingLicence}
          onChange={setOperatingLicence}
          error={errors.operatingLicence}
        />
        <FileUploadDropzone
          id="businessRegistration"
          label={config.documentLabels.businessRegistration}
          files={businessRegistration}
          onChange={setBusinessRegistration}
          error={errors.businessRegistration}
        />
        <FileUploadDropzone
          id="authorizationLetter"
          label={config.documentLabels.authorizationLetter}
          files={authorizationLetter}
          onChange={setAuthorizationLetter}
          error={errors.authorizationLetter}
        />
      </div>

      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" className="h-11" onClick={onBack}>
          Back
        </Button>
        <Button type="button" className="h-11" onClick={handleContinue}>
          Continue
        </Button>
      </div>
    </div>
  )
}
