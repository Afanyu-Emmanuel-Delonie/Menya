"use client"

import Link from "next/link"
import type { ColumnDef } from "@tanstack/react-table"
import { IconDownload, IconEye, IconRefresh, IconDotsVertical } from "@tabler/icons-react"

import type { AppTableFeatures } from "@/components/tables/data-table"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { UploadSourceTag, UploadStatusBadge } from "@/components/shared/upload-badges"
import type { UploadRecord } from "@/types/uploads"
import type { InstitutionKind } from "@/types/registration"

export function buildUploadColumns({
  type,
  isAdmin,
  onRetry,
  onDownloadErrors,
}: {
  type: InstitutionKind
  isAdmin: boolean
  onRetry: (upload: UploadRecord) => void
  onDownloadErrors: (upload: UploadRecord) => void
}): ColumnDef<AppTableFeatures, UploadRecord>[] {
  return [
    {
      accessorKey: "fileName",
      header: "File",
      cell: ({ row }) => (
        <Link href={`/${type}/uploads/${row.original.id}`} className="flex flex-col hover:underline">
          <span className="font-medium text-foreground">{row.original.fileName}</span>
          <span className="font-mono text-xs text-muted-foreground">{row.original.fileSizeLabel}</span>
        </Link>
      ),
    },
    {
      accessorKey: "source",
      header: "Source",
      cell: ({ row }) => <UploadSourceTag source={row.original.source} />,
    },
    {
      accessorKey: "uploadedBy",
      header: "Uploaded by",
      cell: ({ row }) => (
        <span className="flex items-center gap-2 text-sm text-foreground">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-muted-foreground">
            {row.original.uploadedBy
              .split(" ")
              .map((p) => p[0])
              .slice(0, 2)
              .join("")}
          </span>
          {row.original.uploadedBy}
        </span>
      ),
    },
    {
      accessorKey: "uploadedAt",
      header: "Date",
      cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.uploadedAt}</span>,
    },
    {
      accessorKey: "rows",
      header: "Rows",
      cell: ({ row }) => <span className="font-mono text-sm tabular-nums">{row.original.rows.toLocaleString()}</span>,
    },
    {
      accessorKey: "accepted",
      header: "Accepted",
      cell: ({ row }) => (
        <span className="font-mono text-sm tabular-nums text-success">{row.original.accepted.toLocaleString()}</span>
      ),
    },
    {
      accessorKey: "skipped",
      header: "Skipped",
      cell: ({ row }) => (
        <span className="font-mono text-sm tabular-nums text-muted-foreground">
          {row.original.skipped.toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: "errors",
      header: "Errors",
      cell: ({ row }) => (
        <span className="font-mono text-sm tabular-nums text-destructive">{row.original.errors.toLocaleString()}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <UploadStatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
            <IconDotsVertical />
            <span className="sr-only">Actions</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<Link href={`/${type}/uploads/${row.original.id}`} />}>
              <IconEye className="size-4" />
              View report
            </DropdownMenuItem>
            {row.original.errors > 0 ? (
              <DropdownMenuItem onClick={() => onDownloadErrors(row.original)}>
                <IconDownload className="size-4" />
                Download error file
              </DropdownMenuItem>
            ) : null}
            {isAdmin && row.original.status === "failed" ? (
              <DropdownMenuItem onClick={() => onRetry(row.original)}>
                <IconRefresh className="size-4" />
                Retry
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}
