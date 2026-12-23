import { IconLayoutGrid, IconUsers, IconShieldCheck, IconUpload, IconFileText, IconPackage, IconUserCog, IconSettings, IconHelpCircle } from "@tabler/icons-react"

import { can } from "@/lib/roles"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import { institutionKindConfig } from "@/features/institution/config"
import type { InstitutionKind } from "@/types/registration"
import type { NavGroup, NavItem } from "@/components/layout/nav-items"

export type InstitutionNavCounts = {
  consentPending?: number
  applicationsNew?: number
}

export function institutionNav(
  type: InstitutionKind,
  role: InstitutionRole,
  counts: InstitutionNavCounts = {}
): NavGroup[] {
  const people = institutionKindConfig[type].people

  const items: NavItem[] = [
    { title: "Dashboard", url: `/${type}/dashboard`, icon: IconLayoutGrid },
    { title: people, url: `/${type}/customers`, icon: IconUsers },
    {
      title: "Consent Requests",
      url: `/${type}/consent`,
      icon: IconShieldCheck,
      badge: counts.consentPending,
    },
    { title: "Data Uploads", url: `/${type}/uploads`, icon: IconUpload },
    {
      title: "Loan Applications",
      url: `/${type}/applications`,
      icon: IconFileText,
      badge: counts.applicationsNew,
    },
  ]

  if (can(role, "products")) {
    items.push({ title: "Loan Products", url: `/${type}/products`, icon: IconPackage })
  }
  if (can(role, "team")) {
    items.push({ title: "Team", url: `/${type}/team`, icon: IconUserCog })
  }

  return [{ items }]
}

export function institutionFooterNav(type: InstitutionKind): NavItem[] {
  return [
    { title: "Settings", url: `/${type}/settings`, icon: IconSettings },
    { title: "Help", url: `/${type}/help`, icon: IconHelpCircle },
  ]
}

export function institutionRoleLabel(type: InstitutionKind, role: InstitutionRole): string {
  if (role === "loan_officer") return "Loan Officer"
  return `${institutionKindConfig[type].label} Admin`
}
