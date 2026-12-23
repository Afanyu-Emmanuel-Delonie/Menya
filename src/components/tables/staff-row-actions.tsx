"use client"

import { useState } from "react"
import { MoreHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { useConfirmAction } from "@/hooks/use-confirm-action"
import type { StaffMember, StaffRole } from "@/types/staff"

const roleOptions: { value: Exclude<StaffRole, "super_admin">; label: string }[] = [
  { value: "admin", label: "Admin" },
  { value: "analyst", label: "Analyst" },
  { value: "support", label: "Support" },
]

export function StaffRowActions({ staff }: { staff: StaffMember }) {
  const { open, setOpen, isPending, run } = useConfirmAction()
  const [pendingAction, setPendingAction] = useState<"suspend" | "reactivate" | "remove" | null>(
    null
  )

  if (staff.role === "super_admin") {
    return (
      <Button variant="ghost" size="icon-sm" disabled>
        <MoreHorizontal />
        <span className="sr-only">No actions — this is the Super Admin</span>
      </Button>
    )
  }

  function handleRoleChange(role: Exclude<StaffRole, "super_admin">) {
    if (role === staff.role) return
    run(
      () =>
        fetch(`/api/staff/${staff.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role }),
        }),
      `${staff.name} is now ${role}`
    )
  }

  function openConfirm(action: "suspend" | "reactivate" | "remove") {
    setPendingAction(action)
    setOpen(true)
  }

  function handleConfirm() {
    if (pendingAction === "remove") {
      run(() => fetch(`/api/staff/${staff.id}`, { method: "DELETE" }), `${staff.name} removed`)
      return
    }
    if (pendingAction === "suspend" || pendingAction === "reactivate") {
      run(
        () =>
          fetch(`/api/staff/${staff.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: pendingAction === "suspend" ? "suspended" : "active" }),
          }),
        pendingAction === "suspend" ? `${staff.name} suspended` : `${staff.name} reactivated`
      )
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <MoreHorizontal />
          <span className="sr-only">Actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Change role</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup
                value={staff.role}
                onValueChange={(value) => handleRoleChange(value as Exclude<StaffRole, "super_admin">)}
              >
                {roleOptions.map((option) => (
                  <DropdownMenuRadioItem key={option.value} value={option.value}>
                    {option.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          {staff.status !== "suspended" ? (
            <DropdownMenuItem onClick={() => openConfirm("suspend")}>Suspend</DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => openConfirm("reactivate")}>Reactivate</DropdownMenuItem>
          )}
          <DropdownMenuItem variant="destructive" onClick={() => openConfirm("remove")}>
            Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={
          pendingAction === "remove"
            ? `Remove ${staff.name}?`
            : pendingAction === "suspend"
              ? `Suspend ${staff.name}?`
              : `Reactivate ${staff.name}?`
        }
        description={
          pendingAction === "remove"
            ? "They'll lose access to Menya immediately. This can't be undone."
            : pendingAction === "suspend"
              ? "They'll lose access to Menya until reactivated."
              : "They'll regain access with their current role."
        }
        confirmLabel={
          pendingAction === "remove" ? "Remove" : pendingAction === "suspend" ? "Suspend" : "Reactivate"
        }
        confirmVariant={pendingAction === "reactivate" ? "default" : "destructive"}
        isPending={isPending}
        onConfirm={handleConfirm}
      />
    </>
  )
}
