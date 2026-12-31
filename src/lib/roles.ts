import type { InstitutionRole } from "@/lib/auth/mock-users"

export type PermissionArea =
  | "customers"
  | "consent"
  | "data"
  | "applications"
  | "decisions"
  | "products"
  | "organisation"
  | "settings"
  | "inclusion"

export type PermissionLevel = "none" | "view" | "create" | "edit" | "approve"

export type BranchScope = "own_branch" | "all_branches"

export type PermissionMatrix = Record<PermissionArea, PermissionLevel>

export type InstitutionRoleDefinition = {
  id: InstitutionRole
  label: string
  description: string
  isDefault: true
  scope: BranchScope
  permissions: PermissionMatrix
}

const LEVEL_RANK: Record<PermissionLevel, number> = {
  none: 0,
  view: 1,
  create: 2,
  edit: 3,
  approve: 4,
}

export const permissionAreaLabel: Record<PermissionArea, string> = {
  customers: "Customers",
  consent: "Consent",
  data: "Data",
  applications: "Applications",
  decisions: "Decisions",
  products: "Products",
  organisation: "Organisation",
  settings: "Settings",
  inclusion: "Inclusion programmes",
}

const roleDefinitions: Record<InstitutionRole, InstitutionRoleDefinition> = {
  admin: {
    id: "admin",
    label: "Institution Admin",
    description: "Full access across every branch. Reviews applications but doesn't decide on them.",
    isDefault: true,
    scope: "all_branches",
    permissions: {
      customers: "approve",
      consent: "approve",
      data: "approve",
      applications: "edit",
      decisions: "view",
      products: "approve",
      organisation: "approve",
      settings: "approve",
      inclusion: "none",
    },
  },
  branch_manager: {
    id: "branch_manager",
    label: "Branch Manager",
    description: "Runs one branch: its customers, applications and decisions.",
    isDefault: true,
    scope: "own_branch",
    permissions: {
      customers: "approve",
      consent: "approve",
      data: "edit",
      applications: "approve",
      decisions: "approve",
      products: "view",
      organisation: "view",
      settings: "view",
      inclusion: "none",
    },
  },
  loan_officer: {
    id: "loan_officer",
    label: "Loan Officer",
    description: "Works assigned customers and decides on applications within their limit.",
    isDefault: true,
    scope: "own_branch",
    permissions: {
      customers: "edit",
      consent: "edit",
      data: "view",
      applications: "edit",
      decisions: "approve",
      products: "create",
      organisation: "none",
      settings: "view",
      inclusion: "none",
    },
  },
  credit_analyst: {
    id: "credit_analyst",
    label: "Credit Analyst",
    description: "Reviews applications and adds notes, but doesn't decide.",
    isDefault: true,
    scope: "own_branch",
    permissions: {
      customers: "view",
      consent: "view",
      data: "view",
      applications: "edit",
      decisions: "none",
      products: "view",
      organisation: "none",
      settings: "view",
      inclusion: "none",
    },
  },
  data_officer: {
    id: "data_officer",
    label: "Data Officer",
    description: "Manages data uploads and API connections across all branches.",
    isDefault: true,
    scope: "all_branches",
    permissions: {
      customers: "view",
      consent: "view",
      data: "approve",
      applications: "view",
      decisions: "none",
      products: "view",
      organisation: "none",
      settings: "view",
      inclusion: "none",
    },
  },
  inclusion_officer: {
    id: "inclusion_officer",
    label: "Inclusion Officer",
    description: "Manages inclusion segments, programmes, learning and outreach. No client-identifying data or credit decisions.",
    isDefault: true,
    scope: "all_branches",
    permissions: {
      customers: "none",
      consent: "none",
      data: "none",
      applications: "none",
      decisions: "none",
      products: "none",
      organisation: "none",
      settings: "view",
      inclusion: "edit",
    },
  },
  viewer: {
    id: "viewer",
    label: "Viewer / Auditor",
    description: "Read-only access across every branch.",
    isDefault: true,
    scope: "all_branches",
    permissions: {
      customers: "view",
      consent: "view",
      data: "view",
      applications: "view",
      decisions: "none",
      products: "view",
      organisation: "view",
      settings: "view",
      inclusion: "view",
    },
  },
}

export function roleDefinitionFor(role: InstitutionRole): InstitutionRoleDefinition {
  return roleDefinitions[role]
}

export function defaultInstitutionRoles(): InstitutionRoleDefinition[] {
  return Object.values(roleDefinitions)
}

export function branchScopeFor(role: InstitutionRole): BranchScope {
  return roleDefinitions[role].scope
}

export function can(role: InstitutionRole, area: PermissionArea, level: PermissionLevel = "view"): boolean {
  const granted = roleDefinitions[role].permissions[area]
  return LEVEL_RANK[granted] >= LEVEL_RANK[level]
}
