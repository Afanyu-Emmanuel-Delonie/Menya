"use client"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"

import { PortalPlaceholderShell } from "@/components/layout/portal-placeholder-shell"
import { roleLabel } from "@/lib/auth/mock-users"
import { PortalGuard } from "@/lib/auth/portal-guard"
import { useAuth } from "@/lib/auth/use-auth"

function InclusionChrome({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { user, signOut } = useAuth()
  if (!user) return null

  return (
    <PortalPlaceholderShell
      portalLabel="Inclusion Partner"
      homeHref="/inclusion/dashboard"
      user={{
        name: user.name,
        email: user.email ?? "",
        role: roleLabel(user.role),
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

export default function InclusionLayout({ children }: { children: ReactNode }) {
  return (
    <PortalGuard accountType="inclusion">
      <InclusionChrome>{children}</InclusionChrome>
    </PortalGuard>
  )
}
