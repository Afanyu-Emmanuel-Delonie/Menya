export type UploadSource =
  | "core_banking"
  | "momo"
  | "sacco_ledger"
  | "share_capital"

export type UploadStatus =
  | "processing"
  | "completed"
  | "completed_with_errors"
  | "failed"

export type UploadRecord = {
  id: string
  institutionId: string
  fileName: string
  source: UploadSource
  uploadedBy: string
  uploadedAt: string
  rows: number
  accepted: number
  skipped: number
  errors: number
  status: UploadStatus
  fileSizeLabel: string
  failureReason?: string
}

export type UploadErrorRow = {
  row: number
  field: string
  problem: string
  fix: string
}

export type UploadSkippedRow = {
  maskedId: string
  reason: string
}

export type UploadScoreChange = {
  maskedId: string
  oldScore: number
  newScore: number
  direction: "up" | "down" | "unchanged"
}

export type UploadTimelineEvent = {
  label: string
  time: string
  status: "done" | "failed" | "skipped"
}

export type UploadReport = {
  upload: UploadRecord
  errors: UploadErrorRow[]
  skipped: UploadSkippedRow[]
  scoreChanges: UploadScoreChange[]
  timeline: UploadTimelineEvent[]
}

export type DataSourceConfig = {
  id: UploadSource
  label: string
  description: string
  schedule: string
  templateFile: string
  fields: string[]
}
