"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { IconLogout } from "@tabler/icons-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { AppUser } from "@/components/layout/nav-user"
import type { NavGroup, NavItem } from "@/components/layout/nav-items"

export function AppSidebar({
  navGroups,
  footerNavItems,
  subtitle,
  user,
  homeUrl = "/",
  onSignOut,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  navGroups: NavGroup[]
  footerNavItems?: NavItem[]
  /** Shown under the wordmark, e.g. the signed-in user's institution name. */
  subtitle?: string
  user: AppUser
  homeUrl?: string
  onSignOut?: () => void
}) {
  const pathname = usePathname()

  function isItemActive(item: NavItem) {
    return pathname === item.url || pathname?.startsWith(`${item.url}/`)
  }

  return (
    <Sidebar collapsible="icon" style={{ "--sidebar": "#042726", "--sidebar-foreground": "#ffffff", "--sidebar-accent": "#0b4241", "--sidebar-accent-foreground": "#ffffff", "--sidebar-border": "#0b4241" } as React.CSSProperties} {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href={homeUrl} />} className="hover:bg-transparent active:bg-transparent">
              <div className="flex size-7 items-end justify-baseline">
                <Image src="/logo/logo-mark.svg" alt="Menya" width={28} height={30} />
              </div>
              <span className="font-heading text-2xl font-semibold text-white self-end">
                menya
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {subtitle ? (
            <SidebarMenuItem>
              <span className="block truncate px-3 text-xs font-medium text-white/50 group-data-[collapsible=icon]:hidden">
                {subtitle}
              </span>
            </SidebarMenuItem>
          ) : null}
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navGroups.flatMap((group) => group.items).map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={isItemActive(item)}
                    render={<Link href={item.url} />}
                    className="text-white/70 hover:text-white hover:bg-white/10 data-[active=true]:bg-white/15 data-[active=true]:text-white py-5 px-3"
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                  {item.badge ? (
                    <SidebarMenuBadge className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 font-mono text-[11px] leading-none font-semibold text-kivu-800 tabular-nums peer-hover/menu-button:text-kivu-800 peer-data-active/menu-button:text-kivu-800">
                      {item.badge}
                    </SidebarMenuBadge>
                  ) : null}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {footerNavItems?.length ? (
          <SidebarMenu>
            {footerNavItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  tooltip={item.title}
                  isActive={isItemActive(item)}
                  render={<Link href={item.url} />}
                  className="text-white/70 hover:text-white hover:bg-white/10 data-[active=true]:bg-white/15 data-[active=true]:text-white py-5 px-3"
                >
                  <item.icon />
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        ) : null}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Log out"
              onClick={onSignOut}
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10 py-5 px-3"
            >
              <IconLogout />
              <span>Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
