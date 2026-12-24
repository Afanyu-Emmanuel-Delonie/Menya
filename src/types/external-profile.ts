import type { ExplainabilityFactor } from "@/types/models"
import type { RiskLevel } from "@/types/customer"

export type ExternalProfile = {
  code: string
  name: string
  maskedId: string
  district: string
  occupation: string
  profileSource: string
  memberSince: string
  inclusionScore: number
  riskLevel: RiskLevel
  factors: ExplainabilityFactor[]
}
