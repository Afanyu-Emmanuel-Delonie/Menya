"use client"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"

import { PortalPlaceholderShell } from "@/components/layout/portal-placeholder-shell"
import { PortalGuard } from "@/lib/auth/portal-guard"
import { useAuth } from "@/lib/auth/use-auth"

function MemberChrome({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { user, signOut } = useAuth()
  if (!user) return null

  return (
    <PortalPlaceholderShell
      portalLabel="Member"
      homeHref="/member/dashboard"
      user={{
        name: user.name,
        email: user.email ?? "",
        initials: user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase(),
      }}
      onSignOut={() => {
        signOut()
        router.push("/login")
      }}
    >
      {children}
    </PortalPlaceholderShell>
  )
}

export default function MemberLayout({ children }: { children: ReactNode }) {
  return (
    <PortalGuard accountType="member">
      <MemberChrome>{children}</MemberChrome>
    </PortalGuard>
  )
}
