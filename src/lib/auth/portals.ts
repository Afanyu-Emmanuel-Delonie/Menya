import type { AccountType } from "@/lib/auth/mock-users"

export const PORTAL_HOME: Record<AccountType, string> = {
  super_admin: "/admin/dashboard",
  bank: "/bank/dashboard",
  sacco: "/sacco/dashboard",
  inclusion: "/inclusion/dashboard",
  group: "/group/dashboard",
  member: "/member/dashboard",
}

export const PORTAL_PATH_PREFIX: Record<AccountType, string> = {
  super_admin: "/admin",
  bank: "/bank",
  sacco: "/sacco",
  inclusion: "/inclusion",
  group: "/group",
  member: "/member",
}

export function getPortalHome(accountType: AccountType): string {
  return PORTAL_HOME[accountType]
}
