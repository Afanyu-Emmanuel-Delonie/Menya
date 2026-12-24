"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, Controller } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { IconCheck, IconCopy } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { institutionRoleLabel } from "@/components/layout/nav-config"
import { defaultInstitutionRoles, branchScopeFor, can } from "@/lib/roles"
import { rwandaPhone } from "@/lib/schemas/auth"
import { inviteTeamMember } from "@/lib/data/institution-team"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import type { Branch } from "@/types/branch"
import type { InstitutionKind } from "@/types/registration"

const formSchema = z.object({
  name: z.string().min(2, "Enter their full name"),
  email: z.email("Enter a valid work email"),
  phone: rwandaPhone,
  role: z.custom<InstitutionRole>((v) => typeof v === "string" && v.length > 0, "Choose a role"),
  branchId: z.string().optional(),
  approvalLimitRwf: z.number().int().nonnegative().optional(),
})

type FormValues = z.infer<typeof formSchema>

export function InviteMemberSheet({
  open,
  onOpenChange,
  type,
  institutionId,
  branches,
  onInvited,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: InstitutionKind
  institutionId: string
  branches: Branch[]
  onInvited: () => void
}) {
  const [inviteLink, setInviteLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", phone: "", role: "loan_officer", branchId: undefined, approvalLimitRwf: undefined },
  })

  const role = watch("role")
  const showApprovalLimit = role ? can(role, "decisions", "approve") : false
  const scope = role ? branchScopeFor(role) : "own_branch"

  async function onSubmit(values: FormValues) {
    const member = inviteTeamMember(institutionId, values)
    setInviteLink(`/invite/${member.inviteToken}`)
    onInvited()
  }

  function handleClose(next: boolean) {
    if (!next) {
      reset()
      setInviteLink(null)
      setCopied(false)
    }
    onOpenChange(next)
  }

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Invite a team member</SheetTitle>
          <SheetDescription>They&apos;ll get a link to set their own password and sign in with a 2FA code.</SheetDescription>
        </SheetHeader>

        {inviteLink ? (
          <div className="flex flex-col gap-4 px-4">
            <p className="text-sm text-foreground">Invite sent. In this demo, share this link with them directly:</p>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
              <span className="flex-1 truncate font-mono text-xs text-foreground">{inviteLink}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Copy link"
                onClick={() => {
                  navigator.clipboard?.writeText(`${window.location.origin}${inviteLink}`)
                  setCopied(true)
                  toast.success("Link copied")
                }}
              >
                {copied ? <IconCheck className="size-4" /> : <IconCopy className="size-4" />}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="member-name">Full name</Label>
              <Input id="member-name" autoComplete="name" {...register("name")} aria-invalid={!!errors.name} />
              {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="member-email">Work email</Label>
              <Input id="member-email" type="email" autoComplete="email" {...register("email")} aria-invalid={!!errors.email} />
              {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="member-phone">Phone</Label>
              <Input id="member-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="07XX XXX XXX" {...register("phone")} aria-invalid={!!errors.phone} />
              {errors.phone ? <p className="text-xs text-destructive">{errors.phone.message}</p> : null}
            </div>

            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <div className="flex flex-col gap-1.5">
                  <Label>Role</Label>
                  <Select value={field.value} onValueChange={(v) => v && field.onChange(v)}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue placeholder="Choose a role" />
                    </SelectTrigger>
                    <SelectContent>
                      {defaultInstitutionRoles().map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {institutionRoleLabel(type, r.id)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            />

            {scope === "own_branch" ? (
              <Controller
                control={control}
                name="branchId"
                render={({ field }) => (
                  <div className="flex flex-col gap-1.5">
                    <Label>Branch</Label>
                    <Select value={field.value} onValueChange={(v) => v && field.onChange(v)}>
                      <SelectTrigger className="h-10 w-full">
                        <SelectValue placeholder="Choose a branch" />
                      </SelectTrigger>
                      <SelectContent>
                        {branches.map((b) => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              />
            ) : null}

            {showApprovalLimit ? (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="member-limit">Approval limit (RWF)</Label>
                <Input
                  id="member-limit"
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 2000000"
                  {...register("approvalLimitRwf", { valueAsNumber: true })}
                />
                <p className="text-xs text-muted-foreground">
                  Applications above this amount need an admin to decide instead.
                </p>
              </div>
            ) : null}
          </form>
        )}

        <SheetFooter>
          {inviteLink ? (
            <SheetClose render={<Button />}>Done</SheetClose>
          ) : (
            <>
              <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
                Send invite
              </Button>
              <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
