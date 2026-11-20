import React, { useState, useEffect, useRef } from "react";
import {
  UserPlus,
  Users,
  FileSpreadsheet,
  X,
  Plus,
  Trash2,
  Loader2,
  Download,
  UploadCloud,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/reui/badge";
import { showFeedback } from "@/components/modal";
import { useBulkCreateStudents } from "../api/useStudent";
import { parseStudentCSV, downloadStudentSampleCSV } from "../utils/csvParser";

export interface StudentDraftRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  location: string;
}

export interface AddStudentDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const createEmptyRow = (index: number): StudentDraftRow => ({
  id: `student-row-${Date.now()}-${index}`,
  firstName: "",
  lastName: "",
  email: "",
  location: "Philippines",
});

export function AddStudentDialog({
  open,
  onClose,
  onSuccess,
}: AddStudentDialogProps) {
  const bulkCreateMutation = useBulkCreateStudents();
  const [rows, setRows] = useState<StudentDraftRow[]>([createEmptyRow(1)]);
  const [showFileImport, setShowFileImport] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset rows and view mode whenever dialog opens
  useEffect(() => {
    if (open) {
      setRows([createEmptyRow(1)]);
      setShowFileImport(false);
      setDragActive(false);
    }
  }, [open]);

  const handleRowChange = (
    id: string,
    field: keyof StudentDraftRow,
    value: string,
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleAddRow = () => {
    setRows((prev) => [...prev, createEmptyRow(prev.length + 1)]);
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => {
      if (prev.length <= 1) {
        return [createEmptyRow(1)];
      }
      return prev.filter((row) => row.id !== id);
    });
  };

  // Process uploaded CSV spreadsheet and populate the iterative rows
  const processCSVFile = (file: File) => {
    if (!file.name.endsWith(".csv")) {
      showFeedback.error("Please upload a valid .csv spreadsheet file.");
      return;
    }

    setIsParsingFile(true);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        const parsed = parseStudentCSV(text);
        const validParsed = parsed.filter((r) => r.isValid);

        if (validParsed.length === 0) {
          showFeedback.error("No valid student rows found in the CSV file.");
          return;
        }

        const newRows: StudentDraftRow[] = validParsed.map((p, idx) => ({
          id: `csv-row-${Date.now()}-${idx}`,
          firstName: p.firstName || "",
          lastName: p.lastName || "",
          email: p.email,
          location: p.location || "Philippines",
        }));

        setRows((prev) => {
          const filledPrev = prev.filter(
            (r) => r.email.trim() || r.firstName.trim() || r.lastName.trim(),
          );
          return [...filledPrev, ...newRows];
        });

        setShowFileImport(false);
        showFeedback.success(
          `Extracted ${validParsed.length} student(s) from spreadsheet. Review or adjust their details below before enrolling.`,
        );
      } catch (err) {
        console.error("CSV parse error:", err);
        showFeedback.error("Failed to parse CSV spreadsheet.");
      } finally {
        setIsParsingFile(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processCSVFile(file);
    }
  };

  // Filter valid rows: Must have firstName, lastName, and email
  const validRows = rows.filter(
    (r) =>
      r.firstName.trim().length > 0 &&
      r.lastName.trim().length > 0 &&
      r.email.trim().length > 0,
  );

  const isSubmitDisabled =
    validRows.length === 0 || bulkCreateMutation.isPending;

  const handleSubmit = async () => {
    if (validRows.length === 0) {
      showFeedback.error(
        "Please provide First Name, Last Name, and Email for at least one student.",
      );
      return;
    }

    const payload = validRows.map((s) => ({
      firstName: s.firstName.trim(),
      lastName: s.lastName.trim(),
      name: `${s.firstName.trim()} ${s.lastName.trim()}`.trim(),
      email: s.email.trim().toLowerCase(),
      location: s.location.trim() || "Philippines",
    }));

    try {
      await bulkCreateMutation.mutateAsync(payload);
      showFeedback.success(
        `Successfully enrolled ${payload.length} student account${payload.length > 1 ? "s" : ""}! Login credentials dispatched.`,
      );
      onSuccess?.();
      onClose();
    } catch (err: any) {
      showFeedback.error(
        err.response?.data?.message || "Failed to enroll students.",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        overlayClassName="bg-black/40 backdrop-blur-sm dark:bg-black/60"
        showCloseButton={false}
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 max-w-3xl lg:max-w-[860px] w-[95vw] rounded-md bg-card text-card-foreground border border-border shadow-2xl gap-0 outline-none max-h-[90vh] flex flex-col font-sans"
      >
        {/* ── Dialog Header ── */}
        <DialogHeader className="p-5 pb-4 border-b border-border flex flex-row items-center justify-between text-left shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-primary/10 text-primary border border-primary/20 shrink-0">
              <UserPlus className="size-5" aria-hidden="true" />
            </div>
            <div>
              <DialogTitle className="text-base md:text-lg font-bold text-foreground leading-tight">
                Enroll New Students
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Iteratively enter examinee accounts or batch import multiple records via CSV.
              </DialogDescription>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setShowFileImport((prev) => !prev)}
              className="gap-1.5 cursor-pointer text-xs h-8"
            >
              {showFileImport ? (
                <>
                  <Users className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Manual Entry</span>
                </>
              ) : (
                <>
                  <FileSpreadsheet className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Import CSV</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Close"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </DialogHeader>

        {/* ── Dialog Body ── */}
        <div className="p-5 overflow-y-auto flex-1 min-h-0 flex flex-col gap-4">
          {showFileImport ? (
            /* CSV Spreadsheet Upload Dropzone */
            <div className="flex flex-col gap-4">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-md p-8 text-center flex flex-col items-center justify-center gap-2.5 transition-colors cursor-pointer ${
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 bg-muted/20"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) processCSVFile(f);
                  }}
                />
                <div className="p-3 bg-primary/10 text-primary rounded-full">
                  <UploadCloud className="size-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <p className="text-xs font-semibold text-foreground">
                    {isParsingFile
                      ? "Parsing spreadsheet..."
                      : "Click to upload or drag & drop CSV spreadsheet"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Required headers: FirstName, LastName, Email, Location
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-md bg-muted/30 border border-border">
                <span className="text-xs text-muted-foreground">
                  Need the template format?
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={downloadStudentSampleCSV}
                  className="gap-1.5 text-xs text-primary hover:underline cursor-pointer"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  Download Sample CSV
                </Button>
              </div>
            </div>
          ) : (
            /* Iterative Manual Entry Rows */
            <div className="flex flex-col gap-3">
              {/* Column Labels */}
              <div className="hidden sm:grid grid-cols-12 gap-2.5 px-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                <div className="col-span-3">First Name *</div>
                <div className="col-span-3">Last Name *</div>
                <div className="col-span-4">Email Address *</div>
                <div className="col-span-2">Location</div>
              </div>

              {/* Rows List */}
              <div className="flex flex-col gap-2.5 max-h-[46vh] overflow-y-auto pr-1">
                {rows.map((row, index) => (
                  <div
                    key={row.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 p-2.5 sm:p-0 rounded-md border sm:border-0 border-border bg-card"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 flex-1">
                      <div className="sm:col-span-3">
                        <Label className="sm:hidden text-[10px] font-semibold text-muted-foreground">
                          First Name *
                        </Label>
                        <Input
                          type="text"
                          required
                          placeholder="e.g. Alexander"
                          value={row.firstName}
                          onChange={(e) =>
                            handleRowChange(row.id, "firstName", e.target.value)
                          }
                          className="h-8.5 text-xs bg-muted/30 border border-border"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <Label className="sm:hidden text-[10px] font-semibold text-muted-foreground">
                          Last Name *
                        </Label>
                        <Input
                          type="text"
                          required
                          placeholder="e.g. Wright"
                          value={row.lastName}
                          onChange={(e) =>
                            handleRowChange(row.id, "lastName", e.target.value)
                          }
                          className="h-8.5 text-xs bg-muted/30 border border-border"
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <Label className="sm:hidden text-[10px] font-semibold text-muted-foreground">
                          Email Address *
                        </Label>
                        <Input
                          type="email"
                          required
                          placeholder="e.g. alexander@student.edu"
                          value={row.email}
                          onChange={(e) =>
                            handleRowChange(row.id, "email", e.target.value)
                          }
                          className="h-8.5 text-xs bg-muted/30 border border-border"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <Label className="sm:hidden text-[10px] font-semibold text-muted-foreground">
                          Location
                        </Label>
                        <Input
                          type="text"
                          placeholder="e.g. Manila"
                          value={row.location}
                          onChange={(e) =>
                            handleRowChange(row.id, "location", e.target.value)
                          }
                          className="h-8.5 text-xs bg-muted/30 border border-border"
                        />
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleRemoveRow(row.id)}
                      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer shrink-0 self-end sm:self-center"
                      title="Remove Row"
                      aria-label={`Remove row ${index + 1}`}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* "+ Add another student" Button */}
              <div className="pt-2 flex justify-start">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddRow}
                  className="gap-1.5 cursor-pointer text-xs h-8 border-dashed hover:border-primary/60"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Add another student</span>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* ── Dialog Footer ── */}
        <DialogFooter className="p-4 px-5 border-t border-border flex flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {!showFileImport && (
              <Badge variant="secondary" className="text-[11px] font-medium">
                {validRows.length} student{validRows.length !== 1 ? "s" : ""} ready
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={bulkCreateMutation.isPending}
              className="text-xs h-8.5 px-3.5 cursor-pointer"
            >
              Cancel
            </Button>
            {!showFileImport && (
              <Button
                type="button"
                size="sm"
                onClick={handleSubmit}
                disabled={isSubmitDisabled}
                className="gap-1.5 text-xs h-8.5 px-4 cursor-pointer"
              >
                {bulkCreateMutation.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    <span>Enrolling...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="size-3.5" aria-hidden="true" />
                    <span>
                      {validRows.length > 1
                        ? `Enroll ${validRows.length} Students`
                        : "Enroll Student"}
                    </span>
                  </>
                )}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default AddStudentDialog;
