import type { StaffRole } from "@/types/staff"

export type AccountType = "super_admin" | "bank" | "sacco" | "inclusion" | "group" | "member"
export type InstitutionRole =
  | "admin"
  | "branch_manager"
  | "loan_officer"
  | "credit_analyst"
  | "data_officer"
  | "inclusion_officer"
  | "viewer"
export type GroupRole = "leader" | "member"
export type DemoRole = StaffRole | InstitutionRole | GroupRole

export type DemoUser = {
  id: string
  accountType: AccountType
  role: DemoRole
  name: string
  /** Everyone signs in with email + password â€” phone is only ever used to
   *  receive a one-time SMS code while registering, never as a login credential. */
  email?: string
  password?: string
  phone?: string
  pin?: string
  institutionId?: string
  institutionName?: string
  groupId?: string
  groupName?: string
  /** A savings group still waiting on Menya approval. */
  pendingApproval?: boolean
  /** Which branch this institution staff member belongs to. Unset for an all-branches role (e.g. Admin). */
  branchId?: string
  /** Overrides the role's default loan approval limit for this person, in RWF. */
  approvalLimitRwf?: number
  /** Inclusion Partner accounts only: which partner organisation (lib/mock/data-sharing.ts) this person represents. */
  partnerOrgId?: string
}

// Demo-only, plain-text credentials â€” this is a frontend prototype with no
// backend, so there is nothing real to protect here.
export const DEMO_USERS: DemoUser[] = [
  {
    id: "u-super-admin",
    accountType: "super_admin",
    role: "super_admin",
    name: "Aline Uwase",
    email: "admin@menya.rw",
    password: "demo1234",
  },
  {
    id: "u-bank-admin",
    accountType: "bank",
    role: "admin",
    name: "Eric Mugisha",
    email: "admin@bk.menya.test",
    password: "demo1234",
    institutionId: "bank-of-kigali",
    institutionName: "Bank of Kigali",
  },
  {
    id: "u-bank-officer",
    accountType: "bank",
    role: "loan_officer",
    name: "Diane Umutoni",
    email: "officer@bk.menya.test",
    password: "demo1234",
    institutionId: "bank-of-kigali",
    institutionName: "Bank of Kigali",
    branchId: "branch-bk-hq",
    approvalLimitRwf: 2000000,
  },
  {
    id: "u-bank-branch-manager",
    accountType: "bank",
    role: "branch_manager",
    name: "Immaculee Nyirahabimana",
    email: "manager.remera@bk.menya.test",
    password: "demo1234",
    institutionId: "bank-of-kigali",
    institutionName: "Bank of Kigali",
    branchId: "branch-bk-remera",
  },
  {
    id: "u-bank-credit-analyst",
    accountType: "bank",
    role: "credit_analyst",
    name: "Theogene Mukamana",
    email: "analyst@bk.menya.test",
    password: "demo1234",
    institutionId: "bank-of-kigali",
    institutionName: "Bank of Kigali",
    branchId: "branch-bk-musanze",
  },
  {
    id: "u-bank-data-officer",
    accountType: "bank",
    role: "data_officer",
    name: "Pelagie Nkurunziza",
    email: "data@bk.menya.test",
    password: "demo1234",
    institutionId: "bank-of-kigali",
    institutionName: "Bank of Kigali",
  },
  {
    id: "u-bank-inclusion-officer",
    accountType: "bank",
    role: "inclusion_officer",
    name: "Solange Umutoni",
    email: "inclusion@bk.menya.test",
    password: "demo1234",
    institutionId: "bank-of-kigali",
    institutionName: "Bank of Kigali",
  },
  {
    id: "u-sacco-admin",
    accountType: "sacco",
    role: "admin",
    name: "Jean Bosco Habimana",
    email: "admin@sacco.menya.test",
    password: "demo1234",
    institutionId: "umurenge-sacco-nyarugenge",
    institutionName: "Umurenge SACCO Nyarugenge",
  },
  {
    id: "u-sacco-officer",
    accountType: "sacco",
    role: "loan_officer",
    name: "Claudine Ingabire",
    email: "officer@sacco.menya.test",
    password: "demo1234",
    institutionId: "umurenge-sacco-nyarugenge",
    institutionName: "Umurenge SACCO Nyarugenge",
    branchId: "branch-sacco-hq",
    approvalLimitRwf: 1000000,
  },
  {
    id: "u-sacco-inclusion-officer",
    accountType: "sacco",
    role: "inclusion_officer",
    name: "Josiane Uwimana",
    email: "inclusion@sacco.menya.test",
    password: "demo1234",
    institutionId: "umurenge-sacco-nyarugenge",
    institutionName: "Umurenge SACCO Nyarugenge",
  },
  {
    id: "u-inclusion-partner",
    accountType: "inclusion",
    role: "admin",
    name: "Patrick Nshuti",
    email: "partner@inclusion.menya.test",
    password: "demo1234",
    partnerOrgId: "partner-ngo",
  },
  {
    id: "u-inclusion-partner-gov",
    accountType: "inclusion",
    role: "admin",
    name: "Doreen Ingabire",
    email: "partner2@inclusion.menya.test",
    password: "demo1234",
    partnerOrgId: "partner-gov",
  },
  {
    id: "u-inclusion-partner-new",
    accountType: "inclusion",
    role: "admin",
    name: "Claude Mugisha",
    email: "partner3@inclusion.menya.test",
    password: "demo1234",
    partnerOrgId: "partner-new",
  },
  {
    id: "u-group-leader",
    accountType: "group",
    role: "leader",
    name: "Beatrice Mukamana",
    email: "leader@twiyubake.menya.test",
    password: "demo1234",
    phone: "+250788000101",
    groupId: "twiyubake-sg",
    groupName: "Twiyubake Savings Group",
  },
  {
    id: "u-group-member",
    accountType: "group",
    role: "member",
    name: "Emmanuel Niyonsenga",
    email: "member@twiyubake.menya.test",
    password: "demo1234",
    phone: "+250788000102",
    groupId: "twiyubake-sg",
    groupName: "Twiyubake Savings Group",
  },
  {
    id: "u-member",
    accountType: "member",
    role: "member",
    name: "Grace Keza",
    email: "grace@menya.test",
    password: "demo1234",
    phone: "+250788000201",
  },
  {
    id: "u-pending-group",
    accountType: "group",
    role: "leader",
    name: "Vincent Rugamba",
    email: "leader@abadacogora.menya.test",
    password: "demo1234",
    phone: "+250788000301",
    groupId: "abadacogora-sg",
    groupName: "Abadacogora Savings Group",
    pendingApproval: true,
  },
]

