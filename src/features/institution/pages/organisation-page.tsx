"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import {
  IconBuildingBank,
  IconUsers,
  IconShieldLock,
  IconPlus,
  IconUserPlus,
  IconPencil,
  IconPlayerPause,
  IconPlayerPlay,
  IconTrash,
  IconSend,
  IconChevronDown,
  IconChevronUp,
} from "@tabler/icons-react"

import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { InviteMemberSheet } from "@/features/institution/organisation/invite-member-sheet"
import { BranchFormSheet } from "@/features/institution/organisation/branch-form-sheet"
import { institutionRoleLabel } from "@/components/layout/nav-config"
import { getBranches, toggleBranchStatus } from "@/lib/data/branches"
import {
  getTeamMembers,
  removeTeamMember,
  resendInvite,
  setTeamMemberStatus,
} from "@/lib/data/institution-team"
import {
  can,
  defaultInstitutionRoles,
  permissionAreaLabel,
  type PermissionArea,
} from "@/lib/roles"
import { useAuth } from "@/lib/auth/use-auth"
import type { InstitutionRole } from "@/lib/auth/mock-users"
import type { Branch } from "@/types/branch"
import type { TeamMember } from "@/types/team"
import type { InstitutionKind } from "@/types/registration"

const AREAS: PermissionArea[] = [
  "customers",
  "consent",
  "data",
  "applications",
  "decisions",
  "products",
  "organisation",
  "settings",
  "inclusion",
]

const LEVEL_LABEL: Record<string, string> = {
  none: "No access",
  view: "View",
  create: "Create",
  edit: "Edit",
  approve: "Approve",
}

