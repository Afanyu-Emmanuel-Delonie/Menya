"use client"

import { Suspense, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

import { Stepper } from "@/components/shared/stepper"
import { clearInstitutionDraft, loadInstitutionDraft, saveInstitutionDraft, submitInstitutionApplication } from "@/lib/registration/store"
import type {
  InstitutionAdminContact,
  InstitutionDataAgreements,
  InstitutionDocuments,
  InstitutionDraft,
  InstitutionOrgDetails,
} from "@/types/registration"

import { KindStep } from "./kind-step"
import { OrgStep } from "./org-step"
import { AdminContactStep } from "./admin-contact-step"
import { DocumentsStep } from "./documents-step"
import { DataAgreementsStep } from "./data-agreements-step"
import { ReviewStep } from "./review-step"

const STEP_LABELS = ["Start", "Organisation", "Admin", "Documents", "Data", "Review"]

function RegisterInstitutionContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loaded, setLoaded] = useState(false)
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<InstitutionDraft>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setDraft(loadInstitutionDraft())
    const requestedStep = Number(searchParams.get("step"))
    const kindParam = searchParams.get("kind") as InstitutionDraft["kind"] | null
    const initial: InstitutionDraft = loadInstitutionDraft()
    if (kindParam === "bank" || kindParam === "sacco") {
      const next = saveInstitutionDraft({ kind: kindParam })
      setDraft(next)
      setStep(1)
    } else if (Number.isInteger(requestedStep) && requestedStep >= 0 && requestedStep <= 5) {
      setDraft(initial)
      setStep(requestedStep)
    } else {
      setDraft(initial)
    }
    setLoaded(true)
  }, [searchParams])

  function persist(patch: InstitutionDraft) {
    const next = saveInstitutionDraft(patch)
    setDraft(next)
  }

  function handleSubmit() {
    if (!draft.kind || !draft.org || !draft.adminContact || !draft.documents || !draft.dataAgreements) return
    setIsSubmitting(true)
    const application = submitInstitutionApplication({
      kind: draft.kind,
      org: draft.org as InstitutionOrgDetails,
      adminContact: draft.adminContact as InstitutionAdminContact,
      documents: draft.documents as InstitutionDocuments,
      dataAgreements: draft.dataAgreements as InstitutionDataAgreements,
    })
    router.push(`/pending?type=institution&ref=${application.referenceNumber}`)
  }

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          <span className="text-sm">Loading…</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background px-6 py-10">
      <div className="mx-auto flex max-w-2xl flex-col gap-8">
        <Link href="/login" className="flex items-center gap-2 self-center">
          <Image src="/logo/menya-mark-brand.svg" alt="" width={24} height={30} />
          <span className="font-heading text-lg font-semibold text-foreground">menya</span>
        </Link>

        <Stepper steps={STEP_LABELS} currentIndex={step} />

        <div className="rounded-xl border bg-card p-6 sm:p-8">
          {step === 0 ? (
            <KindStep
              defaultValue={draft.kind}
              onNext={(kind) => {
                persist({ kind })
                setStep(1)
              }}
            />
          ) : null}

          {step === 1 && draft.kind ? (
            <OrgStep
              kind={draft.kind}
              defaultValues={draft.org ?? {}}
              onBack={() => setStep(0)}
              onNext={(values) => {
                persist({ org: values })
                setStep(2)
              }}
            />
          ) : null}

          {step === 2 ? (
            <AdminContactStep
              defaultValues={draft.adminContact ?? {}}
              onBack={() => setStep(1)}
              onNext={(values) => {
                persist({ adminContact: values })
                setStep(3)
              }}
            />
          ) : null}

          {step === 3 && draft.kind ? (
            <DocumentsStep
              kind={draft.kind}
              defaultValues={draft.documents ?? {}}
              onBack={() => setStep(2)}
              onNext={(values) => {
                persist({ documents: values })
                setStep(4)
              }}
            />
          ) : null}

          {step === 4 ? (
            <DataAgreementsStep
              defaultValues={draft.dataAgreements ?? {}}
              onBack={() => setStep(3)}
              onNext={(values) => {
                persist({ dataAgreements: values })
                setStep(5)
              }}
            />
          ) : null}

          {step === 5 && draft.kind && draft.org && draft.adminContact && draft.documents && draft.dataAgreements ? (
            <ReviewStep
              draft={{
                kind: draft.kind,
                org: draft.org as InstitutionOrgDetails,
                adminContact: draft.adminContact as InstitutionAdminContact,
                documents: draft.documents as InstitutionDocuments,
                dataAgreements: draft.dataAgreements as InstitutionDataAgreements,
              }}
              onEdit={setStep}
              onBack={() => setStep(4)}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
            />
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => {
            clearInstitutionDraft()
            router.push("/login")
          }}
          className="self-center text-sm text-muted-foreground hover:underline"
        >
          Save and exit
        </button>
      </div>
    </div>
  )
}

export default function RegisterInstitutionPage() {
  return (
    <Suspense fallback={null}>
      <RegisterInstitutionContent />
    </Suspense>
  )
}
