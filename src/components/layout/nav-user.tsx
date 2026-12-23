"use client"

import Link from "next/link"
import { LogOut, Settings, Users } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type AppUser = {
  name: string
  email: string
  role?: string
  initials: string
}

export function NavUser({
  user,
  settingsHref = "/admin/settings",
  logoutHref = "/",
}: {
  user: AppUser
  settingsHref?: string
  logoutHref?: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center outline-none">
        <Avatar size="default">
          <AvatarFallback className="bg-primary text-primary-foreground text-xs">{user.initials}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <div className="flex items-center gap-2 px-2 py-2">
          <Avatar size="sm">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">{user.initials}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
          </div>
          {user.role ? (
            <Badge variant="secondary" className="ml-auto shrink-0 text-[10px]">{user.role}</Badge>
          ) : null}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="gap-3 py-2" render={<Link href={settingsHref} />}>
          <Settings className="size-5" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-3 py-2" render={<Link href={`${settingsHref}?tab=team`} />}>
          <Users className="size-5" />
          Manage team
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" className="gap-3 py-2" render={<Link href={logoutHref} />}>
          <LogOut className="size-5" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
