export type StaffRole = "super_admin" | "admin" | "analyst" | "support"
export type StaffStatus = "active" | "invited" | "suspended"

export type StaffMember = {
  id: string
  name: string
  email: string
  role: StaffRole
  status: StaffStatus
  initials: string
  joinedAt: string
  lastActive: string
}

export type NewStaffInput = {
  name: string
  email: string
  role: Exclude<StaffRole, "super_admin">
}

export const platformSections = [
  "dashboard",
  "models",
  "institutions",
  "data_apis",
  "alerts_incidents",
  "consent_analytics",
  "audit_logs",
  "settings",
] as const

export type PlatformSection = (typeof platformSections)[number]

export type AccessLevel = "none" | "view" | "edit"

export type RolePermissions = Record<Exclude<StaffRole, "super_admin">, Record<PlatformSection, AccessLevel>>
