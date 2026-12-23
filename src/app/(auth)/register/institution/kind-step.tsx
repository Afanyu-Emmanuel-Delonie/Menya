"use client"

import { useState } from "react"
import { IconBuildingBank, IconUsers } from "@tabler/icons-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { institutionKindConfig } from "@/features/institution/config"
import type { InstitutionKind } from "@/types/registration"

const icons: Record<InstitutionKind, typeof IconBuildingBank> = {
  bank: IconBuildingBank,
  sacco: IconUsers,
}

export function KindStep({
  defaultValue,
  onNext,
}: {
  defaultValue?: InstitutionKind
  onNext: (kind: InstitutionKind) => void
}) {
  const [selected, setSelected] = useState<InstitutionKind | undefined>(defaultValue)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground">What are you registering?</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Choose the type of institution you represent.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {(Object.keys(institutionKindConfig) as InstitutionKind[]).map((kind) => {
          const config = institutionKindConfig[kind]
          const Icon = icons[kind]
          const isSelected = selected === kind
          return (
            <button
              key={kind}
              type="button"
              onClick={() => setSelected(kind)}
              aria-pressed={isSelected}
              className={cn(
                "flex flex-col items-start gap-3 rounded-xl border p-5 text-left transition-colors",
                isSelected ? "border-primary bg-accent/40 ring-1 ring-primary" : "border-border hover:bg-muted/50",
              )}
            >
              <span
                className={cn(
                  "flex size-10 items-center justify-center rounded-lg",
                  isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                <Icon className="size-5" />
              </span>
              <span className="font-heading text-base font-semibold text-foreground">{config.label}</span>
              <span className="text-sm text-muted-foreground">{config.description}</span>
            </button>
          )
        })}
      </div>

      <Button
        className="h-11 w-full sm:w-auto sm:self-end"
        disabled={!selected}
        onClick={() => selected && onNext(selected)}
      >
        Continue
      </Button>
    </div>
  )
}
