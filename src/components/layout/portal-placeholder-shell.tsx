"use client"

import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

import { NavUser, type AppUser } from "@/components/layout/nav-user"

export function PortalPlaceholderShell({
  user,
  portalLabel,
  homeHref,
  onSignOut,
  children,
}: {
  user: AppUser
  portalLabel: string
  homeHref: string
  onSignOut: () => void
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3 sm:px-6">
        <Link href={homeHref} className="flex items-center gap-2">
          <Image src="/logo/menya-mark-brand.svg" alt="" width={24} height={30} />
          <span className="font-heading text-lg font-semibold text-foreground">menya</span>
          <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
            {portalLabel}
          </span>
        </Link>
        <NavUser user={user} onSignOut={onSignOut} />
      </header>
      <main className="mx-auto max-w-3xl p-4 sm:p-6">{children}</main>
    </div>
  )
}
