export type NotificationCategory =
  | "institution"
  | "model"
  | "data_apis"
  | "consent"
  | "staff"
  | "system"

export type NotificationItem = {
  id: string
  title: string
  description: string
  time: string
  category: NotificationCategory
  read: boolean
  href: string
}
