import { menyaUploadFields, requiredUploadFields } from "@/features/institution/config"

export type MenyaField = (typeof menyaUploadFields)[number]
export type ColumnMapping = Partial<Record<MenyaField, string>>

export type ParsedFile = {
  headers: string[]
  rows: string[][]
  rowCount: number
}

/** A simple split parser — good enough for a demo, no CSV-escaping edge cases handled. */
export function parseCsv(text: string): ParsedFile {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0)
  const headers = (lines[0] ?? "").split(",").map((h) => h.trim())
  const rows = lines.slice(1).map((line) => line.split(",").map((cell) => cell.trim()))
  return { headers, rows, rowCount: rows.length }
}

/** XLSX isn't parsed in the browser here — simulate a plausible row count and preview instead. */
export function simulateXlsx(fileName: string): ParsedFile {
  let hash = 0
  for (let i = 0; i < fileName.length; i++) hash = (hash * 31 + fileName.charCodeAt(i)) >>> 0
  const headers = ["account_number", "phone", "transaction_date", "amount", "transaction_type", "balance", "description"]
  const rowCount = 2000 + (hash % 18000)
  const sampleRows = Array.from({ length: 10 }).map((_, i) => [
    `ACC${(1000 + i).toString()}`,
    `+25078800${(1000 + i).toString().slice(-4)}`,
    "16/11/2026",
    `${5000 + i * 1500}`,
    i % 2 === 0 ? "credit" : "debit",
    `${80000 + i * 2000}`,
    "Simulated row",
  ])
  return { headers, rows: sampleRows, rowCount }
}

const FIELD_KEYWORDS: Record<MenyaField, string[]> = {
  "Account/Member number": ["account", "member", "acct", "customer_id", "memberid"],
  Phone: ["phone", "mobile", "msisdn", "tel"],
  Date: ["date", "time"],
  Amount: ["amount", "value", "amt"],
  Type: ["type", "transaction_type", "category"],
  Balance: ["balance", "bal"],
  Description: ["description", "desc", "narrative", "memo"],
}

export function autoMatchColumns(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {}
  for (const field of menyaUploadFields) {
    const keywords = FIELD_KEYWORDS[field]
    const match = headers.find((h) => {
      const normalized = h.toLowerCase().replace(/[^a-z0-9]/g, "")
      return keywords.some((kw) => normalized.includes(kw.replace(/[^a-z0-9]/g, "")))
    })
    if (match) mapping[field] = match
  }
  return mapping
}

export function mappingIsComplete(mapping: ColumnMapping): boolean {
  return requiredUploadFields.every((field) => !!mapping[field])
}

export type CellIssue = { field: MenyaField; problem: string }
export type RowValidation = { rowIndex: number; issues: CellIssue[] }

function isValidDate(value: string): boolean {
  return /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(value.trim())
}

function isValidAmount(value: string): boolean {
  return value.trim() !== "" && !Number.isNaN(Number(value.trim()))
}

export function validateRows(
  headers: string[],
  rows: string[][],
  mapping: ColumnMapping
): { validations: RowValidation[]; validCount: number; errorCount: number } {
  const colIndex = (field: MenyaField) => {
    const col = mapping[field]
    return col ? headers.indexOf(col) : -1
  }
  const indices: Partial<Record<MenyaField, number>> = {}
  for (const field of menyaUploadFields) indices[field] = colIndex(field)

  const validations: RowValidation[] = rows.map((row, rowIndex) => {
    const issues: CellIssue[] = []
    for (const field of requiredUploadFields) {
      const idx = indices[field]
      const value = idx !== undefined && idx >= 0 ? (row[idx] ?? "") : ""
      if (!value.trim()) {
        issues.push({ field, problem: `${field} is empty` })
        continue
      }
      if (field === "Date" && !isValidDate(value)) {
        issues.push({ field, problem: "Date not recognised" })
      }
      if (field === "Amount" && !isValidAmount(value)) {
        issues.push({ field, problem: "Amount is not a number" })
      }
    }
    return { rowIndex, issues }
  })

  const errorCount = validations.filter((v) => v.issues.length > 0).length
  return { validations, validCount: rows.length - errorCount, errorCount }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
