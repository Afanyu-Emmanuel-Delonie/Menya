"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function AssignOfficerDialog({
  open,
  onOpenChange,
  officerNames,
  onAssign,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  officerNames: string[]
  onAssign: (officerName: string) => void
}) {
  const [officer, setOfficer] = useState<string>(officerNames[0] ?? "")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign officer</DialogTitle>
          <DialogDescription>Choose who should work with this customer going forward.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-1.5 px-1">
          <Label htmlFor="officer-select">Loan officer</Label>
          <Select value={officer} onValueChange={(v) => setOfficer(v ?? "")}>
            <SelectTrigger id="officer-select" className="!h-10 w-full">
              <SelectValue placeholder="Choose an officer" />
            </SelectTrigger>
            <SelectContent>
              {officerNames.map((name) => (
                <SelectItem key={name} value={name}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button disabled={!officer} onClick={() => onAssign(officer)}>Assign</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
