"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { IconAlertTriangle } from "@tabler/icons-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { useAuth } from "@/lib/auth/use-auth"

export default function PinPage() {
  const router = useRouter()
  const { pending, completePin } = useAuth()
  const isCreating = pending ? pending.flow !== "login" : false

  const [pin, setPin] = useState("")
  const [confirmPin, setConfirmPin] = useState("")
  const [step, setStep] = useState<"pin" | "confirm">("pin")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pending) router.replace("/login")
  }, [pending, router])

  if (!pending) return null

  async function finish(finalPin: string, finalConfirm?: string) {
    setSubmitting(true)
    const result = completePin(finalPin, finalConfirm)
    setSubmitting(false)

    if (!result.ok) {
      if (result.locked) {
        router.push("/locked")
        return
      }
      setError(result.error)
      setPin("")
      setConfirmPin("")
      setStep("pin")
      requestAnimationFrame(() => errorRef.current?.focus())
      return
    }

    router.push(result.portalHome ?? "/")
  }

  function handlePinChange(value: string) {
    setPin(value)
    if (value.length !== 5) return
    if (isCreating) {
      setStep("confirm")
    } else {
      finish(value)
    }
  }

  function handleConfirmChange(value: string) {
    setConfirmPin(value)
    if (value.length === 5) finish(pin, value)
  }

  return (
    <AuthShell
      title={isCreating ? (step === "pin" ? "Create a PIN" : "Confirm your PIN") : "Enter your PIN"}
      subtitle={
        isCreating
          ? step === "pin"
            ? "Choose a 5-digit PIN. You'll use it to sign in from now on."
            : "Enter the same 5 digits again."
          : "Your 5-digit PIN keeps your account safe."
      }
    >
      <div className="flex flex-col gap-4">
        {error ? (
          <Alert variant="destructive" ref={errorRef} tabIndex={-1}>
            <IconAlertTriangle />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {step === "pin" ? (
          <InputOTP
            key="pin"
            maxLength={5}
            value={pin}
            onChange={handlePinChange}
            inputMode="numeric"
            aria-label={isCreating ? "Create a 5-digit PIN" : "Enter your 5-digit PIN"}
            aria-invalid={!!error}
            containerClassName="justify-center gap-2"
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <InputOTPGroup key={i}>
                <InputOTPSlot index={i} className="size-12 rounded-lg text-lg" />
              </InputOTPGroup>
            ))}
          </InputOTP>
        ) : (
          <InputOTP
            key="confirm"
            maxLength={5}
            value={confirmPin}
            onChange={handleConfirmChange}
            inputMode="numeric"
            aria-label="Confirm your 5-digit PIN"
            aria-invalid={!!error}
            containerClassName="justify-center gap-2"
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <InputOTPGroup key={i}>
                <InputOTPSlot index={i} className="size-12 rounded-lg text-lg" />
              </InputOTPGroup>
            ))}
          </InputOTP>
        )}

        <Button
          className="h-11 w-full"
          disabled={submitting || (step === "pin" ? pin.length !== 5 : confirmPin.length !== 5)}
          onClick={() => (step === "pin" ? handlePinChange(pin) : finish(pin, confirmPin))}
        >
          {submitting ? "Checking…" : step === "pin" && isCreating ? "Continue" : "Confirm"}
        </Button>

        {isCreating && step === "confirm" ? (
          <button
            type="button"
            onClick={() => {
              setStep("pin")
              setConfirmPin("")
              setError(null)
            }}
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Start over
          </button>
        ) : null}
      </div>
    </AuthShell>
  )
}
