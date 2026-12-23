import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

export function AuthShell({
  children,
  title,
  subtitle,
}: {
  children: ReactNode
  title: string
  subtitle?: string
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background px-6 py-12">
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="w-full max-w-sm">
          <Link href="/login" className="mb-8 flex items-center justify-center gap-2">
            <Image src="/logo/menya-mark-brand.svg" alt="" width={28} height={34} />
            <span className="font-heading text-xl font-semibold text-foreground">menya</span>
          </Link>

          <h1 className="font-heading text-center text-2xl font-semibold text-foreground">{title}</h1>
          {subtitle ? <p className="mt-1.5 text-center text-sm text-muted-foreground">{subtitle}</p> : null}
          <div className="mt-8">{children}</div>
        </div>
      </div>

    </div>
  )
}
