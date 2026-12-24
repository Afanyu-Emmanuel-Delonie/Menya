"use client"

import Link from "next/link"
import type { ColumnDef } from "@tanstack/react-table"
import { IconCheck, IconEye, IconX } from "@tabler/icons-react"

import type { AppTableFeatures } from "@/components/tables/data-table"
import { Button } from "@/components/ui/button"
import { ApplicationStatusBadge } from "@/components/shared/application-badges"
import { ConsentNeeded, RiskTag, ScoreBadge } from "@/components/shared/score-badge"
import type { LoanApplication } from "@/types/customer"
import type { InstitutionKind } from "@/types/registration"

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`
}

export function buildApplicationColumns({
  type,
  canDecide,
  isAdmin,
  onDecide,
}: {
  type: InstitutionKind
  canDecide: boolean
  isAdmin: boolean
  onDecide: (application: LoanApplication, status: "approved" | "declined") => void
}): ColumnDef<AppTableFeatures, LoanApplication>[] {
  const columns: ColumnDef<AppTableFeatures, LoanApplication>[] = [
    {
      accessorKey: "customerName",
      header: "Customer",
      cell: ({ row }) => {
        const app = row.original
        const content = (
          <>
            <span className="flex items-center gap-1.5 font-medium text-foreground">
              {app.customerName}
              {app.isExternal ? (
                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
                  External
                </span>
              ) : null}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {app.customerMaskedId} · {app.district}
            </span>
          </>
        )
        return app.isExternal ? (
          <div className="flex flex-col">{content}</div>
        ) : (
          <Link href={`/${type}/customers/${app.customerId}`} className="flex flex-col hover:underline">
            {content}
          </Link>
        )
      },
    },
    {
      accessorKey: "productName",
      header: "Product",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="text-sm text-foreground">{row.original.productName}</span>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {formatRwf(row.original.amount)}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "inclusionScore",
      header: "Credit score",
      cell: ({ row }) =>
        row.original.inclusionScore !== null ? (
          <div className="flex items-center gap-2">
            <ScoreBadge score={row.original.inclusionScore} />
            {row.original.riskLevel ? <RiskTag level={row.original.riskLevel} /> : null}
          </div>
        ) : (
          <ConsentNeeded />
        ),
    },
  ]

  if (isAdmin) {
    columns.push({
      accessorKey: "officerName",
      header: "Officer",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">{row.original.officerName ?? "Unassigned"}</span>
      ),
    })
  }

  columns.push(
    {
      accessorKey: "submittedAt",
      header: "Submitted",
      cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.submittedAt}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <ApplicationStatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const app = row.original
        const pending = app.status === "submitted" || app.status === "in_review"
        return (
          <div className="flex items-center justify-end gap-1.5">
            {canDecide && pending ? (
              <>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Approve"
                  onClick={() => onDecide(app, "approved")}
                >
                  <IconCheck className="size-4 text-success" />
                </Button>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Decline"
                  onClick={() => onDecide(app, "declined")}
                >
                  <IconX className="size-4 text-destructive" />
                </Button>
              </>
            ) : null}
            <Button variant="ghost" size="icon-sm" aria-label="View" render={<Link href={`/${type}/applications/${app.id}`} />} nativeButton={false}>
              <IconEye className="size-4" />
            </Button>
          </div>
        )
      },
    }
  )

  return columns
}
