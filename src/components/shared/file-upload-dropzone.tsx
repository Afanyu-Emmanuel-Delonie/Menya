"use client"

import { useId, useRef, useState } from "react"
import { IconFileText, IconUpload, IconX } from "@tabler/icons-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import type { MockDocument } from "@/types/registration"

const DEFAULT_ACCEPT = ".pdf,.jpg,.jpeg,.png"
const DEFAULT_MAX_SIZE_MB = 5

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FileUploadDropzone({
  id,
  label,
  helpText,
  files,
  onChange,
  accept = DEFAULT_ACCEPT,
  maxSizeMb = DEFAULT_MAX_SIZE_MB,
  error,
}: {
  id?: string
  label: string
  helpText?: string
  files: MockDocument[]
  onChange: (files: MockDocument[]) => void
  accept?: string
  maxSizeMb?: number
  error?: string
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  function addFiles(fileList: FileList) {
    const accepted = accept.split(",").map((a) => a.trim().toLowerCase())
    const next: MockDocument[] = []
    for (const file of Array.from(fileList)) {
      const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`
      if (!accepted.includes(ext)) {
        setLocalError(`${file.name}: use PDF, JPG or PNG`)
        continue
      }
      if (file.size > maxSizeMb * 1024 * 1024) {
        setLocalError(`${file.name}: must be under ${maxSizeMb} MB`)
        continue
      }
      setLocalError(null)
      next.push({ name: file.name, sizeLabel: formatBytes(file.size) })
    }
    if (next.length) onChange([...files, ...next])
  }

  function removeFile(name: string) {
    onChange(files.filter((f) => f.name !== name))
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {helpText ? <p className="text-xs text-muted-foreground">{helpText}</p> : null}

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files)
        }}
        className={cn(
          "flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors",
          isDragging ? "border-primary bg-accent/40" : "border-border",
          (error ?? localError) && "border-destructive/50",
        )}
      >
        <IconUpload className="size-5 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Drag a file here, or{" "}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="font-medium text-primary hover:underline"
          >
            browse
          </button>
        </p>
        <p className="text-xs text-muted-foreground">PDF, JPG or PNG — up to {maxSizeMb} MB</p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple
          className="sr-only"
          aria-invalid={!!(error ?? localError)}
          aria-describedby={error ?? localError ? errorId : undefined}
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files)
            e.target.value = ""
          }}
        />
      </div>

      {files.length > 0 ? (
        <ul className="flex flex-col gap-1.5">
          {files.map((file) => (
            <li
              key={file.name}
              className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <IconFileText className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{file.name}</span>
                <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                  {file.sizeLabel}
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${file.name}`}
                onClick={() => removeFile(file.name)}
              >
                <IconX className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      {(error ?? localError) ? (
        <p id={errorId} className="text-xs text-destructive">
          {error ?? localError}
        </p>
      ) : null}
    </div>
  )
}
