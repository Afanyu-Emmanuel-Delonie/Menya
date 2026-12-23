"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { IconArrowRight, IconBell, IconChecks } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { EmptyState } from "@/components/shared/empty-state"
import { NotificationRow } from "@/components/shared/notification-item"
import type { NotificationItem } from "@/types/notification"

export function NotificationsDropdown({
  viewAllHref = "/admin/notifications",
}: {
  viewAllHref?: string
}) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch("/api/notifications")
      .then((res) => res.json())
      .then((data: NotificationItem[]) => {
        if (!cancelled) setNotifications(data)
      })
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  function markRead(notification: NotificationItem) {
    if (notification.read) return
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
    )
    fetch(`/api/notifications/${notification.id}`, { method: "PATCH" }).catch(() => {})
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    fetch("/api/notifications/read-all", { method: "POST" }).catch(() => {})
  }

  const recent = notifications.slice(0, 6)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative size-10 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          />
        }
      >
        <IconBell className="size-5" />
        {unreadCount > 0 ? (
          <span className="absolute top-2 right-2 size-2 rounded-full bg-destructive ring-2 ring-background" />
        ) : null}
        <span className="sr-only">Notifications</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
          <span className="text-sm font-semibold text-foreground">Notifications</span>
          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <IconChecks className="size-3.5" />
              Mark all as read
            </button>
          ) : null}
        </div>

        {loaded && recent.length === 0 ? (
          <div className="p-3">
            <EmptyState icon={IconBell} title="No notifications" description="You're all caught up." />
          </div>
        ) : (
          <ScrollArea className="max-h-96">
            <div className="flex flex-col gap-0.5 p-2">
              {recent.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                  onOpen={markRead}
                  compact
                />
              ))}
            </div>
          </ScrollArea>
        )}

        <Link
          href={viewAllHref}
          className="flex items-center justify-center gap-1.5 border-t border-border px-3 py-2.5 text-xs font-medium text-primary hover:underline"
        >
          View all notifications
          <IconArrowRight className="size-3.5" />
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
