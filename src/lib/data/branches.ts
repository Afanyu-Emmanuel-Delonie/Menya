import type { Branch } from "@/types/branch"
import type { InstitutionKind } from "@/types/registration"

function storageKey(institutionId: string) {
  return `menya_branches_${institutionId}`
}

const defaultBranches: Record<InstitutionKind, Omit<Branch, "institutionId">[]> = {
  bank: [
    {
      id: "branch-bk-hq",
      name: "Kigali HQ",
      code: "BK-001",
      district: "Nyarugenge",
      sector: "Nyarugenge",
      address: "KN 4 Ave, Kigali",
      managerName: "Eric Mugisha",
      status: "active",
    },
    {
      id: "branch-bk-remera",
      name: "Remera",
      code: "BK-002",
      district: "Gasabo",
      sector: "Remera",
      address: "KG 7 Ave, Remera",
      managerName: "Clarisse Mukeshimana",
      status: "active",
    },
    {
      id: "branch-bk-musanze",
      name: "Musanze",
      code: "BK-003",
      district: "Musanze",
      sector: "Muhoza",
      address: "Musanze Town",
      managerName: "Herve Bizimana",
      status: "active",
    },
    {
      id: "branch-bk-huye",
      name: "Huye",
      code: "BK-004",
      district: "Huye",
      sector: "Tumba",
      address: "Huye Town",
      managerName: "Josiane Uwimana",
      status: "active",
    },
  ],
  sacco: [
    {
      id: "branch-sacco-hq",
      name: "Nyarugenge HQ",
      code: "SC-001",
      district: "Nyarugenge",
      sector: "Nyarugenge",
      address: "Nyarugenge Market Road",
      managerName: "Jean Bosco Habimana",
      status: "active",
    },
    {
      id: "branch-sacco-kimironko",
      name: "Kimironko",
      code: "SC-002",
      district: "Gasabo",
      sector: "Kimironko",
      address: "Kimironko Market",
      managerName: "Boniface Nsengimana",
      status: "active",
    },
  ],
}

function readAll(institutionId: string, kind: InstitutionKind): Branch[] {
  try {
    const raw = window.localStorage.getItem(storageKey(institutionId))
    if (raw) return JSON.parse(raw) as Branch[]
  } catch {
    // fall through to seed
  }
  const seeded = defaultBranches[kind].map((b) => ({ ...b, institutionId }))
  writeAll(institutionId, seeded)
  return seeded
}

function writeAll(institutionId: string, branches: Branch[]) {
  try {
    window.localStorage.setItem(storageKey(institutionId), JSON.stringify(branches))
  } catch {
    // ignore — demo-only state
  }
}

export function getBranches(institutionId: string, kind: InstitutionKind): Branch[] {
  return readAll(institutionId, kind)
}

export function getBranchById(institutionId: string, kind: InstitutionKind, id: string): Branch | undefined {
  return readAll(institutionId, kind).find((b) => b.id === id)
}

export function addBranch(institutionId: string, kind: InstitutionKind, branch: Omit<Branch, "id" | "institutionId">) {
  const all = readAll(institutionId, kind)
  const withId: Branch = { ...branch, id: `branch-${Date.now()}`, institutionId }
  writeAll(institutionId, [...all, withId])
  return withId
}

export function updateBranch(institutionId: string, kind: InstitutionKind, id: string, updates: Partial<Omit<Branch, "id" | "institutionId">>) {
  const all = readAll(institutionId, kind)
  const next = all.map((b) => (b.id === id ? { ...b, ...updates } : b))
  writeAll(institutionId, next)
}

export function toggleBranchStatus(institutionId: string, kind: InstitutionKind, id: string) {
  const all = readAll(institutionId, kind)
  const next: Branch[] = all.map((b) =>
    b.id === id ? { ...b, status: b.status === "active" ? "inactive" : "active" } : b
  )
  writeAll(institutionId, next)
}
