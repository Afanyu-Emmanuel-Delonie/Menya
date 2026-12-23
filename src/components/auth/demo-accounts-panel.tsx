"use client"

import { useState } from "react"
import { IconChevronDown } from "@tabler/icons-react"

import { cn } from "@/lib/utils"

export type DemoAccount = {
  label: string
  detail: string
  onSelect: () => void
}

export function DemoAccountsPanel({ accounts }: { accounts: DemoAccount[] }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-8 rounded-xl border border-border bg-muted/40">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-foreground"
        aria-expanded={open}
      >
        Demo accounts
        <IconChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="flex flex-col gap-1 border-t border-border px-2 pt-2 pb-2">
          <p className="px-2 pb-1 text-xs text-muted-foreground">
            Pick an account to fill in the fields — you still click through each step.
          </p>
          {accounts.map((account) => (
            <button
              key={account.label + account.detail}
              type="button"
              onClick={account.onSelect}
              className="flex items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-accent"
            >
              <span className="font-medium text-foreground">{account.label}</span>
              <span className="font-mono text-xs text-muted-foreground">{account.detail}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
