"use client"

import { useState } from "react"
import Link from "next/link"
import { IconChevronDown, IconLogout, IconSettings, IconUsers } from "@tabler/icons-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export type AppUser = {
  name: string
  email: string
  role?: string
  initials: string
}

export function NavUser({
  user,
  settingsHref,
  showTeamLink = true,
  onSignOut,
}: {
  user: AppUser
  settingsHref?: string
  showTeamLink?: boolean
  onSignOut?: () => void
}) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 outline-none hover:bg-muted transition-colors">
          <Avatar size="default">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">{user.initials}</AvatarFallback>
          </Avatar>
          <div className="hidden flex-col items-start leading-tight sm:flex">
            <span className="text-sm font-medium text-foreground">{user.name}</span>
            {user.role ? (
              <span className="text-xs text-muted-foreground">{user.role}</span>
            ) : null}
          </div>
          <IconChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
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
          {settingsHref ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="gap-3 py-2" render={<Link href={settingsHref} />}>
                <IconSettings className="size-5" />
                Settings
              </DropdownMenuItem>
              {showTeamLink ? (
                <DropdownMenuItem className="gap-3 py-2" render={<Link href={`${settingsHref}?tab=team`} />}>
                  <IconUsers className="size-5" />
                  Manage team
                </DropdownMenuItem>
              ) : null}
            </>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" className="gap-3 py-2" onClick={() => setConfirmOpen(true)}>
            <IconLogout className="size-5" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of Menya?</AlertDialogTitle>
            <AlertDialogDescription>You&apos;ll need to sign in again to get back in.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onSignOut}>
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
