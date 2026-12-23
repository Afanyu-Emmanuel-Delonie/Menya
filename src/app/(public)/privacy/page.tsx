import Image from "next/image"
import Link from "next/link"

export const metadata = { title: "Privacy Notice — Menya" }

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/login" className="flex items-center gap-2">
          <Image src="/logo/menya-mark-brand.svg" alt="" width={24} height={30} />
          <span className="font-heading text-lg font-semibold text-foreground">menya</span>
        </Link>

        <h1 className="font-heading mt-8 text-3xl font-semibold text-foreground">Privacy Notice</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated 23 Dec 2026 · This is a prototype built for an academic project on financial
          inclusion in Rwanda. It explains, in plain language, how the demo service is meant to handle your
          data.
        </p>

        <div className="mt-8 flex flex-col gap-8 text-sm leading-relaxed text-foreground">
          <section>
            <h2 className="font-heading text-lg font-semibold">Your data, your consent</h2>
            <p className="mt-2 text-muted-foreground">
              Menya never shows or scores your financial data without a clear Yes from you first. Every
              time an institution — a bank, a SACCO or an inclusion partner — wants to see your financial
              behaviour, you get a plain-language request: who&apos;s asking, what they want to see, and for
              how long. You can accept or decline, and you can withdraw consent at any time from your
              profile, with no effect on any loan or account you already have.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">What we collect</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>Your name, phone number or email, and district, so your account can exist.</li>
              <li>A PIN or password, used only to confirm it&apos;s really you signing in.</li>
              <li>
                Financial behaviour you or your savings group have shared through a consented institution —
                such as savings contributions, loan repayments, or group membership.
              </li>
              <li>Basic device and sign-in activity, so we can show you your active sessions and keep your account secure.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">Who can see what</h2>
            <p className="mt-2 text-muted-foreground">
              A loan officer only sees the consented data of customers at their own institution — never raw
              data from other institutions, and never more than the consent allows. Menya&apos;s own Super
              Admin team sees platform-wide patterns and model health, not any individual&apos;s raw
              financial data.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">How your score is explained</h2>
            <p className="mt-2 text-muted-foreground">
              If Menya produces a score about you, you and the requesting institution always see the top
              reasons behind it in plain words — never just a number with no explanation. Scores are checked
              for fairness across gender, region, and urban/rural differences before they&apos;re used.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">How long we keep it</h2>
            <p className="mt-2 text-muted-foreground">
              Consented data is kept for as long as the consent is active, plus a short period required for
              audit purposes, then removed. Withdrawing consent stops any new access immediately.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">Your rights</h2>
            <p className="mt-2 text-muted-foreground">
              You can see every consent you&apos;ve ever given, withdraw any of them, and ask what data
              Menya holds about you at any time from your profile. Because this is a prototype, some of
              these controls are simulated rather than fully built — but the design is meant to make all of
              this real once there&apos;s a backend behind it.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
