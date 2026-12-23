"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { useAuth } from "@/lib/auth/use-auth"
import type { AccountType } from "@/lib/auth/mock-users"

function GuardSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex items-center gap-3 text-muted-foreground">
        <div className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        <span className="text-sm">Checking your session…</span>
      </div>
    </div>
  )
}

export function PortalGuard({
  accountType,
  children,
}: {
  accountType: AccountType
  children: React.ReactNode
}) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  const allowed = Boolean(user) && user!.accountType === accountType
  const pending = allowed && user!.accountType === "group" && user!.pendingApproval

  useEffect(() => {
    if (isLoading) return
    if (!user) {
      router.replace("/login")
      return
    }
    if (user.accountType !== accountType) {
      router.replace("/403")
      return
    }
    if (pending) router.replace("/pending")
  }, [isLoading, user, accountType, pending, router])

  if (isLoading || !allowed || pending) return <GuardSkeleton />

  return <>{children}</>
}
