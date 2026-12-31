"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { IconHourglassOff, IconAlertTriangle, IconUsers } from "@tabler/icons-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/lib/auth/use-auth"
import { joinDetailsSchema, phoneLoginSchema, type JoinDetailsValues, type PhoneLoginValues } from "@/lib/schemas/auth"

const demoGroupName = "Twiyubake Savings Group"

function PhoneStep({ code }: { code: string }) {
  const router = useRouter()
  const { startPhoneFlow } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PhoneLoginValues>({ resolver: zodResolver(phoneLoginSchema), defaultValues: { phone: "" } })

  useEffect(() => {
    if (formError) errorRef.current?.focus()
  }, [formError])

  async function onSubmit(values: PhoneLoginValues) {
    const result = startPhoneFlow(values.phone, "join_group", { code })
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    router.push("/verify")
  }

  return (
    <AuthShell title="Join your savings group" subtitle={`You're joining ${demoGroupName}.`}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
          <span className="flex size-9 items-center justify-center rounded-full bg-kivu-100 text-kivu-700">
            <IconUsers className="size-4" />
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">{demoGroupName}</span>
            <span className="font-mono text-xs text-muted-foreground">Invite code: {code}</span>
          </div>
        </div>

        {formError ? (
          <Alert variant="destructive" ref={errorRef} tabIndex={-1}>
            <IconAlertTriangle />
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="phone">Your phone number</Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="07XX XXX XXX"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className="h-12 text-base"
            {...register("phone")}
          />
          {errors.phone ? (
            <p id="phone-error" className="text-xs text-destructive">
              {errors.phone.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="h-12 w-full text-base" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send me a code"}
        </Button>
      </form>
    </AuthShell>
  )
}

function DetailsStep({ code }: { code: string }) {
  const router = useRouter()
  const { pending, setPendingDraft } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JoinDetailsValues>({ resolver: zodResolver(joinDetailsSchema), defaultValues: { name: "" } })

  if (!pending) {
    router.replace(`/join/${code}`)
    return null
  }

  function onSubmit(values: JoinDetailsValues) {
    setPendingDraft(values)
    router.push("/pin")
  }

  return (
    <AuthShell title="What's your name?" subtitle={`So the rest of ${demoGroupName} recognise you.`}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            autoComplete="name"
            placeholder="e.g. Jean Mukamana"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            className="h-11"
            {...register("name")}
          />
          {errors.name ? (
            <p id="name-error" className="text-xs text-destructive">
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
          Continue
        </Button>
      </form>
    </AuthShell>
  )
}

export function JoinGroupForm({ code, expired }: { code: string; expired: boolean }) {
  const step = useSearchParams().get("step")

  if (expired) {
    return (
      <AuthShell title="This invite code has expired" subtitle="">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <IconHourglassOff className="size-7" />
          </span>
          <p className="text-sm text-muted-foreground">Ask your group leader for a new invite code.</p>
          <Button render={<Link href="/login" />} nativeButton={false} variant="outline" className="h-11 w-full">
            Back to sign in
          </Button>
        </div>
      </AuthShell>
    )
  }

  return step === "details" ? <DetailsStep code={code} /> : <PhoneStep code={code} />
}
