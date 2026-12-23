"use client"

import { useMemo, useState } from "react"
import { IconChecks, IconInbox } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmptyState } from "@/components/shared/empty-state"
import { categoryConfig, NotificationRow } from "@/components/shared/notification-item"
import type { NotificationCategory, NotificationItem } from "@/types/notification"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const NOW = new Date(2026, 10, 16)

function parseDay(value: string) {
  const [datePart] = value.split(", ")
  const [day, mon, year] = datePart.split(" ")
  return new Date(Number(year), MONTHS.indexOf(mon), Number(day)).toDateString()
}

export function NotificationsExplorer({ notifications: initial }: { notifications: NotificationItem[] }) {
  const [notifications, setNotifications] = useState(initial)
  const [category, setCategory] = useState<"all" | NotificationCategory>("all")
  const [onlyUnread, setOnlyUnread] = useState(false)

  const unreadCount = notifications.filter((n) => !n.read).length

  const filtered = useMemo(
    () =>
      notifications
        .filter((n) => category === "all" || n.category === category)
        .filter((n) => !onlyUnread || !n.read),
    [notifications, category, onlyUnread]
  )

  const todayKey = NOW.toDateString()
  const yesterday = new Date(NOW)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayKey = yesterday.toDateString()

  const groups: Record<"Today" | "Yesterday" | "Earlier", NotificationItem[]> = {
    Today: [],
    Yesterday: [],
    Earlier: [],
  }
  for (const notification of filtered) {
    const key = parseDay(notification.time)
    if (key === todayKey) groups.Today.push(notification)
    else if (key === yesterdayKey) groups.Yesterday.push(notification)
    else groups.Earlier.push(notification)
  }
  const sections = (["Today", "Yesterday", "Earlier"] as const).filter((key) => groups[key].length > 0)

  function markRead(notification: NotificationItem) {
    if (notification.read) return
    setNotifications((prev) => prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)))
    fetch(`/api/notifications/${notification.id}`, { method: "PATCH" }).catch(() => {})
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    fetch("/api/notifications/read-all", { method: "POST" }).catch(() => {})
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={category} onValueChange={(value) => setCategory((value ?? "all") as "all" | NotificationCategory)}>
          <SelectTrigger className="h-10 w-44">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {Object.entries(categoryConfig).map(([value, config]) => (
              <SelectItem key={value} value={value}>
                {config.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant={onlyUnread ? "secondary" : "outline"}
          className="h-10"
          onClick={() => setOnlyUnread((v) => !v)}
        >
          {onlyUnread ? "Showing unread" : "Show unread only"}
        </Button>
        {unreadCount > 0 ? (
          <Button variant="ghost" className="ml-auto h-10 text-primary" onClick={markAllRead}>
            <IconChecks />
            Mark all as read
          </Button>
        ) : null}
      </div>

      {sections.length === 0 ? (
        <EmptyState
          icon={IconInbox}
          title={onlyUnread ? "No unread notifications" : "No notifications"}
          description={
            onlyUnread ? "You're all caught up." : "Nothing matches these filters right now."
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          {sections.map((section) => (
            <div key={section} className="flex flex-col gap-2">
              <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {section}
              </h3>
              <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-2">
                {groups[section].map((notification) => (
                  <NotificationRow key={notification.id} notification={notification} onOpen={markRead} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
