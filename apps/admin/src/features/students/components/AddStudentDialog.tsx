import React, { useEffect, useRef, useState } from "react";
import {
  Download,
  FileSpreadsheet,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  UserPlus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/reui/badge";
import { Frame } from "@/components/reui/frame";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { showFeedback } from "@/components/modal";
import { useBulkCreateStudents } from "../api/useStudent";
import { downloadStudentSampleCSV, parseStudentCSV } from "../utils/csvParser";

export interface StudentDraftRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  location?: string;
}

export interface AddStudentDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const createEmptyRow = (id: string): StudentDraftRow => ({
  id,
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
  const rowCounterRef = useRef(1);
  const [rows, setRows] = useState<StudentDraftRow[]>(() => [
    createEmptyRow("student-row-1"),
  ]);
  const [showFileImport, setShowFileImport] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const nextRowId = (prefix = "student-row") => {
    rowCounterRef.current += 1;
    return `${prefix}-${rowCounterRef.current}`;
  };

  // Reset rows and view mode whenever sheet opens
  useEffect(() => {
    if (open) {
      rowCounterRef.current = 1;
      setRows([createEmptyRow("student-row-1")]);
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
    setRows((prev) => [...prev, createEmptyRow(nextRowId())]);
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => {
      if (prev.length <= 1) {
        return [createEmptyRow(nextRowId())];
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

        const newRows: StudentDraftRow[] = validParsed.map((p) => ({
          id: nextRowId("csv-row"),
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
      location: s.location?.trim() || "Philippines",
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
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:sm:max-w-xl sm:max-w-xl flex flex-col gap-0 p-0 overflow-hidden bg-background text-foreground"
      >
        <SheetHeader className="border-b border-border bg-card shrink-0 pr-12">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-9 rounded-md bg-primary/10 text-primary border border-primary/15 flex items-center justify-center shrink-0">
                <UserPlus className="size-4" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <SheetTitle className="tracking-tight truncate">
                  Enroll New Students
                </SheetTitle>
                <SheetDescription className="text-xs">
                  Enter examinee accounts or batch import via CSV.
                </SheetDescription>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowFileImport((prev) => !prev)}
              className="cursor-pointer shrink-0"
            >
              {showFileImport ? (
                <>
                  <Users className="text-primary" aria-hidden="true" />
                  <span>Manual Entry</span>
                </>
              ) : (
                <>
                  <FileSpreadsheet
                    className="text-primary"
                    aria-hidden="true"
                  />
                  <span>Import CSV</span>
                </>
              )}
            </Button>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 min-h-0 bg-background">
          <div className="flex flex-col gap-4 p-4 sm:p-5">
            {showFileImport ? (
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full border-2 border-dashed rounded-md p-8 text-center flex flex-col items-center justify-center gap-2.5 transition-colors cursor-pointer ${
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 bg-muted/20"
                  }`}
                >
                  <div className="size-11 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                    {isParsingFile ? (
                      <Loader2
                        className="size-5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <UploadCloud className="size-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm font-medium text-foreground">
                      {isParsingFile
                        ? "Parsing spreadsheet..."
                        : "Upload or drop CSV spreadsheet"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Required headers: FirstName, LastName, Email
                    </span>
                  </div>
                </button>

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

                <Frame spacing="sm" className="bg-muted/30">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">
                      Need the template format?
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={downloadStudentSampleCSV}
                      className="text-primary cursor-pointer"
                    >
                      <Download aria-hidden="true" />
                      <span>Sample CSV</span>
                    </Button>
                  </div>
                </Frame>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <div className="grid grid-cols-12 gap-2 flex-1">
                    <div className="col-span-3">First Name *</div>
                    <div className="col-span-3">Last Name *</div>
                    <div className="col-span-6">Email Address *</div>
                  </div>
                  <div className="w-8 shrink-0" aria-hidden="true" />
                </div>

                <div className="flex flex-col gap-3">
                  {rows.map((row, index) => (
                    <div
                      key={row.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 flex-1 min-w-0">
                        <Field className="sm:col-span-3">
                          <FieldLabel className="sm:hidden text-xs">
                            First Name *
                          </FieldLabel>
                          <Input
                            type="text"
                            required
                            placeholder="e.g. Alexander"
                            value={row.firstName}
                            aria-label={`Student ${index + 1} first name`}
                            onChange={(e) =>
                              handleRowChange(
                                row.id,
                                "firstName",
                                e.target.value,
                              )
                            }
                          />
                        </Field>

                        <Field className="sm:col-span-3">
                          <FieldLabel className="sm:hidden text-xs">
                            Last Name *
                          </FieldLabel>
                          <Input
                            type="text"
                            required
                            placeholder="e.g. Wright"
                            value={row.lastName}
                            aria-label={`Student ${index + 1} last name`}
                            onChange={(e) =>
                              handleRowChange(
                                row.id,
                                "lastName",
                                e.target.value,
                              )
                            }
                          />
                        </Field>

                        <Field className="sm:col-span-6">
                          <FieldLabel className="sm:hidden text-xs">
                            Email Address *
                          </FieldLabel>
                          <Input
                            type="email"
                            required
                            placeholder="e.g. alexander@student.edu"
                            value={row.email}
                            aria-label={`Student ${index + 1} email`}
                            onChange={(e) =>
                              handleRowChange(row.id, "email", e.target.value)
                            }
                          />
                        </Field>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveRow(row.id)}
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer shrink-0 self-end sm:self-center"
                        title="Remove row"
                        aria-label={`Remove student row ${index + 1}`}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-start">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddRow}
                    className="cursor-pointer border-dashed"
                  >
                    <Plus aria-hidden="true" />
                    <span>Add another student</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <SheetFooter className="flex-row items-center justify-between gap-3 border-t border-border bg-muted/20 shrink-0">
          <div className="flex items-center">
            {!showFileImport && (
              <Badge
                variant={validRows.length > 0 ? "primary-light" : "outline"}
                className="tabular-nums"
              >
                {validRows.length} student{validRows.length !== 1 ? "s" : ""}{" "}
                ready
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={bulkCreateMutation.isPending}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            {!showFileImport && (
              <Button
                type="button"
                size="sm"
                onClick={handleSubmit}
                disabled={isSubmitDisabled}
                className="cursor-pointer"
              >
                {bulkCreateMutation.isPending ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    <span>Enrolling...</span>
                  </>
                ) : (
                  <>
                    <UserPlus aria-hidden="true" />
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
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default AddStudentDialog;
