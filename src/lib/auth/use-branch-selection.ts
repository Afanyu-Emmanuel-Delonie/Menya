"use client"

import { useEffect, useState } from "react"

const ALL_BRANCHES = "all"

function storageKey(institutionId: string) {
  return `menya_branch_selection_${institutionId}`
}

export function useBranchSelection(institutionId: string | undefined, lockedBranchId: string | null) {
  const [selectedBranchId, setSelectedBranchIdState] = useState(lockedBranchId ?? ALL_BRANCHES)

  useEffect(() => {
    if (!institutionId) return
    if (lockedBranchId) {
      setSelectedBranchIdState(lockedBranchId)
      return
    }
    try {
      const saved = window.localStorage.getItem(storageKey(institutionId))
      setSelectedBranchIdState(saved ?? ALL_BRANCHES)
    } catch {
      setSelectedBranchIdState(ALL_BRANCHES)
    }
  }, [institutionId, lockedBranchId])

  function setSelectedBranchId(id: string) {
    setSelectedBranchIdState(id)
    if (!institutionId || lockedBranchId) return
    try {
      window.localStorage.setItem(storageKey(institutionId), id)
    } catch {
      // ignore — demo-only state
    }
  }

  return { selectedBranchId, setSelectedBranchId, ALL_BRANCHES }
}
