"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { IconCheck, IconX } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import type { InstitutionKind } from "@/types/registration"

type ChecklistItem = {
  id: string
  label: string
  href: `/${InstitutionKind}/${string}`
}

function items(type: InstitutionKind): ChecklistItem[] {
  return [
    { id: "team", label: "Invite your loan officers", href: `/${type}/team` },
    { id: "products", label: "Add your loan products", href: `/${type}/products` },
    { id: "uploads", label: "Upload your first data", href: `/${type}/uploads` },
    { id: "consent", label: "Send your first consent requests", href: `/${type}/consent` },
  ]
}

export function GetStartedChecklist({ type, institutionId }: { type: InstitutionKind; institutionId: string }) {
  const storageKey = `menya_getting_started_${institutionId}`
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey)
      const saved = raw ? (JSON.parse(raw) as { checked: Record<string, boolean>; dismissed: boolean }) : null
      setChecked(saved?.checked ?? {})
      setDismissed(saved?.dismissed ?? false)
    } catch {
      setDismissed(false)
    }
  }, [storageKey])

  function persist(next: { checked: Record<string, boolean>; dismissed: boolean }) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // ignore storage errors — nothing to persist to
    }
  }

  function toggle(id: string) {
    const next = { ...checked, [id]: !checked[id] }
    setChecked(next)
    persist({ checked: next, dismissed })
  }

  function dismiss() {
    setDismissed(true)
    persist({ checked, dismissed: true })
  }

  if (dismissed) return null

  const list = items(type)
  const doneCount = list.filter((item) => checked[item.id]).length

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-semibold text-foreground">Get started on Menya</h2>
          <p className="text-xs text-muted-foreground">
            {doneCount} of {list.length} done
          </p>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Dismiss" onClick={dismiss}>
          <IconX className="size-4" />
        </Button>
      </div>

      <ul className="flex flex-col gap-1.5">
        {list.map((item) => (
          <li key={item.id} className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-pressed={!!checked[item.id]}
              aria-label={checked[item.id] ? `Mark "${item.label}" as not done` : `Mark "${item.label}" as done`}
              className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                checked[item.id]
                  ? "border-success bg-success text-success-foreground"
                  : "border-border text-transparent"
              }`}
            >
              <IconCheck className="size-3" />
            </button>
            <Link
              href={item.href}
              className={`text-sm hover:underline ${
                checked[item.id] ? "text-muted-foreground line-through" : "text-foreground"
              }`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
