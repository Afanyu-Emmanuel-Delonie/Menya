import type { InstitutionRole } from "@/lib/auth/mock-users"

export type InstitutionPermission = "products" | "team"

const institutionPermissions: Record<InstitutionRole, InstitutionPermission[]> = {
  admin: ["products", "team"],
  loan_officer: [],
}

export function can(role: InstitutionRole, permission: InstitutionPermission): boolean {
  return institutionPermissions[role].includes(permission)
}
