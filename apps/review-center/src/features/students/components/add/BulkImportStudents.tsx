import { useRef } from "react";
import {
  FileSpreadsheet,
  Download,
  Upload,
  FileText,
  Trash2,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { toast } from "sonner";
import { downloadStudentTemplateCSV, type ParsedBulkStudent } from "./types";

interface BulkImportStudentsProps {
  finalSchoolYear: string;
  parsedBulkStudents: ParsedBulkStudent[];
  validBulkStudents: ParsedBulkStudent[];
  uploadedFileName: string | null;
  onRawTextLoaded: (content: string, fileName: string) => void;
  onClearFile: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  isPending: boolean;
}

export function BulkImportStudents({
  finalSchoolYear,
  parsedBulkStudents,
  validBulkStudents,
  uploadedFileName,
  onRawTextLoaded,
  onClearFile,
  onSubmit,
  onCancel,
  isPending,
}: BulkImportStudentsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onRawTextLoaded(content, file.name);
        toast.success(`Loaded ${file.name} successfully!`);
      }
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    onClearFile();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-5">
      {/* Download Template Banner Card */}
      <Card className="rounded-2xl border-primary/30 bg-primary/5 shadow-2xs">
        <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="size-5 text-primary shrink-0" />
              <h3 className="text-sm font-bold text-foreground">
                Download Enrollment Template
              </h3>
            </div>
            <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">
              Download our pre-formatted spreadsheet template with the required
              columns:{" "}
              <span className="font-semibold text-foreground">
                Full Name, Email, Student ID
              </span>
              . Fill it out and upload it below.
            </p>
          </div>

          <Button
            type="button"
            onClick={downloadStudentTemplateCSV}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs px-4 h-9 rounded-xl shadow-xs flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Download size={14} />
            <span>Download CSV Template</span>
          </Button>
        </CardContent>
      </Card>

      {/* Bulk Upload Form */}
      <Card className="rounded-2xl border-border bg-card shadow-xs overflow-hidden">
        <CardHeader className="p-5 pb-3 border-b border-border/70 bg-muted/20">
          <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
            <Upload className="size-4 text-primary" />
            <span>Upload Students CSV</span>
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Upload your completed CSV file to enroll students in bulk.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 space-y-5">
          {/* Drag & Drop File Area */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <FileText className="size-3.5 text-muted-foreground" />
              <span>Upload CSV File</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
              id="csv-file-upload"
            />

            {uploadedFileName ? (
              <div className="p-3.5 rounded-xl border border-primary/30 bg-primary/5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="size-5 text-primary" />
                  <div>
                    <span className="text-xs font-bold text-foreground">
                      {uploadedFileName}
                    </span>
                    <p className="text-[10.5px] text-muted-foreground">
                      {parsedBulkStudents.length} lines parsed
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClear}
                  className="text-destructive hover:bg-destructive/10 h-7 px-2 text-xs rounded-lg cursor-pointer"
                >
                  <Trash2 size={13} className="mr-1" />
                  Remove
                </Button>
              </div>
            ) : (
              <label
                htmlFor="csv-file-upload"
                className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-border hover:border-primary/50 rounded-2xl cursor-pointer bg-muted/10 hover:bg-muted/30 transition-all text-center space-y-2 group"
              >
                <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Upload className="size-5" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-foreground">
                    Click to browse or drag & drop CSV file
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Accepts .csv files (Comma-separated values)
                  </p>
                </div>
              </label>
            )}
          </div>

          {/* Live Preview Table */}
          {parsedBulkStudents.length > 0 && (
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  <span>
                    Parsed Preview ({validBulkStudents.length} Valid /{" "}
                    {parsedBulkStudents.length} Total)
                  </span>
                </span>
                <span className="text-[11px] text-muted-foreground">
                  School Year: S.Y. {finalSchoolYear}
                </span>
              </div>

              <div className="max-h-56 overflow-y-auto border border-border rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-muted/50 sticky top-0 border-b border-border text-[10.5px] font-bold text-muted-foreground uppercase tracking-wider">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Full Name</th>
                      <th className="px-3 py-2">Email</th>
                      <th className="px-3 py-2">Student ID</th>
                      <th className="px-3 py-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {parsedBulkStudents.map((item, idx) => (
                      <tr
                        key={idx}
                        className={
                          item.isValid
                            ? "hover:bg-muted/20"
                            : "bg-destructive/5"
                        }
                      >
                        <td className="px-3 py-2 text-muted-foreground text-[11px]">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2 font-bold text-foreground">
                          {item.name || "—"}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">
                          {item.email || "—"}
                        </td>
                        <td className="px-3 py-2 font-mono text-[11px]">
                          {item.schoolId || "—"}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {item.isValid ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                              Valid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded-md">
                              {item.error || "Error"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="h-9 px-4 text-xs rounded-xl border-border cursor-pointer"
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={onSubmit}
              disabled={isPending || validBulkStudents.length === 0}
              className="h-9 px-5 text-xs font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                  Adding Students...
                </>
              ) : (
                `Enroll ${validBulkStudents.length || ""} Student${validBulkStudents.length === 1 ? "" : "s"}`
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
