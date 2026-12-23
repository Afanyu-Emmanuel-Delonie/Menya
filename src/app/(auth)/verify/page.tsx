"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { IconAlertTriangle } from "@tabler/icons-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { useAuth } from "@/lib/auth/use-auth"
import { DEMO_CODE } from "@/lib/auth/mock-users"

const RESEND_SECONDS = 30

export default function VerifyPage() {
  const router = useRouter()
  const { pending, verifyCode, resendCode } = useAuth()
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS)
  const errorRef = useRef<HTMLDivElement>(null)
  const announced = useRef(false)

  useEffect(() => {
    if (!pending) router.replace("/login")
  }, [pending, router])

  useEffect(() => {
    if (!announced.current) {
      announced.current = true
      toast.message(pending?.method === "password" ? "Demo 2FA code" : "Demo code", {
        description: `For this prototype, enter ${DEMO_CODE}`,
      })
    }
  }, [pending])

  useEffect(() => {
    if (secondsLeft <= 0) return
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [secondsLeft])

  if (!pending) return null

  const isStaff = pending.method === "password"

  async function submit(value: string) {
    if (value.length !== 6 || submitting) return
    setSubmitting(true)
    const result = verifyCode(value)
    setSubmitting(false)

    if (!result.ok) {
      if (result.locked) {
        router.push("/locked")
        return
      }
      setError(result.error)
      setCode("")
      requestAnimationFrame(() => errorRef.current?.focus())
      return
    }

    setError(null)
    if (result.next === "portal" && result.portalHome) {
      router.push(result.portalHome)
    } else if (result.next === "pin") {
      router.push("/pin")
    } else if (result.next === "register_details") {
      router.push("/register/group?step=details")
    } else if (result.next === "join_details") {
      router.push(`/join/${pending!.draft.code ?? ""}?step=details`)
    }
  }

  function handleResend() {
    resendCode()
    setSecondsLeft(RESEND_SECONDS)
    toast.message(pending?.method === "password" ? "Demo 2FA code" : "Demo code", {
      description: `For this prototype, enter ${DEMO_CODE}`,
    })
  }

  return (
    <AuthShell
      title={isStaff ? "Enter your 2FA code" : "Enter your verification code"}
      subtitle={
        isStaff
          ? `For your security, enter the 6-digit code sent to ${pending.maskedContact}.`
          : `We sent a 6-digit code to ${pending.maskedContact}.`
      }
    >
      <div className="flex flex-col gap-4">
        {error ? (
          <Alert variant="destructive" ref={errorRef} tabIndex={-1}>
            <IconAlertTriangle />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <InputOTP
          maxLength={6}
          value={code}
          onChange={(value) => {
            setCode(value)
            if (value.length === 6) submit(value)
          }}
          autoComplete="one-time-code"
          aria-label={isStaff ? "6-digit 2FA code" : "6-digit verification code"}
          aria-invalid={!!error}
          containerClassName="justify-center gap-2"
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <InputOTPGroup key={i}>
              <InputOTPSlot index={i} className="size-11 rounded-lg text-base" />
            </InputOTPGroup>
          ))}
        </InputOTP>

        <Button className="h-11 w-full" disabled={code.length !== 6 || submitting} onClick={() => submit(code)}>
          {submitting ? "Verifying…" : "Verify"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Didn&apos;t receive the code?{" "}
          {secondsLeft > 0 ? (
            <span>Resend in {secondsLeft}s</span>
          ) : (
            <button type="button" onClick={handleResend} className="font-medium text-primary hover:underline">
              Resend
            </button>
          )}
        </p>
      </div>
    </AuthShell>
  )
}
