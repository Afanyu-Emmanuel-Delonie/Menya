import type { InstitutionRole } from "@/lib/auth/mock-users"

export type TeamMemberStatus = "active" | "invited" | "deactivated"

export type TeamMember = {
  id: string
  name: string
  email: string
  phone?: string
  role: InstitutionRole
  branchId?: string
  approvalLimitRwf?: number
  status: TeamMemberStatus
  invitedAt?: string
  inviteToken?: string
}
