import { IconLayoutGrid, IconUsers, IconShieldCheck, IconPlugConnected, IconFileText, IconPackage, IconBuildingBank, IconSettings, IconHelpCircle, IconUserSearch } from "@tabler/icons-react"

import { can, roleDefinitionFor } from "@/lib/roles"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import { institutionKindConfig } from "@/features/institution/config"
import { inclusionNavGroups } from "@/features/inclusion/inclusion-nav"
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
  if (role === "inclusion_officer") {
    return inclusionNavGroups(`/${type}/inclusion`, "internal")
  }

  const people = institutionKindConfig[type].people
  const items: NavItem[] = [{ title: "Dashboard", url: `/${type}/dashboard`, icon: IconLayoutGrid }]

  if (can(role, "customers")) {
    items.push({ title: people, url: `/${type}/customers`, icon: IconUsers })
  }
  if (can(role, "consent")) {
    items.push({
      title: "Consent Requests",
      url: `/${type}/consent`,
      icon: IconShieldCheck,
      badge: counts.consentPending,
    })
  }
  if (can(role, "data")) {
    items.push({ title: "Data Connections", url: `/${type}/uploads`, icon: IconPlugConnected })
  }
  if (can(role, "applications")) {
    items.push({
      title: "Loan Applications",
      url: `/${type}/applications`,
      icon: IconFileText,
      badge: counts.applicationsNew,
    })
  }

  if (role === "loan_officer") {
    items.push({ title: "Profile Lookup", url: `/${type}/lookup`, icon: IconUserSearch })
  }

  // "create" covers both Admin (full control, rank "approve") and Loan Officer (can only
  // propose a product, rank "create") — everyone else stays at "view" and doesn't see the link,
  // since the page has no read-only mode.
  if (can(role, "products", "create")) {
    items.push({ title: "Loan Products", url: `/${type}/products`, icon: IconPackage })
  }
  if (can(role, "organisation")) {
    items.push({ title: "Organisation", url: `/${type}/organisation`, icon: IconBuildingBank })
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
  if (role === "admin") return `${institutionKindConfig[type].label} Admin`
  return roleDefinitionFor(role).label
}
