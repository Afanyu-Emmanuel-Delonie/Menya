import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { RoleBadge, StaffStatusBadge } from "@/components/shared/role-badge"
import { StaffRowActions } from "@/components/tables/staff-row-actions"
import { IconUsers } from "@tabler/icons-react"
import { EmptyState } from "@/components/shared/empty-state"
import type { StaffMember } from "@/types/staff"

export function StaffTable({ staff }: { staff: StaffMember[] }) {
  if (staff.length === 0) {
    return (
      <EmptyState
        icon={IconUsers}
        title="No staff yet"
        description="Invite teammates to give them access to the platform."
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>Last active</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {staff.map((member) => (
            <TableRow key={member.id}>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <Avatar size="sm">
                    <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                      {member.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col leading-tight">
                    <span className="font-medium text-foreground">{member.name}</span>
                    <span className="text-xs text-muted-foreground">{member.email}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <RoleBadge role={member.role} />
              </TableCell>
              <TableCell>
                <StaffStatusBadge status={member.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">{member.joinedAt}</TableCell>
              <TableCell className="text-muted-foreground">{member.lastActive}</TableCell>
              <TableCell>
                <StaffRowActions staff={member} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
