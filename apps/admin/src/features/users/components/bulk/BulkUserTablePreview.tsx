import {
  FileSpreadsheet,
  Building2,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit3,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import type { ParsedUserRow } from "@/features/users/types/types";

interface BulkUserTablePreviewProps {
  isExternal: boolean;
  file: File;
  parsedRows: ParsedUserRow[];
  validCount: number;
  isParsing: boolean;
  isPending: boolean;
  onRemoveFile: () => void;
  onEditRow: (index: number) => void;
  onRemoveRow: (index: number) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function BulkUserTablePreview({
  isExternal,
  file,
  parsedRows,
  validCount,
  isParsing,
  isPending,
  onRemoveFile,
  onEditRow,
  onRemoveRow,
  onSubmit,
  onCancel,
}: BulkUserTablePreviewProps) {
  const invalidCount = parsedRows.length - validCount;

  return (
    <div className="flex flex-col gap-4 font-sans">
      {/* File Info Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-muted/30 border border-border/80 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 text-primary rounded-lg border border-primary/20">
            <FileSpreadsheet size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-foreground">{file.name}</span>
              <span className="text-[10px] text-muted-foreground">
                ({(file.size / 1024).toFixed(1)} KB)
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge
                variant="outline"
                className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px] font-bold"
              >
                {validCount} Valid
              </Badge>
              {invalidCount > 0 && (
                <Badge
                  variant="outline"
                  className="bg-destructive/10 text-destructive border-destructive/20 text-[10px] font-bold"
                >
                  {invalidCount} Invalid
                </Badge>
              )}
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRemoveFile}
          className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer h-8 px-2.5 rounded-lg transition-colors"
        >
          <Trash2 size={13} className="mr-1" />
          Choose another file
        </Button>
      </div>

      {/* Rows Preview Table */}
      {isParsing ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2 text-muted-foreground">
          <div
            className={`w-6 h-6 border-2 border-t-transparent rounded-full animate-spin ${
              isExternal ? "border-purple-600" : "border-primary"
            }`}
          />
          <p className="text-xs font-medium">Parsing spreadsheet data...</p>
        </div>
      ) : parsedRows.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground text-xs">
          No valid records found in file.
        </div>
      ) : (
        <div className="border border-border/80 rounded-xl overflow-hidden shadow-2xs bg-card">
          <div className="max-h-72 overflow-y-auto">
            <Table className="w-full text-left text-xs">
              <TableHeader className="bg-muted/80 text-muted-foreground font-bold border-b border-border/80 sticky top-0 backdrop-blur-xs">
                <TableRow>
                  <TableHead className="py-2 px-3">Status</TableHead>
                  {isExternal ? (
                    <>
                      <TableHead className="py-2 px-3">Organization</TableHead>
                      <TableHead className="py-2 px-3">First Name</TableHead>
                      <TableHead className="py-2 px-3">Last Name</TableHead>
                      <TableHead className="py-2 px-3">Partner ID</TableHead>
                      <TableHead className="py-2 px-3">Email</TableHead>
                      <TableHead className="py-2 px-3">Phone</TableHead>
                      <TableHead className="py-2 px-3">Location</TableHead>
                    </>
                  ) : (
                    <>
                      <TableHead className="py-2 px-3">First Name</TableHead>
                      <TableHead className="py-2 px-3">Middle Name</TableHead>
                      <TableHead className="py-2 px-3">Last Name</TableHead>
                      <TableHead className="py-2 px-3">Employee ID</TableHead>
                      <TableHead className="py-2 px-3">Email</TableHead>
                      <TableHead className="py-2 px-3">Phone</TableHead>
                      <TableHead className="py-2 px-3">Role</TableHead>
                    </>
                  )}
                  <TableHead className="py-2 px-3 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border/60">
                {parsedRows.map((row, idx) => (
                  <TableRow
                    key={idx}
                    className={`transition-colors ${
                      row.isValid ? "hover:bg-muted/30" : "bg-destructive/5"
                    }`}
                  >
                    <TableCell className="py-2 px-3 whitespace-nowrap">
                      {row.isValid ? (
                        <Badge
                          variant="outline"
                          className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[9.5px] font-bold gap-1 px-1.5 py-0"
                        >
                          <CheckCircle2 size={10} /> Valid
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-destructive/10 text-destructive border-destructive/20 text-[9.5px] font-bold gap-1 px-1.5 py-0"
                        >
                          <AlertCircle size={10} /> {row.validationError || "Invalid"}
                        </Badge>
                      )}
                    </TableCell>

                    {isExternal ? (
                      <>
                        <TableCell className="py-2 px-3 font-semibold text-foreground">
                          {row.companyName || (
                            <span className="text-muted-foreground italic">Missing</span>
                          )}
                        </TableCell>
                        <TableCell className="py-2 px-3 font-semibold text-foreground">
                          {row.firstName || (
                            <span className="text-muted-foreground italic">Missing</span>
                          )}
                        </TableCell>
                        <TableCell className="py-2 px-3 font-semibold text-foreground">
                          {row.lastName || (
                            <span className="text-muted-foreground italic">Missing</span>
                          )}
                        </TableCell>
                        <TableCell className="py-2 px-3 font-mono text-[11px] text-muted-foreground">
                          {row.employeeId || "—"}
                        </TableCell>
                        <TableCell className="py-2 px-3 text-muted-foreground">{row.email}</TableCell>
                        <TableCell className="py-2 px-3 text-muted-foreground">
                          {row.phoneNumber || "—"}
                        </TableCell>
                        <TableCell className="py-2 px-3 text-muted-foreground">
                          {row.location || "Philippines"}
                        </TableCell>
                      </>
                    ) : (
                      <>
                        <TableCell className="py-2 px-3 font-semibold text-foreground">
                          {row.firstName || (
                            <span className="text-muted-foreground italic">Missing</span>
                          )}
                        </TableCell>
                        <TableCell className="py-2 px-3 text-muted-foreground">
                          {row.middleName || "—"}
                        </TableCell>
                        <TableCell className="py-2 px-3 font-semibold text-foreground">
                          {row.lastName || (
                            <span className="text-muted-foreground italic">Missing</span>
                          )}
                        </TableCell>
                        <TableCell className="py-2 px-3 font-mono text-[11px] text-muted-foreground">
                          {row.employeeId || (
                            <span className="text-muted-foreground italic">Missing</span>
                          )}
                        </TableCell>
                        <TableCell className="py-2 px-3 text-muted-foreground">{row.email}</TableCell>
                        <TableCell className="py-2 px-3 text-muted-foreground">
                          {row.phoneNumber || "—"}
                        </TableCell>
                        <TableCell className="py-2 px-3">
                          <Badge
                            variant="outline"
                            className="text-[9.5px] font-bold uppercase px-1.5 py-0"
                          >
                            {row.role}
                          </Badge>
                        </TableCell>
                      </>
                    )}

                    <TableCell className="py-2 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditRow(idx)}
                          className="text-muted-foreground hover:text-foreground hover:bg-muted h-6.5 w-6.5 p-0 rounded-md cursor-pointer transition-colors"
                          title="Edit Row Data"
                        >
                          <Edit3 size={13} />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveRow(idx)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10 h-6.5 w-6.5 p-0 rounded-md cursor-pointer transition-colors"
                          title="Remove Entry"
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Actions Bar */}
      <div className="flex items-center justify-between pt-3 border-t border-border/80">
        <div className="text-xs text-muted-foreground font-medium">
          Ready to process <strong className="text-foreground">{validCount}</strong> valid{" "}
          {isExternal ? "partner" : "user"} account(s)
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
            className="cursor-pointer border-border hover:bg-accent text-foreground font-semibold px-4 py-2 rounded-lg h-9 text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onSubmit}
            disabled={validCount === 0 || isPending}
            className={`cursor-pointer font-semibold px-6 py-2 rounded-lg h-9 text-xs shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50 ${
              isExternal
                ? "bg-purple-600 text-white hover:bg-purple-700"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {isPending ? (
              <span className="inline-block animate-spin border-2 border-current border-t-transparent rounded-full w-3.5 h-3.5" />
            ) : (
              <Sparkles size={14} />
            )}
            Import {validCount} {isExternal ? "Partner Account(s)" : "Account(s)"}
          </Button>
        </div>
      </div>
    </div>
  );
}
