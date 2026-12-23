"use client"

import { useAuth } from "@/lib/auth/use-auth"

export default function MemberDashboardPage() {
  const { user } = useAuth()

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5">
      <h1 className="font-heading text-lg font-semibold text-foreground">
        Muraho, {user?.name.split(" ")[0]}
      </h1>
      <p className="text-sm text-muted-foreground">
        The rest of your Menya app is still being built in this prototype — sign-in, sign-out and access
        control already work.
      </p>
    </div>
  )
}
