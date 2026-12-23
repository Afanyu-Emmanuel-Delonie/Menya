import Image from "next/image"
import Link from "next/link"

export const metadata = { title: "Terms of Service — Menya" }

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/login" className="flex items-center gap-2">
          <Image src="/logo/menya-mark-brand.svg" alt="" width={24} height={30} />
          <span className="font-heading text-lg font-semibold text-foreground">menya</span>
        </Link>

        <h1 className="font-heading mt-8 text-3xl font-semibold text-foreground">Terms of Service</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated 23 Dec 2026 · This is a prototype built for an academic project on financial
          inclusion in Rwanda. These terms describe how the demo service is meant to work — they are not a
          binding legal agreement.
        </p>

        <div className="mt-8 flex flex-col gap-8 text-sm leading-relaxed text-foreground">
          <section>
            <h2 className="font-heading text-lg font-semibold">1. What Menya is</h2>
            <p className="mt-2 text-muted-foreground">
              Menya is a financial behaviour intelligence platform. It helps banks, SACCOs and inclusion
              partners understand a person&apos;s or savings group&apos;s financial behaviour — with their
              consent — so that people without a traditional credit history can still be considered fairly
              for loans and other financial products. Menya is not a bank or a lender. It does not hold your
              money and does not decide on its own whether you get a loan.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">2. Your account</h2>
            <p className="mt-2 text-muted-foreground">
              You&apos;re responsible for keeping your PIN or password private, and for anything that
              happens if you share it with someone else. If you think someone else knows your PIN or
              password, change it straight away from your account settings, or contact us so we can help.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">3. How your data is used</h2>
            <p className="mt-2 text-muted-foreground">
              Menya only looks at your financial behaviour — such as savings group contributions or loan
              repayment history — when you&apos;ve given consent to a specific institution for a specific
              purpose. You can see every active consent in your profile, and withdraw it at any time. See our{" "}
              <Link href="/privacy" className="font-medium text-primary hover:underline">
                Privacy Notice
              </Link>{" "}
              for the full detail.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">4. Scores and explanations</h2>
            <p className="mt-2 text-muted-foreground">
              Any score Menya produces comes with the top reasons behind it, in plain language. A score is
              one input among several that an institution may use — it is not an automatic approval or
              rejection, and it is checked for fairness across gender, region, and urban/rural differences.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">5. Fair use</h2>
            <p className="mt-2 text-muted-foreground">
              Don&apos;t use Menya to misrepresent your identity, a savings group you don&apos;t belong to,
              or financial activity that isn&apos;t yours. Institutions using Menya may only act on the data
              they have consent to see, and only for the purpose that consent was given for.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">6. Changes to these terms</h2>
            <p className="mt-2 text-muted-foreground">
              Because this is a prototype, these terms may change as the project develops. We&apos;d tell
              you about any change that affects how your data is used before it takes effect.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">7. Questions</h2>
            <p className="mt-2 text-muted-foreground">
              This is a student/academic project, not a live financial service. For questions about the
              prototype, reach out through the channel you were given this demo by.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
