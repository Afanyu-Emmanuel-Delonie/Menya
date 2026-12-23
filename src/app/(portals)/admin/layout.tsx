"use client"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SiteHeader } from "@/components/layout/site-header"
import { adminNavGroups } from "@/components/layout/nav-items"
import { roleLabel } from "@/lib/auth/mock-users"
import { PortalGuard } from "@/lib/auth/portal-guard"
import { useAuth } from "@/lib/auth/use-auth"

function AdminChrome({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { user, signOut } = useAuth()

  if (!user) return null

  const appUser = {
    name: user.name,
    email: user.email ?? "",
    role: roleLabel(user.role),
    initials: user.name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase(),
  }

  function handleSignOut() {
    signOut()
    router.push("/login")
  }

  return (
    <SidebarProvider>
      <AppSidebar
        navGroups={adminNavGroups}
        user={appUser}
        homeUrl="/admin/dashboard"
        onSignOut={handleSignOut}
      />
      <SidebarInset>
        <SiteHeader user={appUser} onSignOut={handleSignOut} />
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PortalGuard accountType="super_admin">
      <AdminChrome>{children}</AdminChrome>
    </PortalGuard>
  )
}
