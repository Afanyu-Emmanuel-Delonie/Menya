"use client"

import Link from "next/link"
import { IconLock } from "@tabler/icons-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth/use-auth"
import { getPortalHome } from "@/lib/auth/portals"

export default function ForbiddenPage() {
  const { user } = useAuth()
  const homeHref = user ? getPortalHome(user.accountType) : "/login"

  return (
    <AuthShell title="This page isn't part of your account" subtitle="">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <IconLock className="size-7" />
        </span>
        <p className="text-sm text-muted-foreground">
          {user
            ? `You're signed in as ${user.name}, so this part of Menya isn't available to you.`
            : "You need to sign in to see this page."}
        </p>
        <Button render={<Link href={homeHref} />} nativeButton={false} className="h-11 w-full">
          {user ? "Go to your dashboard" : "Sign in"}
        </Button>
      </div>
    </AuthShell>
  )
}
