import React from "react";
import { Loader2, Upload, Download } from "lucide-react";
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
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`mt-6 relative flex flex-col items-center justify-center border-2 border-dashed rounded-md py-12 px-6 text-center cursor-pointer transition-colors animate-in fade-in duration-200 ${
        dragActive
          ? "border-primary bg-primary/10"
          : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50"
      }`}
    >
      <div className="size-12 rounded-md bg-card border border-border flex items-center justify-center text-primary mb-3 shadow-xs">
        {isUploadingFile ? (
          <Loader2 className="size-6 animate-spin" />
        ) : (
          <Upload className="size-6" />
        )}
      </div>
      <h4 className="text-sm font-semibold text-foreground">
        {isUploadingFile
          ? "Extracting collaborators from spreadsheet..."
          : "Drag and drop your spreadsheet here"}
      </h4>
      <p className="text-xs text-muted-foreground mt-1">
        or{" "}
        <span className="text-primary underline font-medium">browse files</span>{" "}
        (.csv, .xlsx, .xls)
      </p>
      <p className="text-[11px] text-muted-foreground/80 mt-1 max-w-sm">
        Emails and roles will be automatically extracted and loaded into the
        collaborator list.
      </p>

      <div
        className="flex items-center gap-2 mt-4 pt-3 border-t border-border/60"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-xs text-muted-foreground">
          Download sample format:
        </span>
        <Button
          type="button"
          variant="ghost"
          onClick={() => downloadSampleInviteCSV(sampleCategory)}
          className="text-xs text-primary hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
        >
          <Download className="size-3" />
          <span>CSV</span>
        </Button>
        <span className="text-muted-foreground text-xs">•</span>
        <Button
          type="button"
          variant="ghost"
          onClick={() => downloadSampleInviteXLSX(sampleCategory)}
          className="text-xs text-primary hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
        >
          <Download className="size-3" />
          <span>XLSX</span>
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={onFileUpload}
        className="hidden"
        id="invite-collaborators-file-input"
      />
    </div>
  );
}