export const DEMO_CODE = "123456"

export function normalizePhone(input: string): string {
  const digits = input.replace(/[^\d+]/g, "")
  if (digits.startsWith("+250")) return digits
  if (digits.startsWith("250")) return `+${digits}`
  if (digits.startsWith("0")) return `+250${digits.slice(1)}`
  return digits
}

export function formatPhoneDisplay(phone: string): string {
  const match = phone.match(/^\+250(\d{3})(\d{3})(\d{3})$/)
  if (!match) return phone
  return `+250 ${match[1]} ${match[2]} ${match[3]}`
}

// Accounts created or changed during this browser session (sign-up, join
// group, PIN reset). Lost on reload â€” there is no backend to persist them to.
const runtimeUsers = new Map<string, DemoUser>()

export function upsertRuntimeUser(user: DemoUser): void {
  runtimeUsers.set(user.id, user)
}

function allUsers(): DemoUser[] {
  return [...DEMO_USERS.map((u) => runtimeUsers.get(u.id) ?? u), ...[...runtimeUsers.values()].filter(
    (u) => !DEMO_USERS.some((d) => d.id === u.id),
  )]
}

export function findUserByEmail(email: string): DemoUser | undefined {
  const key = email.trim().toLowerCase()
  return allUsers().find((u) => u.email?.toLowerCase() === key)
}

export function findUserByPhone(phone: string): DemoUser | undefined {
  const key = normalizePhone(phone)
  return allUsers().find((u) => u.phone === key)
}

export function findUserById(id: string): DemoUser | undefined {
  return allUsers().find((u) => u.id === id)
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@")
  if (!domain) return email
  if (local.length <= 2) return `${local[0] ?? ""}â€¢â€¢â€¢@${domain}`
  return `${local[0]}${"â€¢".repeat(Math.max(local.length - 2, 1))}${local[local.length - 1]}@${domain}`
}

export function maskPhone(phone: string): string {
  return `â€¢â€¢â€¢â€¢ ${phone.slice(-3)}`
}

export function roleLabel(role: DemoRole): string {
  const labels: Record<DemoRole, string> = {
    super_admin: "Super Admin",
    admin: "Admin",
    analyst: "Analyst",
    support: "Support",
    branch_manager: "Branch Manager",
    loan_officer: "Loan Officer",
    credit_analyst: "Credit Analyst",
    data_officer: "Data Officer",
    inclusion_officer: "Inclusion Officer",
    viewer: "Viewer / Auditor",
    leader: "Group leader",
    member: "Member",
  }
  return labels[role]
}

