import {
  IconChartBar,
  IconHeartHandshake,
  IconLayoutDashboard,
  IconSchool,
  IconSpeakerphone,
  IconTargetArrow,
  IconUsersGroup,
} from "@tabler/icons-react"

import type { NavGroup } from "@/components/layout/nav-items"
import type { InclusionMode } from "@/features/inclusion/inclusion-context"

/** The one inclusion sidebar, shared by the Partner portal and the internal Bank/SACCO inclusion team — 7 items, either way. */
export function inclusionNavGroups(basePath: string, mode: InclusionMode): NavGroup[] {
  return [
    {
      items: [
        { title: "Overview", url: `${basePath}/overview`, icon: IconLayoutDashboard },
        { title: "Segments", url: `${basePath}/segments`, icon: IconUsersGroup },
        { title: "Programmes", url: `${basePath}/programmes`, icon: IconTargetArrow },
        { title: "Learning", url: `${basePath}/learning`, icon: IconSchool },
        { title: "Outreach", url: `${basePath}/outreach`, icon: IconSpeakerphone },
        { title: "Impact", url: `${basePath}/impact`, icon: IconChartBar },
        {
          title: mode === "partner" ? "Data partners" : "Partners",
          url: `${basePath}/partners`,
          icon: IconHeartHandshake,
        },
      ],
    },
  ]
}
