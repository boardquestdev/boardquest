import React from "react";
import { Download, Loader2, Upload } from "lucide-react";
import { Frame } from "@/components/reui/frame";
import { Button } from "@/components/ui/button";
import {
  downloadSampleInviteCSV,
  downloadSampleInviteXLSX,
} from "../../utils/userSpreadsheetParser";
import type { AddUserFileImportDropzoneProps } from "./types";

export function AddUserFileImportDropzone({
  dragActive,
  isUploadingFile,
  defaultCategory,
  fileInputRef,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileUpload,
}: AddUserFileImportDropzoneProps) {
  const sampleCategory =
    defaultCategory === "external" ? "external" : "internal";

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`w-full flex flex-col items-center justify-center border-2 border-dashed rounded-md py-10 px-6 text-center cursor-pointer transition-colors ${
          dragActive
            ? "border-primary bg-primary/10"
            : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50"
        }`}
      >
        <div className="size-11 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
          {isUploadingFile ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="size-5" aria-hidden="true" />
          )}
        </div>
        <span className="text-sm font-medium text-foreground">
          {isUploadingFile
            ? "Extracting collaborators from spreadsheet..."
            : "Drag and drop your spreadsheet here"}
        </span>
        <span className="text-xs text-muted-foreground mt-1">
          Browse files (.csv, .xlsx, .xls)
        </span>
        <span className="text-xs text-muted-foreground mt-1 max-w-sm">
          Emails and roles are automatically extracted into the collaborator
          list.
        </span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={onFileUpload}
        className="hidden"
        id="invite-collaborators-file-input"
      />

      <Frame spacing="sm" className="bg-muted/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            Download sample format:
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => downloadSampleInviteCSV(sampleCategory)}
              className="text-primary cursor-pointer"
            >
              <Download aria-hidden="true" />
              <span>CSV</span>
            </Button>
            <span
              aria-hidden
              className="bg-muted-foreground/40 size-1 shrink-0 rounded-full"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => downloadSampleInviteXLSX(sampleCategory)}
              className="text-primary cursor-pointer"
            >
              <Download aria-hidden="true" />
              <span>XLSX</span>
            </Button>
          </div>
        </div>
      </Frame>
    </div>
  );
}
