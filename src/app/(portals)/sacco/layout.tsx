"use client"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SiteHeader } from "@/components/layout/site-header"
import { BranchSwitcher } from "@/components/shared/branch-switcher"
import { institutionFooterNav, institutionNav, institutionRoleLabel } from "@/components/layout/nav-config"
import { InclusionProvider } from "@/features/inclusion/inclusion-context"
import { InternalTeamChip } from "@/features/inclusion/internal-team-chip"
import { getInstitutionNavCounts } from "@/lib/data/institution-nav-counts"
import { branchScopeFor } from "@/lib/roles"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import { PortalGuard } from "@/lib/auth/portal-guard"
import { useAuth } from "@/lib/auth/use-auth"

function SaccoChrome({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { user, signOut } = useAuth()

  if (!user) return null

  const role = user.role as InstitutionRole
  const appUser = {
    name: user.name,
    email: user.email ?? "",
    role: institutionRoleLabel("sacco", role),
    initials: user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase(),
  }

  function handleSignOut() {
    signOut()
    router.push("/login")
  }

  const isInclusionOfficer = role === "inclusion_officer"

  return (
    <SidebarProvider>
      <AppSidebar
        navGroups={institutionNav("sacco", role, getInstitutionNavCounts(user.institutionId))}
        footerNavItems={institutionFooterNav("sacco")}
        subtitle={user.institutionName}
        user={appUser}
        homeUrl={isInclusionOfficer ? "/sacco/inclusion/overview" : "/sacco/dashboard"}
        onSignOut={handleSignOut}
      />
      <SidebarInset>
        <SiteHeader
          user={appUser}
          settingsHref="/sacco/settings"
          notificationsHref="/sacco/notifications"
          showTeamLink={role === "admin"}
          onSignOut={handleSignOut}
          branchSwitcher={
            isInclusionOfficer ? (
              <InternalTeamChip institutionName={user.institutionName ?? "Your institution"} />
            ) : user.institutionId ? (
              <BranchSwitcher
                type="sacco"
                institutionId={user.institutionId}
                scope={branchScopeFor(role)}
                lockedBranchId={user.branchId ?? null}
              />
            ) : undefined
          }
        />
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <div className="flex min-w-0 flex-col gap-6 p-4 pb-10 md:p-6 md:pb-12">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function SaccoLayout({ children }: { children: ReactNode }) {
  return (
    <PortalGuard accountType="sacco">
      <InclusionProviderForRole>{children}</InclusionProviderForRole>
    </PortalGuard>
  )
}

function InclusionProviderForRole({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  if (user?.role === "inclusion_officer") {
    return (
      <InclusionProvider mode="internal" type="sacco">
        <SaccoChrome>{children}</SaccoChrome>
      </InclusionProvider>
    )
  }
  return <SaccoChrome>{children}</SaccoChrome>
}
