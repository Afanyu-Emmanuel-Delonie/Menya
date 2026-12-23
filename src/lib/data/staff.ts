import staffJson from "@/mock/staff.json"
import rolePermissionsJson from "@/mock/role-permissions.json"
import type {
  AccessLevel,
  NewStaffInput,
  PlatformSection,
  RolePermissions,
  StaffMember,
  StaffRole,
  StaffStatus,
} from "@/types/staff"

const staff: StaffMember[] = staffJson as StaffMember[]
const rolePermissions: RolePermissions = rolePermissionsJson as RolePermissions

function initialsFromName(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

export async function getStaffMembers(): Promise<StaffMember[]> {
  return staff
}

export async function getStaffMemberById(id: string): Promise<StaffMember | undefined> {
  return staff.find((member) => member.id === id)
}

let nextId = staff.length + 1

export async function inviteStaffMember(input: NewStaffInput): Promise<StaffMember> {
  const member: StaffMember = {
    id: `staff-${nextId++}`,
    name: input.name,
    email: input.email,
    role: input.role,
    status: "invited",
    initials: initialsFromName(input.name),
    joinedAt: "—",
    lastActive: "Never",
  }
  staff.push(member)
  return member
}

export async function updateStaffMemberRole(
  id: string,
  role: Exclude<StaffRole, "super_admin">
): Promise<StaffMember> {
  const member = staff.find((m) => m.id === id)
  if (!member) throw new Error("Staff member not found")
  if (member.role === "super_admin") throw new Error("The Super Admin role can't be changed")
  member.role = role
  return member
}

export async function updateStaffMemberStatus(
  id: string,
  status: Extract<StaffStatus, "active" | "suspended">
): Promise<StaffMember> {
  const member = staff.find((m) => m.id === id)
  if (!member) throw new Error("Staff member not found")
  if (member.role === "super_admin") throw new Error("The Super Admin can't be suspended")
  member.status = status
  return member
}

export async function removeStaffMember(id: string): Promise<void> {
  const index = staff.findIndex((m) => m.id === id)
  if (index === -1) throw new Error("Staff member not found")
  if (staff[index].role === "super_admin") throw new Error("The Super Admin can't be removed")
  staff.splice(index, 1)
}

export async function getRolePermissions(): Promise<RolePermissions> {
  return rolePermissions
}

export async function updateRolePermission(
  role: Exclude<StaffRole, "super_admin">,
  section: PlatformSection,
  level: AccessLevel
): Promise<RolePermissions> {
  rolePermissions[role][section] = level
  return rolePermissions
}
