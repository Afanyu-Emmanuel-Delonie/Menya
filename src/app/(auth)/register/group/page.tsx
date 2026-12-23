"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { IconAlertTriangle } from "@tabler/icons-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAuth } from "@/lib/auth/use-auth"
import { groupDetailsSchema, phoneLoginSchema, rwandaDistricts, type PhoneLoginValues } from "@/lib/schemas/auth"
import { z } from "zod"

const detailsSchema = groupDetailsSchema.extend({
  agreeToTerms: z.boolean().refine((v) => v, { message: "You need to agree to continue" }),
})
type DetailsValues = z.infer<typeof detailsSchema>

function PhoneStep() {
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
    const result = startPhoneFlow(values.phone, "register_group")
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    router.push("/verify")
  }

  return (
    <AuthShell title="Register your savings group" subtitle="As the group leader, start with your phone number.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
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

        <p className="text-center text-sm text-muted-foreground">
          Joining an existing group?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Ask your leader for an invite code
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

function DetailsStep() {
  const router = useRouter()
  const { pending, setPendingDraft } = useAuth()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DetailsValues>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { groupName: "", leaderName: "", district: "", memberCount: "", agreeToTerms: false },
  })

  if (!pending) {
    router.replace("/register/group")
    return null
  }

  function onSubmit(values: DetailsValues) {
    setPendingDraft({
      groupName: values.groupName,
      leaderName: values.leaderName,
      district: values.district,
      memberCount: values.memberCount,
    })
    router.push("/pin")
  }

  return (
    <AuthShell title="Tell us about your group" subtitle="Menya reviews new groups before they go live.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="groupName">Group name</Label>
          <Input
            id="groupName"
            placeholder="e.g. Twiyubake Savings Group"
            aria-invalid={!!errors.groupName}
            aria-describedby={errors.groupName ? "groupName-error" : undefined}
            className="h-11"
            {...register("groupName")}
          />
          {errors.groupName ? (
            <p id="groupName-error" className="text-xs text-destructive">
              {errors.groupName.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="leaderName">Your name</Label>
          <Input
            id="leaderName"
            autoComplete="name"
            placeholder="e.g. Jean Mukamana"
            aria-invalid={!!errors.leaderName}
            aria-describedby={errors.leaderName ? "leaderName-error" : undefined}
            className="h-11"
            {...register("leaderName")}
          />
          {errors.leaderName ? (
            <p id="leaderName-error" className="text-xs text-destructive">
              {errors.leaderName.message}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="district">District</Label>
            <Controller
              control={control}
              name="district"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="district" className="!h-11 w-full" aria-invalid={!!errors.district}>
                    <SelectValue placeholder="Choose" />
                  </SelectTrigger>
                  <SelectContent>
                    {rwandaDistricts.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.district ? <p className="text-xs text-destructive">{errors.district.message}</p> : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="memberCount">Members</Label>
            <Input
              id="memberCount"
              inputMode="numeric"
              placeholder="e.g. 15"
              aria-invalid={!!errors.memberCount}
              className="h-11"
              {...register("memberCount")}
            />
            {errors.memberCount ? <p className="text-xs text-destructive">{errors.memberCount.message}</p> : null}
          </div>
        </div>

        <Controller
          control={control}
          name="agreeToTerms"
          render={({ field }) => (
            <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <Checkbox checked={field.value} onCheckedChange={field.onChange} className="mt-0.5" />
              <span>
                I agree to Menya&apos;s{" "}
                <Link href="/terms" target="_blank" className="font-medium text-primary hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" target="_blank" className="font-medium text-primary hover:underline">
                  Privacy Notice
                </Link>
                , on behalf of our group.
              </span>
            </label>
          )}
        />
        {errors.agreeToTerms ? <p className="text-xs text-destructive">{errors.agreeToTerms.message}</p> : null}

        <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
          Continue
        </Button>
      </form>
    </AuthShell>
  )
}

function RegisterGroupContent() {
  const step = useSearchParams().get("step")
  return step === "details" ? <DetailsStep /> : <PhoneStep />
}

export default function RegisterGroupPage() {
  return (
    <Suspense fallback={null}>
      <RegisterGroupContent />
    </Suspense>
  )
}
