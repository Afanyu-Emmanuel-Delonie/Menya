"use client"

import type { ReactNode } from "react"
import { IconSearch } from "@tabler/icons-react"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { Input } from "@/components/ui/input"
import { NavUser, type AppUser } from "@/components/layout/nav-user"
import { NotificationsDropdown } from "@/components/shared/notifications-dropdown"

export function SiteHeader({
  user,
  notificationsHref = "/admin/notifications",
  settingsHref = "/admin/settings",
  showTeamLink = false,
  onSignOut,
  branchSwitcher,
}: {
  user: AppUser
  notificationsHref?: string
  settingsHref?: string
  showTeamLink?: boolean
  onSignOut?: () => void
  branchSwitcher?: ReactNode
}) {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-6">
      <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground" />

      <div className="relative max-w-xs flex-1">
        <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search…"
          className="h-10 rounded-full border-border bg-muted pl-9 text-sm shadow-none focus-visible:bg-background"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {branchSwitcher}
        <NotificationsDropdown viewAllHref={notificationsHref} />
        <NavUser user={user} settingsHref={settingsHref} showTeamLink={showTeamLink} onSignOut={onSignOut} />
      </div>
    </header>
  )
}
