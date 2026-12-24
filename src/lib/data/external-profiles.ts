import type { ExternalProfile } from "@/types/external-profile"

/**
 * Menya members who aren't customers of any particular bank or SACCO — they built their
 * credit profile through a savings group, MoMo activity or another institution, and share
 * this code with a new institution to be considered for a loan there.
 */
const EXTERNAL_PROFILES: ExternalProfile[] = [
  {
    code: "MNY-7F3K9Q",
    name: "Olivier Twahirwa",
    maskedId: "•••• 2051",
    district: "Musanze",
    occupation: "Potato trader",
    profileSource: "Savings group member",
    memberSince: "Feb 2024",
    inclusionScore: 74,
    riskLevel: "low",
    factors: [
      { factor: "Saves every week in a savings group", impact: 8, direction: "raises" },
      { factor: "12 months of consistent MoMo income", impact: 6, direction: "raises" },
      { factor: "No prior loan history to reference", impact: 3, direction: "lowers" },
    ],
  },
  {
    code: "MNY-2H8RX4",
    name: "Beatrice Nyirahabimana",
    maskedId: "•••• 4418",
    district: "Huye",
    occupation: "Tailor",
    profileSource: "Individual Menya member",
    memberSince: "Sep 2023",
    inclusionScore: 61,
    riskLevel: "medium",
    factors: [
      { factor: "Steady MoMo merchant payments", impact: 5, direction: "raises" },
      { factor: "Income varies by season", impact: 6, direction: "lowers" },
      { factor: "Repaid a past group loan on time", impact: 4, direction: "raises" },
    ],
  },
  {
    code: "MNY-9K2LM7",
    name: "Faustin Nsengimana",
    maskedId: "•••• 7739",
    district: "Rubavu",
    occupation: "Motorbike taxi driver",
    profileSource: "Inclusion partner referral",
    memberSince: "Jun 2024",
    inclusionScore: 48,
    riskLevel: "high",
    factors: [
      { factor: "Only 3 months of data available", impact: 7, direction: "lowers" },
      { factor: "Irregular large cash withdrawals", impact: 5, direction: "lowers" },
      { factor: "Active MoMo user, daily transactions", impact: 3, direction: "raises" },
    ],
  },
  {
    code: "MNY-5D4PY1",
    name: "Josiane Uwimana",
    maskedId: "•••• 3302",
    district: "Nyagatare",
    occupation: "Maize farmer",
    profileSource: "Savings group member",
    memberSince: "Jan 2023",
    inclusionScore: 82,
    riskLevel: "low",
    factors: [
      { factor: "Savings group contributions never missed", impact: 9, direction: "raises" },
      { factor: "Income peaks after harvest, stable overall", impact: 4, direction: "raises" },
      { factor: "No bank account history", impact: 2, direction: "lowers" },
    ],
  },
  {
    code: "MNY-3W6TZ8",
    name: "Gilbert Rugamba",
    maskedId: "•••• 9087",
    district: "Rusizi",
    occupation: "Shopkeeper",
    profileSource: "Individual Menya member",
    memberSince: "Nov 2024",
    inclusionScore: 55,
    riskLevel: "medium",
    factors: [
      { factor: "Business sales growing month on month", impact: 6, direction: "raises" },
      { factor: "Missed 2 savings group contributions", impact: 5, direction: "lowers" },
      { factor: "Recently opened MoMo merchant account", impact: 2, direction: "lowers" },
    ],
  },
]

function normalise(code: string) {
  return code.trim().toUpperCase()
}

export function getExternalProfileByCode(code: string): ExternalProfile | undefined {
  const target = normalise(code)
  return EXTERNAL_PROFILES.find((p) => p.code === target)
}
