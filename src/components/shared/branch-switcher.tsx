"use client"

import { useEffect, useState } from "react"
import { IconMapPin } from "@tabler/icons-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getBranches } from "@/lib/data/branches"
import { useBranchSelection } from "@/lib/auth/use-branch-selection"
import type { BranchScope } from "@/lib/roles"
import type { Branch } from "@/types/branch"
import type { InstitutionKind } from "@/types/registration"

export function BranchSwitcher({
  type,
  institutionId,
  scope,
  lockedBranchId,
}: {
  type: InstitutionKind
  institutionId: string
  scope: BranchScope
  lockedBranchId: string | null
}) {
  const [branches, setBranches] = useState<Branch[]>([])
  const { selectedBranchId, setSelectedBranchId, ALL_BRANCHES } = useBranchSelection(
    institutionId,
    scope === "own_branch" ? lockedBranchId : null
  )

  useEffect(() => {
    setBranches(getBranches(institutionId, type))
  }, [institutionId, type])

  if (scope === "own_branch") {
    const branch = branches.find((b) => b.id === lockedBranchId)
    return (
      <span className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
        <IconMapPin className="size-3.5" />
        {branch?.name ?? "Your branch"}
      </span>
    )
  }

  return (
    <Select value={selectedBranchId} onValueChange={(v) => setSelectedBranchId(v ?? ALL_BRANCHES)}>
      <SelectTrigger className="h-9 w-44 gap-1.5 rounded-full border-none bg-muted text-xs shadow-none">
        <IconMapPin className="size-3.5 text-muted-foreground" />
        <SelectValue placeholder="All branches" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_BRANCHES}>All branches</SelectItem>
        {branches.map((b) => (
          <SelectItem key={b.id} value={b.id}>
            {b.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
