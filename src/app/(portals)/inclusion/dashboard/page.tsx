"use client"

import { useAuth } from "@/lib/auth/use-auth"

export default function InclusionDashboardPage() {
  const { user } = useAuth()

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-6">
      <h1 className="font-heading text-xl font-semibold text-foreground">
        Welcome, {user?.name.split(" ")[0]}
      </h1>
      <p className="text-sm text-muted-foreground">
        You&apos;re signed in as an Inclusion Partner. The rest of this portal is still being built in this
        prototype — sign-in, sign-out and access control already work.
      </p>
    </div>
  )
}
