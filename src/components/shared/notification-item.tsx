import Link from "next/link"
import { IconBuildingCommunity, IconCpu, IconDatabase, IconShieldCheck, IconUsers, IconTool, type TablerIcon } from "@tabler/icons-react"
import { cn } from "cn"

import type { NotificationCategory, NotificationItem } from "@/types/notification"

const categoryConfig: Record<NotificationCategory, { label: string; icon: TablerIcon }> = {
  institution: { label: "Institutions", icon: IconBuildingCommunity },
  model: { label: "Models", icon: IconCpu },
  data_apis: { label: "Data & APIs", icon: IconDatabase },
  consent: { label: "Consent", icon: IconShieldCheck },
  staff: { label: "Staff", icon: IconUsers },
  system: { label: "System", icon: IconTool },
}

export function NotificationRow({
  notification,
  onOpen,
  compact = false,
}: {
  notification: NotificationItem
  onOpen: (notification: NotificationItem) => void
  compact?: boolean
}) {
  const config = categoryConfig[notification.category]
  const Icon = config.icon

  return (
    <Link
      href={notification.href}
      onClick={() => onOpen(notification)}
      className={cn(
        "group flex items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/60",
        !notification.read && "bg-primary/5"
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
          notification.read ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"
        )}
      >
        <Icon className="size-3.5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-sm",
              notification.read ? "text-foreground" : "font-semibold text-foreground"
            )}
          >
            {notification.title}
          </span>
          <span className="shrink-0 text-[11px] text-muted-foreground">{notification.time.split(", ")[1]}</span>
        </span>
        <span className={cn("text-xs text-muted-foreground", compact && "line-clamp-1")}>
          {notification.description}
        </span>
      </span>
      {!notification.read ? (
        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-label="Unread" />
      ) : null}
    </Link>
  )
}

export { categoryConfig }
