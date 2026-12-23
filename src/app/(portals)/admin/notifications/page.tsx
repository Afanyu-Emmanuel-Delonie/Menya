import { NotificationsExplorer } from "@/components/shared/notifications-explorer"
import { getNotifications } from "@/lib/data/notifications"

export default async function AdminNotificationsPage() {
  const notifications = await getNotifications()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <p className="text-sm text-muted-foreground">
          Updates about institutions, models, data feeds, consent and your team
        </p>
      </div>

      <NotificationsExplorer notifications={notifications} />
    </div>
  )
}