type TabKey = "branches" | "team" | "roles"

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`
}

export function OrganisationPage({ type }: { type: InstitutionKind }) {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [branches, setBranches] = useState<Branch[] | null>(null)
  const [members, setMembers] = useState<TeamMember[] | null>(null)
  const [branchFormOpen, setBranchFormOpen] = useState(false)
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [removingMember, setRemovingMember] = useState<TeamMember | null>(null)
  const [expandedRole, setExpandedRole] = useState<InstitutionRole | null>(null)

  const tab = (searchParams.get("tab") as TabKey) || "branches"
  const role = user?.role as InstitutionRole | undefined
  const canView = role ? can(role, "organisation", "view") : false
  const canManage = role ? can(role, "organisation", "edit") : false

  function loadBranches() {
    if (!user?.institutionId) return
    setBranches(getBranches(user.institutionId, type))
  }

  function loadMembers() {
    if (!user?.institutionId) return
    setMembers(getTeamMembers(user.institutionId))
  }

  useEffect(() => {
    loadBranches()
    loadMembers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.institutionId, type])

  useEffect(() => {
    if (user && !canView) router.replace(`/${type}/dashboard`)
  }, [user, canView, router, type])

  function setTab(next: TabKey) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", next)
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  const memberCountByRole = useMemo(() => {
    const counts: Partial<Record<InstitutionRole, number>> = {}
    for (const m of members ?? []) {
      if (m.status === "deactivated") continue
      counts[m.role] = (counts[m.role] ?? 0) + 1
    }
    return counts
  }, [members])

  if (!user || !canView || branches === null || members === null) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="h-80 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  function handleToggleBranch(branch: Branch) {
    if (!user?.institutionId) return
    toggleBranchStatus(user.institutionId, type, branch.id)
    toast.success(`${branch.name} is now ${branch.status === "active" ? "inactive" : "active"}.`)
    loadBranches()
  }

  function handleResend(member: TeamMember) {
    if (!user?.institutionId) return
    const token = resendInvite(user.institutionId, member.id)
    if (token) toast.success(`Invite re-sent to ${member.name}.`)
    loadMembers()
  }

  function handleToggleActive(member: TeamMember) {
    if (!user?.institutionId) return
    const next = member.status === "deactivated" ? "active" : "deactivated"
    setTeamMemberStatus(user.institutionId, member.id, next)
    toast.success(`${member.name} is now ${next === "active" ? "active" : "deactivated"}.`)
    loadMembers()
  }

  function confirmRemoveMember() {
    if (!removingMember || !user?.institutionId) return
    removeTeamMember(user.institutionId, removingMember.id)
    toast.success(`${removingMember.name} was removed.`)
    setRemovingMember(null)
    loadMembers()
  }

  const memberStatusTone: Record<TeamMember["status"], StatusTone> = {
    active: "positive",
    invited: "warning",
    deactivated: "neutral",
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Organisation" subtitle="Branches, team and roles for your institution." />

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabKey)}>
        <TabsList>
          <TabsTrigger value="branches">Branches</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="roles">Roles</TabsTrigger>
        </TabsList>

        <TabsContent value="branches" className="flex flex-col gap-4">
          <div className="flex items-center justify-end">
            {canManage ? (
              <Button
                onClick={() => {
                  setEditingBranch(null)
                  setBranchFormOpen(true)
                }}
              >
                <IconPlus className="size-4" />
                Add branch
              </Button>
            ) : null}
          </div>

          {branches.length === 0 ? (
            <EmptyState icon={IconBuildingBank} title="No branches yet" description="Add your first branch." />
          ) : (
            <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
              {branches.map((branch) => (
                <li key={branch.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-foreground">{branch.name}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {branch.code} · {branch.sector}, {branch.district}
                    </span>
                    <span className="text-xs text-muted-foreground">Manager: {branch.managerName}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge
                      label={branch.status === "active" ? "Active" : "Inactive"}
                      tone={branch.status === "active" ? "positive" : "neutral"}
                    />
                    {canManage ? (
                      <>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Edit ${branch.name}`}
                          onClick={() => {
                            setEditingBranch(branch)
                            setBranchFormOpen(true)
                          }}
                        >
                          <IconPencil className="size-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-label={branch.status === "active" ? "Deactivate" : "Activate"}
                          onClick={() => handleToggleBranch(branch)}
                        >
                          {branch.status === "active" ? (
                            <IconPlayerPause className="size-4" />
                          ) : (
                            <IconPlayerPlay className="size-4" />
                          )}
                        </Button>
                      </>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="team" className="flex flex-col gap-4">
          <div className="flex items-center justify-end">
            {canManage ? (
              <Button onClick={() => setInviteOpen(true)}>
                <IconUserPlus className="size-4" />
                Invite member
              </Button>
            ) : null}
          </div>

          {members.length === 0 ? (
            <EmptyState icon={IconUsers} title="No team members yet" description="Invite your first team member." />
          ) : (
            <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
              {members.map((member) => {
                const branch = branches.find((b) => b.id === member.branchId)
                return (
                  <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                        {member.name
                          .split(" ")
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join("")}
                      </span>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-foreground">{member.name}</span>
                        <span className="text-xs text-muted-foreground">{member.email}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                      <span className="rounded-full bg-kivu-100 px-2.5 py-0.5 text-xs font-medium text-kivu-800">
                        {institutionRoleLabel(type, member.role)}
                      </span>
                      {branch ? <span className="text-xs text-muted-foreground">{branch.name}</span> : null}
                      {member.approvalLimitRwf ? (
                        <span className="font-mono text-xs tabular-nums text-muted-foreground">
                          up to {formatRwf(member.approvalLimitRwf)}
                        </span>
                      ) : null}
                      <StatusBadge
                        label={member.status === "active" ? "Active" : member.status === "invited" ? "Invited" : "Deactivated"}
                        tone={memberStatusTone[member.status]}
                      />
                      {canManage && member.role !== "admin" ? (
                        <>
                          {member.status === "invited" ? (
                            <Button
                              variant="outline"
                              size="icon-sm"
                              aria-label={`Resend invite to ${member.name}`}
                              onClick={() => handleResend(member)}
                            >
                              <IconSend className="size-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="icon-sm"
                              aria-label={member.status === "deactivated" ? "Reactivate" : "Deactivate"}
                              onClick={() => handleToggleActive(member)}
                            >
                              {member.status === "deactivated" ? (
                                <IconPlayerPlay className="size-4" />
                              ) : (
                                <IconPlayerPause className="size-4" />
                              )}
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="icon-sm"
                            aria-label={`Remove ${member.name}`}
                            onClick={() => setRemovingMember(member)}
                          >
                            <IconTrash className="size-4 text-destructive" />
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="roles" className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            These roles come built in and can&apos;t be deleted. Each one has a fixed set of permissions below.
          </p>
          {defaultInstitutionRoles().map((def) => {
            const expanded = expandedRole === def.id
            const count = memberCountByRole[def.id] ?? 0
            return (
              <div key={def.id} className="rounded-xl border border-border bg-card">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 p-4 text-left"
                  onClick={() => setExpandedRole(expanded ? null : def.id)}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <IconShieldLock className="size-4 text-muted-foreground" />
                      {institutionRoleLabel(type, def.id)}
                    </span>
                    <span className="text-xs text-muted-foreground">{def.description}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-xs text-muted-foreground">
                      {count} {count === 1 ? "person" : "people"}
                    </span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                      {def.scope === "own_branch" ? "Own branch" : "All branches"}
                    </span>
                    {expanded ? <IconChevronUp className="size-4" /> : <IconChevronDown className="size-4" />}
                  </div>
                </button>
                {expanded ? (
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2 border-t border-border p-4 sm:grid-cols-4">
                    {AREAS.map((area) => (
                      <div key={area} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-muted-foreground">{permissionAreaLabel[area]}</span>
                        <span className="font-medium text-foreground">{LEVEL_LABEL[def.permissions[area]]}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            )
          })}
        </TabsContent>
      </Tabs>

      <BranchFormSheet
        open={branchFormOpen}
        onOpenChange={setBranchFormOpen}
        type={type}
        institutionId={user.institutionId ?? ""}
        branch={editingBranch}
        onSaved={loadBranches}
      />

      <InviteMemberSheet
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        type={type}
        institutionId={user.institutionId ?? ""}
        branches={branches}
        onInvited={loadMembers}
      />

      <ConfirmDialog
        open={removingMember !== null}
        onOpenChange={(open) => !open && setRemovingMember(null)}
        title="Remove this team member?"
        description={`${removingMember?.name ?? ""} will lose access to ${type === "bank" ? "the bank" : "the SACCO"}'s Menya portal.`}
        confirmLabel="Remove"
        confirmVariant="destructive"
        isPending={false}
        onConfirm={confirmRemoveMember}
      />
    </div>
  )
}
