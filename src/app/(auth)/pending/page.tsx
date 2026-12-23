"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { IconHourglass, IconAlertTriangle } from "@tabler/icons-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { StatusTimeline, type TimelineTone } from "@/components/shared/status-timeline"
import { useAuth } from "@/lib/auth/use-auth"
import { getInstitutionApplication, resumeInstitutionDraftFromApplication } from "@/lib/registration/store"
import type { InstitutionApplication } from "@/types/registration"

const TIMELINE_STEPS = ["Submitted", "In review", "Approved"]

function statusToTimeline(status: InstitutionApplication["status"]): { currentIndex: number; tone: TimelineTone } {
  switch (status) {
    case "submitted":
      return { currentIndex: 0, tone: "neutral" }
    case "in_review":
      return { currentIndex: 1, tone: "neutral" }
    case "changes_requested":
      return { currentIndex: 1, tone: "warning" }
    case "rejected":
      return { currentIndex: 1, tone: "negative" }
    case "approved":
      return { currentIndex: 3, tone: "positive" }
  }
}

function InstitutionPending({ referenceNumber }: { referenceNumber: string }) {
  const router = useRouter()
  const [loaded, setLoaded] = useState(false)
  const [application, setApplication] = useState<InstitutionApplication | undefined>(undefined)

  useEffect(() => {
    setApplication(getInstitutionApplication(referenceNumber))
    setLoaded(true)
  }, [referenceNumber])

  if (!loaded) {
    return (
      <AuthShell title="Loading…" subtitle="">
        <div className="flex justify-center py-6">
          <div className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent text-muted-foreground" />
        </div>
      </AuthShell>
    )
  }

  if (!application) {
    return (
      <AuthShell title="We couldn't find that application" subtitle="">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <IconAlertTriangle className="size-7" />
          </span>
          <p className="text-sm text-muted-foreground">
            Check the link you were given, or start a new application.
          </p>
          <Button variant="outline" className="h-11 w-full" onClick={() => router.push("/register/institution")}>
            Start a new application
          </Button>
        </div>
      </AuthShell>
    )
  }

  const { currentIndex, tone } = statusToTimeline(application.status)

  return (
    <AuthShell title="Thanks for applying" subtitle="">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
            <IconHourglass className="size-7" />
          </span>
          <p className="mt-2 text-sm text-muted-foreground">Your reference number</p>
          <p className="font-mono text-lg font-semibold tabular-nums text-foreground">
            {application.referenceNumber}
          </p>
        </div>

        <StatusTimeline steps={TIMELINE_STEPS} currentIndex={currentIndex} tone={tone} />

        {application.status === "submitted" || application.status === "in_review" ? (
          <p className="rounded-xl bg-muted/40 p-3 text-center text-sm text-muted-foreground">
            Menya checks every new application before it goes live — this usually takes 1–2 working days.
            We&apos;ll email {application.adminContact.email} as soon as there&apos;s an update.
          </p>
        ) : null}

        {application.status === "changes_requested" && application.reviewNote ? (
          <div className="flex flex-col gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4">
            <p className="text-sm font-medium text-foreground">
              We need one change before we can continue: {application.reviewNote.stepLabel}
            </p>
            <p className="text-sm text-muted-foreground">{application.reviewNote.note}</p>
            <Button
              className="h-11 w-full"
              onClick={() => {
                resumeInstitutionDraftFromApplication(application)
                router.push(`/register/institution?step=${application.reviewNote!.step}`)
              }}
            >
              Fix and resubmit
            </Button>
          </div>
        ) : null}

        {application.status === "rejected" && application.rejection ? (
          <div className="flex flex-col gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-4">
            <p className="text-sm font-medium text-foreground">We couldn&apos;t approve this application</p>
            <p className="text-sm text-muted-foreground">{application.rejection.reason}</p>
          </div>
        ) : null}

        {application.status === "approved" ? (
          <div className="flex flex-col gap-2 rounded-xl border border-success/40 bg-success/10 p-4 text-center">
            <p className="text-sm font-medium text-foreground">Your application was approved</p>
            <p className="text-sm text-muted-foreground">
              We&apos;ve sent an invite link to {application.adminContact.email} to set up your Admin account.
            </p>
          </div>
        ) : null}

        <Button variant="outline" className="h-11 w-full" onClick={() => router.push("/login")}>
          Back to sign in
        </Button>
      </div>
    </AuthShell>
  )
}

function GroupPending() {
  const router = useRouter()
  const { user, signOut } = useAuth()

  useEffect(() => {
    if (!user) router.replace("/login")
  }, [user, router])

  if (!user) return null

  return (
    <AuthShell title="Your group is waiting for approval" subtitle="">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-kivu-100 text-kivu-700">
          <IconHourglass className="size-7" />
        </span>
        <p className="text-sm text-muted-foreground">
          Thanks, {user.name.split(" ")[0]}. Menya checks every new savings group before it goes live —{" "}
          {user.groupName} is being reviewed now. We&apos;ll text the group when it&apos;s ready, usually
          within two business days.
        </p>
        <Button
          variant="outline"
          className="h-11 w-full"
          onClick={() => {
            signOut()
            router.push("/login")
          }}
        >
          Sign out
        </Button>
      </div>
    </AuthShell>
  )
}

function PendingContent() {
  const searchParams = useSearchParams()
  const type = searchParams.get("type")
  const referenceNumber = searchParams.get("ref")

  if (type === "institution" && referenceNumber) {
    return <InstitutionPending referenceNumber={referenceNumber} />
  }

  return <GroupPending />
}

export default function PendingPage() {
  return (
    <Suspense fallback={null}>
      <PendingContent />
    </Suspense>
  )
}
