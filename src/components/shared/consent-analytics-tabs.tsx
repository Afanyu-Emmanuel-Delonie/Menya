"use client"

import type { ReactNode } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const validTabs = ["overview", "records", "compliance", "withdrawals"] as const
type TabValue = (typeof validTabs)[number]

export function ConsentAnalyticsTabs({
  overview,
  records,
  compliance,
  withdrawals,
}: Record<TabValue, ReactNode>) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab")
  const activeTab: TabValue = (validTabs as readonly string[]).includes(tabParam ?? "")
    ? (tabParam as TabValue)
    : "overview"

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", value)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <Tabs value={activeTab} onValueChange={handleChange}>
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="records">Consent records</TabsTrigger>
        <TabsTrigger value="compliance">Compliance</TabsTrigger>
        <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="pt-4">
        {overview}
      </TabsContent>
      <TabsContent value="records" className="pt-4">
        {records}
      </TabsContent>
      <TabsContent value="compliance" className="pt-4">
        {compliance}
      </TabsContent>
      <TabsContent value="withdrawals" className="pt-4">
        {withdrawals}
      </TabsContent>
    </Tabs>
  )
}
