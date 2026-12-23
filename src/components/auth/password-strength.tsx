import { cn } from "@/lib/utils"

export function scorePassword(password: string): number {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return Math.min(score, 4)
}

const labels = ["Too short", "Weak", "Fair", "Good", "Strong"]
const colors = ["bg-destructive", "bg-destructive", "bg-warning", "bg-kivu-500", "bg-success"]

export function PasswordStrength({ password }: { password: string }) {
  const score = scorePassword(password)
  if (!password) return null

  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="flex flex-1 gap-1" role="img" aria-label={`Password strength: ${labels[score]}`}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn("h-1.5 flex-1 rounded-full bg-muted", i < score && colors[score])}
          />
        ))}
      </div>
      <span className="w-14 shrink-0 text-right text-xs text-muted-foreground">{labels[score]}</span>
    </div>
  )
}
