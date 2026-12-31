import type { DataScopeArea } from "@/types/data-sharing"

export const SCOPE_AREA_OPTIONS: { id: DataScopeArea; label: string; description: string }[] = [
  { id: "segments", label: "Segments", description: "Which inclusion segments members fall into, in aggregate." },
  { id: "savings_patterns", label: "Savings patterns", description: "Aggregate savings behaviour and balances over time." },
  { id: "credit_uptake", label: "Credit uptake", description: "Aggregate loan and credit-product uptake." },
  { id: "programme_reach", label: "Programme reach", description: "How many members a programme reached and completed." },
]

const SCOPE_AREA_LABELS: Record<DataScopeArea, string> = {
  segments: "Segments",
  savings_patterns: "Savings patterns",
  credit_uptake: "Credit uptake",
  programme_reach: "Programme reach",
}

export function scopeAreaLabel(area: DataScopeArea): string {
  return SCOPE_AREA_LABELS[area]
}
