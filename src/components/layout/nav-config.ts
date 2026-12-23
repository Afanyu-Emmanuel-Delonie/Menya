import {
  LayoutGrid,
  Users,
  ShieldCheck,
  Upload,
  FileText,
  Package,
  UserCog,
  Settings,
  CircleHelp,
} from "lucide-react"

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
    { title: "Dashboard", url: `/${type}/dashboard`, icon: LayoutGrid },
    { title: people, url: `/${type}/customers`, icon: Users },
    {
      title: "Consent Requests",
      url: `/${type}/consent`,
      icon: ShieldCheck,
      badge: counts.consentPending,
    },
    { title: "Data Uploads", url: `/${type}/uploads`, icon: Upload },
    {
      title: "Loan Applications",
      url: `/${type}/applications`,
      icon: FileText,
      badge: counts.applicationsNew,
    },
  ]

  if (can(role, "products")) {
    items.push({ title: "Loan Products", url: `/${type}/products`, icon: Package })
  }
  if (can(role, "team")) {
    items.push({ title: "Team", url: `/${type}/team`, icon: UserCog })
  }

  return [{ items }]
}

export function institutionFooterNav(type: InstitutionKind): NavItem[] {
  return [
    { title: "Settings", url: `/${type}/settings`, icon: Settings },
    { title: "Help", url: `/${type}/help`, icon: CircleHelp },
  ]
}

export function institutionRoleLabel(type: InstitutionKind, role: InstitutionRole): string {
  if (role === "loan_officer") return "Loan Officer"
  return `${institutionKindConfig[type].label} Admin`
}
