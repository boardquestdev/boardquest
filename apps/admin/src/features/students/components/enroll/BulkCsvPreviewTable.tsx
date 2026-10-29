import { FileSpreadsheet, CheckCircle2, AlertCircle, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import type { ParsedStudentRow } from "../../utils/csvParser";

interface BulkCsvPreviewTableProps {
  file: File;
  parsedRows: ParsedStudentRow[];
  validCount: number;
  isParsing: boolean;
  isPending: boolean;
  onClearFile: () => void;
  onRemoveRow: (index: number) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function BulkCsvPreviewTable({
  file,
  parsedRows,
  validCount,
  isParsing,
  isPending,
  onClearFile,
  onRemoveRow,
  onSubmit,
  onCancel,
}: BulkCsvPreviewTableProps) {
  return (
    <div className="space-y-4">
      {/* File summary bar */}
      <div className="flex items-center justify-between p-3 bg-muted/30 border border-border/80 rounded-xl text-xs">
        <div className="flex items-center gap-2.5">
          <FileSpreadsheet size={18} className="text-primary" />
          <div>
            <p className="font-bold text-foreground">{file.name}</p>
            <p className="text-[11px] text-muted-foreground">
              {parsedRows.length} entries &bull;{" "}
              <strong className="text-emerald-600 dark:text-emerald-400">
                {validCount} valid
              </strong>
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClearFile}
          className="text-xs font-semibold border-border hover:bg-accent rounded-lg h-7 px-2.5 cursor-pointer"
        >
          Change File
        </Button>
      </div>

      {/* Table Preview */}
      {isParsing ? (
        <div className="py-12 text-center text-muted-foreground">
          <div className="animate-spin inline-block border-2 border-primary border-t-transparent rounded-full w-5 h-5 mb-2" />
          <p className="text-xs font-medium">Parsing CSV spreadsheet data...</p>
        </div>
      ) : parsedRows.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground text-xs">
          No valid student rows found in file.
        </div>
      ) : (
        <div className="border border-border/80 rounded-xl overflow-hidden shadow-2xs bg-card">
          <div className="max-h-64 overflow-y-auto">
            <Table className="w-full text-left text-xs">
              <TableHeader className="bg-muted/80 text-muted-foreground font-bold border-b border-border/80 sticky top-0 backdrop-blur-xs">
                <TableRow>
                  <TableHead className="py-2 px-3">Status</TableHead>
                  <TableHead className="py-2 px-3">Name</TableHead>
                  <TableHead className="hidden sm:table-cell py-2 px-3">Email</TableHead>
                  <TableHead className="hidden sm:table-cell py-2 px-3">Location</TableHead>
                  <TableHead className="py-2 px-3 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border/60">
                {parsedRows.map((row, idx) => (
                  <TableRow key={idx} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="py-2 px-3">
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
                    <TableCell className="py-2 px-3 font-semibold text-foreground">
                      {row.name || <span className="text-muted-foreground italic">Missing</span>}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell py-2 px-3 text-muted-foreground">{row.email}</TableCell>
                    <TableCell className="hidden sm:table-cell py-2 px-3 text-muted-foreground">
                      {row.location || "Philippines"}
                    </TableCell>
                    <TableCell className="py-2 px-3 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveRow(idx)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 h-6 w-6 p-0 rounded-md cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </Button>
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
          Ready to process <strong className="text-foreground">{validCount}</strong> valid account(s)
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
            className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer font-semibold px-6 py-2 rounded-lg h-9 text-xs shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            {isPending ? (
              <span className="inline-block animate-spin border-2 border-primary-foreground border-t-transparent rounded-full w-3.5 h-3.5" />
            ) : (
              <Sparkles size={14} />
            )}
            Enroll {validCount} Student(s)
          </Button>
        </div>
      </div>
    </div>
  );
}
