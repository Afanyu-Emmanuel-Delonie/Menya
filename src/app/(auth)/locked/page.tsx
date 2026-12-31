import Link from "next/link"
import { IconShieldExclamation } from "@tabler/icons-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"

export default function LockedPage() {
  return (
    <AuthShell title="Sign-in paused" subtitle="">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-warning/10 text-warning">
          <IconShieldExclamation className="size-7" />
        </span>
        <p className="text-sm text-muted-foreground">
          For your safety, we&apos;ve paused sign-in for 15 minutes after several attempts that didn&apos;t
          match. Please wait, then try again.
        </p>
        <Button render={<Link href="/login" />} nativeButton={false} variant="outline" className="h-11 w-full">
          Back to sign in
        </Button>
      </div>
    </AuthShell>
  )
}
