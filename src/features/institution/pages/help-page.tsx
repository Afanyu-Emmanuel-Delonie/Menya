"use client"

import { useState } from "react"
import { toast } from "sonner"
import { IconMail, IconMessageCircle, IconPhone } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { institutionKindConfig } from "@/features/institution/config"
import type { InstitutionKind } from "@/types/registration"

function faqItems(people: string) {
  return [
    {
      question: "How does Menya score a credit score?",
      answer: `Menya looks at consented ${people.toLowerCase()} data — savings, repayments and mobile money activity — and explains every score with the top reasons behind it, in plain language. It never shows a bare number.`,
    },
    {
      question: `Why can't I see a ${people.toLowerCase().slice(0, -1)}'s score?`,
      answer: `Consent comes first. If a score or risk level is hidden, that ${people.toLowerCase().slice(0, -1)} hasn't given (or has withdrawn) consent — you can send a new consent request from their profile.`,
    },
    {
      question: "What happens if a data upload has errors?",
      answer: "Rows with problems are skipped, not guessed at. Open the upload's report to see exactly which rows failed and why, fix the source file, and upload again.",
    },
    {
      question: "Who can approve or decline a loan application?",
      answer: "Loan Officers decide on applications. Admins can see every application and its score explanation, but decisions are made by whoever is assigned to that customer.",
    },
    {
      question: "How do I add a Loan Officer to my team?",
      answer: "Go to Team and invite them by name and email. They'll get a link to set their own password and sign in with a 2FA code.",
    },
  ]
}

export function HelpPage({ type }: { type: InstitutionKind }) {
  const [message, setMessage] = useState("")
  const people = institutionKindConfig[type].people

  function handleSend() {
    if (!message.trim()) return
    toast.success("Your message was sent. We'll reply by email.")
    setMessage("")
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Help" subtitle="Answers to common questions, and how to reach Menya support." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 lg:col-span-2">
          <h2 className="mb-1 text-sm font-semibold text-foreground">Frequently asked questions</h2>
          {faqItems(people).map((item) => (
            <details key={item.question} className="group rounded-lg border border-border px-3 py-2">
              <summary className="cursor-pointer list-none text-sm font-medium text-foreground marker:content-none">
                {item.question}
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-semibold text-foreground">Contact support</h2>
            <a href="mailto:support@menya.rw" className="flex items-center gap-2 text-sm text-foreground hover:underline">
              <IconMail className="size-4 text-muted-foreground" />
              support@menya.rw
            </a>
            <a href="tel:+250780000000" className="flex items-center gap-2 text-sm text-foreground hover:underline">
              <IconPhone className="size-4 text-muted-foreground" />
              +250 780 000 000
            </a>
            <p className="text-xs text-muted-foreground">Monday–Friday, 8am–5pm (Kigali time)</p>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <Label htmlFor="help-message" className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <IconMessageCircle className="size-4 text-muted-foreground" />
              Send us a message
            </Label>
            <textarea
              id="help-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what's going on…"
              className="w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <Button onClick={handleSend} disabled={!message.trim()}>
              Send message
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
