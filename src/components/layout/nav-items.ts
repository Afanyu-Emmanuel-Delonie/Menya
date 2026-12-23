import { IconLayoutDashboard, IconBellRinging, IconCpu, IconBuildingCommunity, IconDatabase, IconShieldCheck, IconFileDescription, IconSettings, type TablerIcon } from "@tabler/icons-react"

export type NavItem = {
  title: string
  url: string
  icon: TablerIcon
  badge?: number
}

export type NavGroup = {
  label?: string
  items: NavItem[]
}

export const adminNavGroups: NavGroup[] = [
  {
    items: [
      { title: "Dashboard", url: "/admin/dashboard", icon: IconLayoutDashboard },
    ],
  },
  {
    label: "Platform",
    items: [
      { title: "Models", url: "/admin/models", icon: IconCpu },
      { title: "Institutions", url: "/admin/institutions", icon: IconBuildingCommunity },
      { title: "Data & APIs", url: "/admin/data-apis", icon: IconDatabase },
    ],
  },
  {
    label: "Oversight",
    items: [
      { title: "Alerts & Incidents", url: "/admin/alerts", icon: IconBellRinging },
      { title: "Consent Analytics", url: "/admin/consent-analytics", icon: IconShieldCheck },
      { title: "Audit Logs", url: "/admin/audit-logs", icon: IconFileDescription },
    ],
  },
  {
    label: "Admin",
    items: [
      { title: "Settings", url: "/admin/settings", icon: IconSettings },
    ],
  },
]

// legacy flat list kept for other portals
export type { NavGroup as NavItemGroup }
export const adminNavItems = adminNavGroups.flatMap((g) => g.items)
