"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { IconShieldCheck } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { institutionKindConfig } from "@/features/institution/config"
import { getConsentTerms } from "@/lib/data/consent-terms"
import type { ConsentScope } from "@/types/consent-analytics"
import type { InstitutionKind } from "@/types/registration"

const SCOPE_OPTIONS: { value: ConsentScope; label: string }[] = [
  { value: "transaction_history", label: "Transaction history" },
  { value: "savings_balance", label: "Savings balance" },
  { value: "loan_history", label: "Loan history" },
  { value: "credit_score", label: "Credit score access" },
  { value: "identity_verification", label: "Identity verification" },
]

export function ConsentRequestSheet({
  open,
  onOpenChange,
  type,
  institutionId,
  institutionName,
  names,
  onSent,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: InstitutionKind
  institutionId: string
  institutionName: string
  /** The person/people this request goes to. */
  names: string[]
  onSent?: () => void
}) {
  const [isSending, setIsSending] = useState(false)
  const [scopes, setScopes] = useState<ConsentScope[]>([])
  const [durationMonths, setDurationMonths] = useState(12)
  const people = institutionKindConfig[type].people.toLowerCase()

  useEffect(() => {
    if (!open) return
    const terms = getConsentTerms(institutionId)
    setScopes(terms.scopes)
    setDurationMonths(terms.durationMonths)
  }, [open, institutionId])

  function toggleScope(scope: ConsentScope) {
    setScopes((prev) => (prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]))
  }

  function handleSend() {
    setIsSending(true)
    setTimeout(() => {
      setIsSending(false)
      onOpenChange(false)
      toast.success(
        names.length === 1
          ? `Consent request sent to ${names[0]}`
          : `Consent request sent to ${names.length} ${people}`
      )
      onSent?.()
    }, 400)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Request consent</SheetTitle>
          <SheetDescription>
            {institutionName} is asking {names.length === 1 ? names[0] : `${names.length} ${people}`} for
            permission to use their data for scoring.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-4 px-4">
          {names.length > 1 ? (
            <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto rounded-lg border border-border p-2 text-sm text-foreground">
              {names.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          ) : null}

          <div className="flex flex-col gap-2">
            <Label>What you&apos;re asking for</Label>
            {SCOPE_OPTIONS.map((option) => (
              <label key={option.value} className="flex items-center gap-2.5 text-sm text-foreground">
                <Checkbox
                  checked={scopes.includes(option.value)}
                  onCheckedChange={() => toggleScope(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="consent-sheet-duration">How long this consent lasts</Label>
            <Select value={String(durationMonths)} onValueChange={(v) => v && setDurationMonths(Number(v))}>
              <SelectTrigger id="consent-sheet-duration" className="!h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6">6 months</SelectItem>
                <SelectItem value="12">1 year</SelectItem>
                <SelectItem value="24">2 years</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">
            <IconShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              They&apos;ll get an SMS asking to accept or decline. Nothing is scored until they say yes — Menya
              never shares their data without it.
            </p>
          </div>
        </div>

        <SheetFooter>
          <Button className="h-11 w-full" disabled={isSending || scopes.length === 0} onClick={handleSend}>
            {isSending ? "Sending…" : "Send request"}
          </Button>
          <SheetClose render={<Button variant="outline" className="h-11 w-full" />}>Cancel</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
