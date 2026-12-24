import { DEMO_USERS } from "@/lib/auth/mock-users"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import type { TeamMember, TeamMemberStatus } from "@/types/team"

function invitedKey(institutionId: string) {
  return `menya_team_invited_${institutionId}`
}

function removedKey(institutionId: string) {
  return `menya_team_removed_${institutionId}`
}

function statusOverrideKey(institutionId: string) {
  return `menya_team_status_${institutionId}`
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore — demo-only state
  }
}

function readInvited(institutionId: string): TeamMember[] {
  return readJson(invitedKey(institutionId), [])
}

function writeInvited(institutionId: string, members: TeamMember[]) {
  writeJson(invitedKey(institutionId), members)
}

function readRemoved(institutionId: string): string[] {
  return readJson(removedKey(institutionId), [])
}

function readStatusOverrides(institutionId: string): Record<string, TeamMemberStatus> {
  return readJson(statusOverrideKey(institutionId), {})
}

export function getTeamMembers(institutionId: string): TeamMember[] {
  const removed = new Set(readRemoved(institutionId))
  const overrides = readStatusOverrides(institutionId)

  const base: TeamMember[] = DEMO_USERS.filter((u) => u.institutionId === institutionId).map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email ?? "",
    phone: u.phone,
    role: u.role as InstitutionRole,
    branchId: u.branchId,
    approvalLimitRwf: u.approvalLimitRwf,
    status: "active",
  }))

  const invited = readInvited(institutionId)

  return [...base, ...invited]
    .filter((m) => !removed.has(m.id))
    .map((m) => (overrides[m.id] ? { ...m, status: overrides[m.id] } : m))
}

export function inviteTeamMember(
  institutionId: string,
  input: {
    name: string
    email: string
    phone?: string
    role: InstitutionRole
    branchId?: string
    approvalLimitRwf?: number
  }
): TeamMember {
  const invited = readInvited(institutionId)
  const token = `member-${input.name.toLowerCase().replace(/[^a-z]+/g, "-")}-${Date.now().toString(36)}`
  const member: TeamMember = {
    id: `invited-${Date.now()}`,
    name: input.name,
    email: input.email,
    phone: input.phone,
    role: input.role,
    branchId: input.branchId,
    approvalLimitRwf: input.approvalLimitRwf,
    status: "invited",
    invitedAt: new Date().toISOString().slice(0, 10),
    inviteToken: token,
  }
  writeInvited(institutionId, [...invited, member])
  return member
}

export function resendInvite(institutionId: string, id: string): string | null {
  const invited = readInvited(institutionId)
  const member = invited.find((m) => m.id === id)
  if (!member) return null
  const token = `member-${member.name.toLowerCase().replace(/[^a-z]+/g, "-")}-${Date.now().toString(36)}`
  writeInvited(
    institutionId,
    invited.map((m) => (m.id === id ? { ...m, inviteToken: token } : m))
  )
  return token
}

export function setTeamMemberStatus(institutionId: string, id: string, status: TeamMemberStatus) {
  const overrides = readStatusOverrides(institutionId)
  writeJson(statusOverrideKey(institutionId), { ...overrides, [id]: status })
}

export function removeTeamMember(institutionId: string, id: string) {
  const invited = readInvited(institutionId)
  writeInvited(
    institutionId,
    invited.filter((m) => m.id !== id)
  )
  const removed = readRemoved(institutionId)
  if (!removed.includes(id)) writeJson(removedKey(institutionId), [...removed, id])
}
