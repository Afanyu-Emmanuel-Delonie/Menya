"use client"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SiteHeader } from "@/components/layout/site-header"
import { inclusionNavGroups } from "@/features/inclusion/inclusion-nav"
import { InclusionProvider } from "@/features/inclusion/inclusion-context"
import { PartnerOrgSwitcher } from "@/features/inclusion/partner-org-switcher"
import { roleLabel } from "@/lib/auth/mock-users"
import { PortalGuard } from "@/lib/auth/portal-guard"
import { useAuth } from "@/lib/auth/use-auth"

function InclusionChrome({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { user, signOut } = useAuth()
  if (!user) return null

  const appUser = {
    name: user.name,
    email: user.email ?? "",
    role: roleLabel(user.role),
    initials: user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase(),
  }

  function handleSignOut() {
    signOut()
    router.push("/login")
  }

  return (
    <SidebarProvider>
      <AppSidebar
        navGroups={inclusionNavGroups("/inclusion", "partner")}
        subtitle="Inclusion Partner"
        user={appUser}
        homeUrl="/inclusion/overview"
        onSignOut={handleSignOut}
      />
      <SidebarInset>
        <SiteHeader
          user={appUser}
          settingsHref="/inclusion/overview"
          notificationsHref="/inclusion/overview"
          onSignOut={handleSignOut}
          branchSwitcher={<PartnerOrgSwitcher />}
        />
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="flex min-w-0 flex-col gap-6 p-4 pb-10 md:p-6 md:pb-12">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function InclusionLayout({ children }: { children: ReactNode }) {
  return (
    <PortalGuard accountType="inclusion">
      <InclusionProvider mode="partner">
        <InclusionChrome>{children}</InclusionChrome>
      </InclusionProvider>
    </PortalGuard>
  )
}
