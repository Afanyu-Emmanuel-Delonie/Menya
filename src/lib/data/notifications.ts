import notificationsJson from "@/mock/notifications.json"
import type { NotificationItem } from "@/types/notification"

const notifications: NotificationItem[] = notificationsJson as NotificationItem[]

export async function getNotifications(): Promise<NotificationItem[]> {
  return [...notifications].sort((a, b) => (a.time < b.time ? 1 : -1))
}

export async function markNotificationRead(id: string): Promise<NotificationItem> {
  const notification = notifications.find((n) => n.id === id)
  if (!notification) throw new Error("Notification not found")
  notification.read = true
  return notification
}

export async function markAllNotificationsRead(): Promise<void> {
  for (const notification of notifications) {
    notification.read = true
  }
}
