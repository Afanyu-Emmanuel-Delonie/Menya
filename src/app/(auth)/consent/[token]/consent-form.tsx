"use client"

import { useEffect, useState } from "react"
import { IconCircleCheck, IconShieldCheck, IconHourglassOff, IconAlertTriangle, IconCircleX } from "@tabler/icons-react"
import { toast } from "sonner"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DEMO_CODE } from "@/lib/auth/mock-users"
import { demoConsentRequest, getConsentStatus, setConsentStatus, type ConsentStatus } from "@/lib/auth/consent-store"

export function ConsentForm({ token, expired }: { token: string; expired: boolean }) {
  const [stage, setStage] = useState<"verify" | "decide" | "done">("verify")
  const [status, setStatus] = useState<ConsentStatus>("pending")
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (expired) return
    const existing = getConsentStatus(token)
    if (existing !== "pending") {
      setStatus(existing)
      setStage("done")
    } else {
      toast.message("Demo code", { description: `For this prototype, enter ${DEMO_CODE}` })
    }
  }, [token, expired])

  if (expired) {
    return (
      <AuthShell title="This link has expired" subtitle="">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <IconHourglassOff className="size-7" />
          </span>
          <p className="text-sm text-muted-foreground">
            Ask {demoConsentRequest.requestedBy} to send a new request.
          </p>
        </div>
      </AuthShell>
    )
  }

  function verify(value: string) {
    if (value !== DEMO_CODE) {
      setError("That code isn't right. Check the SMS and try again.")
      setCode("")
      return
    }
    setError(null)
    setStage("decide")
  }

  function decide(next: ConsentStatus) {
    setConsentStatus(token, next)
    setStatus(next)
    setStage("done")
  }

  if (stage === "verify") {
    return (
      <AuthShell
        title="Verify it's you"
        subtitle={`We sent a code to •••• ${demoConsentRequest.memberPhone.slice(-3)}.`}
      >
        <div className="flex flex-col gap-4">
          {error ? (
            <Alert variant="destructive">
              <IconAlertTriangle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          <InputOTP
            maxLength={6}
            value={code}
            onChange={(value) => {
              setCode(value)
              if (value.length === 6) verify(value)
            }}
            autoComplete="one-time-code"
            aria-label="6-digit verification code"
            containerClassName="justify-center gap-2"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <InputOTPGroup key={i}>
                <InputOTPSlot index={i} className="size-11 rounded-lg text-base" />
              </InputOTPGroup>
            ))}
          </InputOTP>
          <Button className="h-11 w-full" disabled={code.length !== 6} onClick={() => verify(code)}>
            Verify
          </Button>
        </div>
      </AuthShell>
    )
  }

  if (stage === "decide") {
    return (
      <AuthShell title="A data request" subtitle="">
        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-kivu-100 text-kivu-700">
                <IconShieldCheck className="size-5" />
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">{demoConsentRequest.institutionName}</p>
                <p className="text-xs text-muted-foreground">{demoConsentRequest.requestedBy}</p>
              </div>
            </div>
            <dl className="mt-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">What they&apos;ll see</dt>
                <dd className="text-right font-medium text-foreground">{demoConsentRequest.scopeLabel}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">For how long</dt>
                <dd className="text-right font-medium text-foreground">{demoConsentRequest.durationLabel}</dd>
              </div>
            </dl>
          </div>

          <p className="text-xs text-muted-foreground">
            You can withdraw this at any time from your Menya profile. Declining won&apos;t affect any
            existing loans or accounts.
          </p>

          <div className="flex gap-3">
            <Button variant="outline" className="h-11 flex-1" onClick={() => decide("declined")}>
              Decline
            </Button>
            <Button className="h-11 flex-1" onClick={() => decide("accepted")}>
              Accept
            </Button>
          </div>
        </div>
      </AuthShell>
    )
  }

  const accepted = status === "accepted"
  return (
    <AuthShell title={accepted ? "You're sharing your data" : "Request declined"} subtitle="">
      <div className="flex flex-col items-center gap-4 text-center">
        <span
          className={
            accepted
              ? "flex size-14 items-center justify-center rounded-full bg-success/10 text-success"
              : "flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground"
          }
        >
          {accepted ? <IconCircleCheck className="size-7" /> : <IconCircleX className="size-7" />}
        </span>
        <p className="text-sm text-muted-foreground">
          {accepted
            ? `${demoConsentRequest.institutionName} can now see ${demoConsentRequest.scopeLabel} for ${demoConsentRequest.durationLabel}.`
            : `${demoConsentRequest.institutionName} won't get access to your data.`}
        </p>
      </div>
    </AuthShell>
  )
}
