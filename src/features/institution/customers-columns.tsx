"use client"

import Link from "next/link"
import type { ColumnDef } from "@tanstack/react-table"
import { IconArrowDown, IconArrowUp, IconArrowsUpDown, IconDots } from "@tabler/icons-react"
import { cn } from "cn"

import type { AppTableFeatures } from "@/components/tables/data-table"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CustomerConsentBadge } from "@/components/shared/consent-badges"
import { ConsentNeeded, RiskTag, ScoreBadge } from "@/components/shared/score-badge"
import type { Customer } from "@/types/customer"
import type { InstitutionKind } from "@/types/registration"

export type SortKey = "name" | "inclusionScore"

function SortableHeader({
  label,
  sortKeyValue,
  sortKey,
  sortDir,
  onSort,
}: {
  label: string
  sortKeyValue: SortKey
  sortKey: SortKey | null
  sortDir: "asc" | "desc"
  onSort: (key: SortKey) => void
}) {
  const active = sortKey === sortKeyValue
  const Icon = active ? (sortDir === "asc" ? IconArrowUp : IconArrowDown) : IconArrowsUpDown

  return (
    <button
      type="button"
      onClick={() => onSort(sortKeyValue)}
      className="inline-flex items-center gap-1 text-left"
    >
      {label}
      <Icon className={cn("size-3.5", active ? "text-foreground" : "text-muted-foreground/40")} />
    </button>
  )
}

export function buildCustomerColumns({
  type,
  isAdmin,
  sortKey,
  sortDir,
  onSort,
  selected,
  onToggleSelect,
  onToggleSelectAll,
  allSelected,
  onView,
  onAssign,
  onRequestConsent,
  onStartApplication,
}: {
  type: InstitutionKind
  isAdmin: boolean
  sortKey: SortKey | null
  sortDir: "asc" | "desc"
  onSort: (key: SortKey) => void
  selected: Set<string>
  onToggleSelect: (id: string) => void
  onToggleSelectAll: () => void
  allSelected: boolean
  onView: (customer: Customer) => void
  onAssign: (customer: Customer) => void
  onRequestConsent: (customer: Customer) => void
  onStartApplication: (customer: Customer) => void
}): ColumnDef<AppTableFeatures, Customer>[] {
  const columns: ColumnDef<AppTableFeatures, Customer>[] = [
    {
      id: "select",
      header: () => (
        <Checkbox checked={allSelected} onCheckedChange={onToggleSelectAll} aria-label="Select all" />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={selected.has(row.original.id)}
          onCheckedChange={() => onToggleSelect(row.original.id)}
          aria-label={`Select ${row.original.name}`}
        />
      ),
    },
    {
      accessorKey: "name",
      header: () => (
        <SortableHeader label="Customer" sortKeyValue="name" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
      ),
      cell: ({ row }) => (
        <Link href={`/${type}/customers/${row.original.id}`} className="flex flex-col hover:underline">
          <span className="font-medium text-foreground">{row.original.name}</span>
          <span className="text-xs text-muted-foreground">
            <span className="font-mono">{row.original.maskedId}</span> · {row.original.district}
          </span>
        </Link>
      ),
    },
    {
      accessorKey: "consentStatus",
      header: "Consent",
      cell: ({ row }) => (
        <CustomerConsentBadge status={row.original.consentStatus} expiresAt={row.original.consentExpiresAt} />
      ),
    },
    {
      accessorKey: "inclusionScore",
      header: () => (
        <SortableHeader
          label="Credit score"
          sortKeyValue="inclusionScore"
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={onSort}
        />
      ),
      cell: ({ row }) =>
        row.original.inclusionScore !== null ? (
          <ScoreBadge score={row.original.inclusionScore} />
        ) : (
          <ConsentNeeded />
        ),
    },
    {
      accessorKey: "riskLevel",
      header: "Risk",
      cell: ({ row }) =>
        row.original.riskLevel ? <RiskTag level={row.original.riskLevel} /> : <ConsentNeeded />,
    },
  ]

  if (isAdmin) {
    columns.push({
      accessorKey: "officerName",
      header: "Officer",
      cell: ({ row }) => (
        <span
          title={row.original.officerName ?? "Unassigned"}
          className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground"
        >
          {row.original.officerName
            ? row.original.officerName
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
            : "—"}
        </span>
      ),
    })
  }

  columns.push({
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <IconDots />
          <span className="sr-only">Details and actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <div className="flex flex-col gap-0.5 px-2 py-1.5 text-xs text-muted-foreground">
            <span>Best match: {row.original.bestMatchProduct ?? "Consent needed"}</span>
            <span>Last scored: {row.original.lastScoredAt}</span>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => onView(row.original)}>View</DropdownMenuItem>
          {isAdmin ? (
            <DropdownMenuItem onClick={() => onAssign(row.original)}>Assign officer</DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onClick={() => onRequestConsent(row.original)}>Request consent</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => onStartApplication(row.original)}>
            Start application
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  })

  return columns
}
