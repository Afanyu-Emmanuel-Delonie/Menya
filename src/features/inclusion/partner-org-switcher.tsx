"use client"

import { IconBuildingBank } from "@tabler/icons-react"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { agreementStatusLabel } from "@/features/inclusion/agreement-status"
import { useInclusionContext } from "@/features/inclusion/inclusion-context"

export function PartnerOrgSwitcher() {
  const { linkedOrgs, organisation, selectOrganisation } = useInclusionContext()

  if (linkedOrgs.length === 0) {
    return (
      <span className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
        <IconBuildingBank className="size-3.5" />
        No institutions linked
      </span>
    )
  }

  return (
    <Select value={organisation?.id} onValueChange={(v) => v && selectOrganisation(v)}>
      <SelectTrigger className="h-9 w-56 gap-1.5 rounded-full border-none bg-muted text-xs shadow-none">
        <IconBuildingBank className="size-3.5 text-muted-foreground" />
        <SelectValue placeholder="Choose an institution" />
      </SelectTrigger>
      <SelectContent>
        {linkedOrgs.map((org) => (
          <SelectItem key={org.id} value={org.id}>
            {org.name} · {agreementStatusLabel(org.status, org.expires)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
