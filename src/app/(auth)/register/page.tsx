"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { IconHeartHandshake, IconBuildingBank, IconLogin, IconUsers } from "@tabler/icons-react"
import { cn } from "cn"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const options = [
  {
    key: "bank",
    href: "/register/institution?kind=bank",
    icon: IconBuildingBank,
    label: "Bank",
    description: "A commercial bank regulated by the National Bank of Rwanda.",
  },
  {
    key: "sacco",
    href: "/register/institution?kind=sacco",
    icon: IconUsers,
    label: "SACCO",
    description: "A Savings and Credit Cooperative registered with RCA.",
  },
  {
    key: "group",
    href: "/register/group",
    icon: IconHeartHandshake,
    label: "Savings group",
    description: "Register a new informal savings group or VSLA.",
  },
  {
    key: "join",
    href: null,
    icon: IconLogin,
    label: "Join a savings group",
    description: "You have an invite code from your group leader.",
  },
] as const

type OptionKey = (typeof options)[number]["key"]

export default function RegisterPage() {
  const router = useRouter()
  const [selected, setSelected] = useState<OptionKey | null>(null)
  const [code, setCode] = useState("")

  function handleContinue() {
    if (selected === "join") {
      const trimmed = code.trim()
      if (trimmed) router.push(`/join/${trimmed}`)
      return
    }
    const option = options.find((o) => o.key === selected)
    if (option?.href) router.push(option.href)
  }

  const canContinue =
    selected !== null && (selected !== "join" || code.trim().length > 0)

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 py-12">
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="w-full max-w-sm">
          <Link href="/login" className="mb-8 flex items-center justify-center gap-2">
            <Image src="/logo/menya-mark-brand.svg" alt="" width={28} height={34} />
            <span className="font-heading text-xl font-semibold text-foreground">menya</span>
          </Link>

          <h1 className="font-heading text-center text-2xl font-semibold text-foreground">
            Create an account
          </h1>
          <p className="mt-1.5 text-center text-sm text-muted-foreground">
            Choose the type of account you want to register.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            {options.map(({ key, icon: Icon, label, description }) => {
              const isSelected = selected === key
              return (
                <div key={key} className="flex flex-col gap-0">
                  <button
                    type="button"
                    onClick={() => setSelected(key)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex items-start gap-4 rounded-xl border p-4 text-left transition-colors w-full",
                      isSelected
                        ? "border-primary bg-accent/40 ring-1 ring-primary"
                        : "border-border hover:bg-muted/50",
                      isSelected && key === "join" ? "rounded-b-none border-b-0" : ""
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-foreground">{label}</span>
                      <span className="text-xs text-muted-foreground">{description}</span>
                    </span>
                  </button>

                  {isSelected && key === "join" ? (
                    <div className="flex flex-col gap-1.5 rounded-b-xl border border-t-0 border-primary bg-accent/40 px-4 pb-4 ring-1 ring-primary ring-t-0">
                      <Label htmlFor="invite-code" className="text-xs text-muted-foreground">
                        Invite code
                      </Label>
                      <Input
                        id="invite-code"
                        placeholder="e.g. TWI-2024"
                        className="h-10 font-mono"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        autoFocus
                      />
                    </div>
                  ) : null}
                </div>
              )
            })}

            <Button
              className="mt-2 h-11 w-full"
              disabled={!canContinue}
              onClick={handleContinue}
            >
              Continue
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
