"use client"

import type { ReactNode } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const validTabs = ["general", "team", "security"] as const
type TabValue = (typeof validTabs)[number]

export function SettingsTabs({
  general,
  team,
  security,
}: Record<TabValue, ReactNode>) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab")
  const activeTab: TabValue = (validTabs as readonly string[]).includes(tabParam ?? "")
    ? (tabParam as TabValue)
    : "general"

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", value)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <Tabs value={activeTab} onValueChange={handleChange}>
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="team">Team & access</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="pt-4">
        {general}
      </TabsContent>
      <TabsContent value="team" className="pt-4">
        {team}
      </TabsContent>
      <TabsContent value="security" className="pt-4">
        {security}
      </TabsContent>
    </Tabs>
  )
}
