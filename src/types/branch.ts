export type BranchStatus = "active" | "inactive"

export type Branch = {
  id: string
  institutionId: string
  name: string
  code: string
  district: string
  sector: string
  address: string
  managerName: string
  status: BranchStatus
}
