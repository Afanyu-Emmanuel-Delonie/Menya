"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getConsentTerms, setConsentTerms, type ConsentTerms } from "@/lib/data/consent-terms"
import type { ConsentScope } from "@/types/consent-analytics"

const SCOPE_OPTIONS: { value: ConsentScope; label: string }[] = [
  { value: "transaction_history", label: "Transaction history" },
  { value: "savings_balance", label: "Savings balance" },
  { value: "loan_history", label: "Loan history" },
  { value: "credit_score", label: "Credit score access" },
  { value: "identity_verification", label: "Identity verification" },
]

export function ConsentTermsDialog({
  open,
  onOpenChange,
  institutionId,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  institutionId: string
  onSaved?: (terms: ConsentTerms) => void
}) {
  const [scopes, setScopes] = useState<ConsentScope[]>([])
  const [durationMonths, setDurationMonths] = useState(12)

  useEffect(() => {
    if (!open) return
    const current = getConsentTerms(institutionId)
    setScopes(current.scopes)
    setDurationMonths(current.durationMonths)
  }, [open, institutionId])

  function toggleScope(scope: ConsentScope) {
    setScopes((prev) => (prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]))
  }

  function handleSave() {
    const terms: ConsentTerms = { scopes, durationMonths }
    setConsentTerms(institutionId, terms)
    onSaved?.(terms)
    onOpenChange(false)
    toast.success("Consent terms updated")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Consent terms</DialogTitle>
          <DialogDescription>
            What you ask customers to share, and for how long, by default. You can still change this for a
            single request.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 px-1">
          <div className="flex flex-col gap-2">
            <Label>Data to ask for</Label>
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
            <Label htmlFor="consent-duration">How long consent lasts</Label>
            <Select
              value={String(durationMonths)}
              onValueChange={(v) => v && setDurationMonths(Number(v))}
            >
              <SelectTrigger id="consent-duration" className="!h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6">6 months</SelectItem>
                <SelectItem value="12">1 year</SelectItem>
                <SelectItem value="24">2 years</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button disabled={scopes.length === 0} onClick={handleSave}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
