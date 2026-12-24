"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  IconCalendarEvent,
  IconClipboardList,
  IconFileDescription,
  IconInbox,
  IconMapPin,
  IconPhoneCall,
  IconShieldExclamation,
} from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { EmptyState } from "@/components/shared/empty-state"
import { SlaTimer } from "@/components/shared/sla-timer"
import { Button } from "@/components/ui/button"
import { getCustomers, getApplications } from "@/lib/data/institution-customers"
import { getFollowUps, getOfficerPerformance } from "@/lib/data/officer-performance"
import { useAuth } from "@/lib/auth/use-auth"
import type { Customer, LoanApplication } from "@/types/customer"
import type { FollowUp, FollowUpType } from "@/types/officer"
import type { InstitutionKind } from "@/types/registration"

const followUpIcon: Record<FollowUpType, typeof IconPhoneCall> = {
  visit: IconMapPin,
  call: IconPhoneCall,
  document: IconFileDescription,
}

type Task = {
  id: string
  icon: typeof IconClipboardList
  title: string
  customerName: string
  maskedId: string
  slaHours: number
  actionLabel: string
  actionHref: string
}

function greeting(now: Date) {
  const hour = now.getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

function seedFor(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return hash
}

function isConsentExpiringSoon(customer: Customer) {
  if (customer.consentStatus !== "active" || !customer.consentExpiresAt) return false
  const expiry = new Date(customer.consentExpiresAt).getTime()
  if (Number.isNaN(expiry)) return false
  return expiry <= Date.now() + 30 * 24 * 60 * 60 * 1000
}

export function OfficerDashboard({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const [customers, setCustomers] = useState<Customer[] | null>(null)
  const [applications, setApplications] = useState<LoanApplication[] | null>(null)

  useEffect(() => {
    if (!user?.institutionId) return
    setCustomers(getCustomers(user.institutionId, type))
    setApplications(getApplications(user.institutionId, type))
  }, [user?.institutionId, type])

  const myCustomers = useMemo(
    () => (customers ?? []).filter((c) => c.officerName === user?.name),
    [customers, user?.name]
  )
  const myApplications = useMemo(
    () => (applications ?? []).filter((a) => a.officerName === user?.name),
    [applications, user?.name]
  )

  const tasks: Task[] = useMemo(() => {
    const reviewTasks: Task[] = myApplications
      .filter((a) => a.status === "submitted" || a.status === "in_review")
      .map((a) => {
        const seed = seedFor(a.id)
        return {
          id: `app-${a.id}`,
          icon: IconClipboardList,
          title: `Review ${a.productName.toLowerCase()} request`,
          customerName: a.customerName,
          maskedId: a.customerMaskedId,
          slaHours: 12 + (seed % 7) * 12,
          actionLabel: "Open file",
          actionHref: `/${type}/applications/${a.id}`,
        }
      })

    const consentTasks: Task[] = myCustomers
      .filter(isConsentExpiringSoon)
      .map((c) => {
        const seed = seedFor(c.id)
        return {
          id: `consent-${c.id}`,
          icon: IconShieldExclamation,
          title: "Consent expiring soon",
          customerName: c.name,
          maskedId: c.maskedId,
          slaHours: 48 + (seed % 5) * 12,
          actionLabel: "View profile",
          actionHref: `/${type}/customers/${c.id}`,
        }
      })

    return [...reviewTasks, ...consentTasks].sort((a, b) => a.slaHours - b.slaHours)
  }, [myApplications, myCustomers, type])

  const followUps: FollowUp[] = useMemo(
    () => getFollowUps(user?.name ?? "", myCustomers, new Date()),
    [user?.name, myCustomers]
  )

  const performance = useMemo(
    () => getOfficerPerformance(user?.name ?? "", myApplications),
    [user?.name, myApplications]
  )

  const assignedOpen = myApplications.filter((a) => a.status === "submitted" || a.status === "in_review").length

  if (!user || customers === null || applications === null) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`${greeting(new Date())}, ${user.name.split(" ")[0]}`}
        subtitle={tasks.length ? `${tasks.length} file${tasks.length === 1 ? "" : "s"} need you today` : "You're all caught up today"}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Assigned applications" value={assignedOpen.toLocaleString()} />
        <StatCard label="Decided this week" value={performance.decidedThisWeek.toLocaleString()} />
        <StatCard label="Average decision time" value={`${performance.avgDecisionDays}d`} />
        <StatCard label="My approval rate" value={`${performance.approvalRatePct}%`} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4 xl:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-foreground">My work queue</h2>
          {tasks.length === 0 ? (
            <EmptyState icon={IconInbox} title="Nothing waiting on you" description="New tasks will show up here as they come in." />
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {tasks.map((task) => (
                <li key={task.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <task.icon className="size-4" />
                    </span>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium text-foreground">{task.title}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {task.customerName} · {task.maskedId}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <SlaTimer hours={task.slaHours} />
                    <Button variant="outline" size="sm" render={<Link href={task.actionHref} />} nativeButton={false}>
                      {task.actionLabel}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
          <h2 className="text-sm font-semibold text-foreground">My performance</h2>
          <p className="text-xs text-muted-foreground">
            Followed Menya&apos;s recommendation on {performance.followedMenyaPct}% of decisions this period.
          </p>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Overrode Menya</span>
            <span className="font-mono tabular-nums text-foreground">{performance.overriddenCount} times</span>
          </div>
          {performance.overriddenCount > 0 ? (
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Most common reason</span>
              <ul className="flex flex-col gap-1">
                {performance.topOverrideReasons.map((reason) => (
                  <li key={reason} className="text-xs text-foreground">
                    · {reason}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="mt-auto flex items-center justify-between border-t border-border pt-3 text-xs">
            <span className="text-muted-foreground">Approval limit</span>
            <span className="font-mono tabular-nums text-foreground">
              {performance.approvalLimitRwf.toLocaleString()} RWF
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <IconCalendarEvent className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">Follow-ups — next 7 days</h2>
        </div>
        {followUps.length === 0 ? (
          <EmptyState icon={IconCalendarEvent} title="No follow-ups scheduled" description="Set a follow-up from any customer's profile." />
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {followUps.map((item) => {
              const Icon = followUpIcon[item.type]
              return (
                <Link
                  key={item.id}
                  href={`/${type}/customers/${item.customerId}`}
                  className="flex w-56 shrink-0 flex-col gap-2 rounded-lg border border-border p-3 hover:bg-muted/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted-foreground">{item.dueDate}</span>
                    <Icon className="size-4 text-muted-foreground" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{item.customerName}</span>
                  <span className="text-xs text-muted-foreground">{item.reason}</span>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
