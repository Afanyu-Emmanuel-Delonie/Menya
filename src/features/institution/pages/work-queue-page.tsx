"use client"

import Link from "next/link"
import { IconAlertTriangle, IconArrowLeft, IconCircleCheck } from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { SectionLabel, TaskRow } from "@/features/institution/task-row"
import { useOfficerTasks } from "@/features/institution/use-officer-tasks"
import type { InstitutionKind } from "@/types/registration"

export function WorkQueuePage({ type }: { type: InstitutionKind }) {
  const { loading, tasks } = useOfficerTasks(type)
  const urgentTasks = tasks.filter((t) => t.priority === "urgent")
  const normalTasks = tasks.filter((t) => t.priority === "normal")

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={`/${type}/dashboard`}
        className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <IconArrowLeft className="size-4" />
        Back to dashboard
      </Link>

      <PageHeader
        title="My work queue"
        subtitle={
          tasks.length
            ? `${tasks.length} task${tasks.length === 1 ? "" : "s"} need${tasks.length === 1 ? "s" : ""} you${
                urgentTasks.length ? ` · ${urgentTasks.length} urgent` : ""
              }`
            : "You're all caught up today"
        }
      />

      <div className="rounded-xl border border-border bg-card">
        {loading ? (
          <div className="flex flex-col gap-2 p-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={IconCircleCheck}
              title="Nothing waiting on you"
              description="New tasks will show up here as they come in."
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4 p-3">
            {urgentTasks.length > 0 ? (
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5 px-3 pb-1">
                  <IconAlertTriangle className="size-3 text-destructive" />
                  <SectionLabel>Urgent</SectionLabel>
                </div>
                <ul className="flex flex-col">
                  {urgentTasks.map((task) => <TaskRow key={task.id} task={task} />)}
                </ul>
              </div>
            ) : null}
            {normalTasks.length > 0 ? (
              <div className="flex flex-col gap-0.5">
                <div className="px-3 pb-1"><SectionLabel>Normal</SectionLabel></div>
                <ul className="flex flex-col">
                  {normalTasks.map((task) => <TaskRow key={task.id} task={task} />)}
                </ul>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
