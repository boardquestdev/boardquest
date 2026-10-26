import { User, Mail, GraduationCap, Tag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface IndividualStudentFormProps {
  name: string;
  onNameChange: (val: string) => void;
  email: string;
  onEmailChange: (val: string) => void;
  schoolId: string;
  onSchoolIdChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  isPending: boolean;
}

export function IndividualStudentForm({
  name,
  onNameChange,
  email,
  onEmailChange,
  schoolId,
  onSchoolIdChange,
  status,
  onStatusChange,
  onSubmit,
  onCancel,
  isPending,
}: IndividualStudentFormProps) {
  return (
    <Card className="rounded-2xl border-border bg-card shadow-xs overflow-hidden">
      <CardHeader className="p-5 pb-3 border-b border-border/70 bg-muted/20">
        <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
          <User className="size-4 text-primary" />
          <span>Student Information</span>
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Enter the student's personal details and enrollment status.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <User className="size-3.5 text-muted-foreground" />
              <span>Full Name</span>
              <span className="text-destructive">*</span>
            </label>
            <Input
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="e.g. Maria Clara Santos"
              className="h-9.5 text-xs rounded-xl bg-background border-border"
              disabled={isPending}
            />
          </div>

          {/* Email & Student ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Mail className="size-3.5 text-muted-foreground" />
                <span>Email Address</span>
                <span className="text-destructive">*</span>
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="student@school.edu.ph"
                className="h-9.5 text-xs rounded-xl bg-background border-border"
                disabled={isPending}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <GraduationCap className="size-3.5 text-muted-foreground" />
                <span>Student ID (Optional)</span>
              </label>
              <Input
                value={schoolId}
                onChange={(e) => onSchoolIdChange(e.target.value)}
                placeholder="e.g. 2023-01984"
                className="h-9.5 text-xs rounded-xl bg-background border-border"
                disabled={isPending}
              />
            </div>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Tag className="size-3.5 text-muted-foreground" />
              <span>Status</span>
            </label>
            <Select
              value={status}
              onValueChange={onStatusChange}
              disabled={isPending}
            >
              <SelectTrigger className="h-9.5 text-xs rounded-xl bg-background border-border">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="ENROLLED" className="text-xs">
                  Enrolled (Active Review)
                </SelectItem>
                <SelectItem value="COMPLETED" className="text-xs">
                  Completed
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Form Buttons */}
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
              type="submit"
              disabled={isPending}
              className="h-9 px-5 text-xs font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                  Enrolling...
                </>
              ) : (
                "Enroll Student"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
