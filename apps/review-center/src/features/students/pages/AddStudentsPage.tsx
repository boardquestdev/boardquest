import { useState, useMemo } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { User, FileSpreadsheet } from "lucide-react";
import { StandardNavTabs } from "@/components/custom/tabs";
import { toast } from "sonner";
import {
  useCandidates,
  useSchoolYears,
  useEnrollCandidate,
  useBulkEnrollCandidates,
} from "../api/useCandidates";
import { useReviewCenterAuth } from "@/hooks/useReviewCenterAuth";
import { normalizeSchoolYear, isValidSchoolYear } from "@/lib/utils";
import {
  AddStudentsHeader,
  IndividualStudentForm,
  BulkImportStudents,
  type ParsedBulkStudent,
} from "../components/add";

export function AddStudentsPage() {
  const { schoolYear: routeSchoolYear } = useParams<{ schoolYear?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useReviewCenterAuth();

  const activeTab: "individual" | "bulk" =
    searchParams.get("tab") === "bulk" ? "bulk" : "individual";

  const handleTabChange = (tab: "individual" | "bulk") => {
    setSearchParams({ tab });
  };

  const { data: candidatesData } = useCandidates();
  const { data: dbSchoolYears = [] } = useSchoolYears();

  const candidateSchoolYears = candidatesData?.schoolYears || [];

  const allSchoolYears = useMemo(() => {
    return Array.from(
      new Set([
        ...(routeSchoolYear ? [routeSchoolYear] : []),
        ...dbSchoolYears,
        ...candidateSchoolYears,
      ])
    ).sort((a, b) => b.localeCompare(a));
  }, [routeSchoolYear, dbSchoolYears, candidateSchoolYears]);

  // Global School Year state
  const [selectedSchoolYear, setSelectedSchoolYear] = useState(
    routeSchoolYear || allSchoolYears[0] || ""
  );
  const [customSchoolYear, setCustomSchoolYear] = useState("");
  const [isCustomSchoolYear, setIsCustomSchoolYear] = useState(false);

  // Individual Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [schoolId, setSchoolId] = useState("");
  const [status, setStatus] = useState("ENROLLED");

  // Bulk Form State
  const [bulkRawText, setBulkRawText] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const enrollMutation = useEnrollCandidate();
  const bulkMutation = useBulkEnrollCandidates();

  const finalSchoolYear = isCustomSchoolYear
    ? normalizeSchoolYear(customSchoolYear)
    : selectedSchoolYear.trim();

  // Parse Bulk Raw Text
  const parsedBulkStudents = useMemo(() => {
    if (!bulkRawText.trim()) return [];

    const lines = bulkRawText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const result: ParsedBulkStudent[] = [];

    const startIndex =
      lines[0] &&
      (lines[0].toLowerCase().includes("full name") ||
        lines[0].toLowerCase().includes("name,email"))
        ? 1
        : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i];
      const parts = line.includes("\t")
        ? line.split("\t").map((p) => p.trim())
        : line.split(",").map((p) => p.trim());

      const rowName = parts[0] || "";
      const rowEmail = parts[1] || "";
      const rowSchoolId = parts[2] || "";

      const isValidEmail = Boolean(rowEmail && rowEmail.includes("@"));
      const isValid = Boolean(rowName.trim() && isValidEmail);

      result.push({
        name: rowName,
        email: rowEmail,
        schoolId: rowSchoolId,
        isValid,
        error: !rowName
          ? "Missing Name"
          : !isValidEmail
          ? "Invalid Email"
          : undefined,
      });
    }

    return result;
  }, [bulkRawText]);

  const validBulkStudents = useMemo(() => {
    return parsedBulkStudents.filter((s) => s.isValid);
  }, [parsedBulkStudents]);

  // Handle Individual Submit
  const handleIndividualSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Student name is required.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error("A valid email address is required.");
      return;
    }
    if (!finalSchoolYear) {
      toast.error("School Year is required.");
      return;
    }
    if (!isValidSchoolYear(finalSchoolYear)) {
      toast.error(
        "Please enter a valid school year format: YYYY-YYYY (e.g. 2026-2027)."
      );
      return;
    }

    enrollMutation.mutate(
      {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        schoolId: schoolId.trim() || undefined,
        schoolYear: finalSchoolYear,
        status,
      },
      {
        onSuccess: () => {
          toast.success(
            `Enrolled ${name.trim()} into School Year ${finalSchoolYear}!`
          );
          navigate(`/candidates/${finalSchoolYear}`);
        },
        onError: (err: any) => {
          toast.error(
            err.response?.data?.message || "Failed to enroll student."
          );
        },
      }
    );
  };

  // Handle Bulk Submit
  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!finalSchoolYear) {
      toast.error("School Year is required.");
      return;
    }
    if (!isValidSchoolYear(finalSchoolYear)) {
      toast.error(
        "Please enter a valid school year format: YYYY-YYYY (e.g. 2026-2027)."
      );
      return;
    }

    if (validBulkStudents.length === 0) {
      toast.error(
        "Please provide at least one valid student line from the CSV file."
      );
      return;
    }

    bulkMutation.mutate(
      {
        schoolYear: finalSchoolYear,
        students: validBulkStudents.map((s) => ({
          name: s.name,
          email: s.email,
          schoolId: s.schoolId,
        })),
      },
      {
        onSuccess: (res: any) => {
          const count = res?.data?.enrolledCount ?? validBulkStudents.length;
          const skipped = res?.data?.skippedCount ?? 0;

          if (skipped > 0) {
            toast.success(
              `Added ${count} student(s) to ${finalSchoolYear}. (${skipped} duplicates skipped)`
            );
          } else {
            toast.success(
              `Successfully added ${count} student(s) to School Year ${finalSchoolYear}!`
            );
          }
          navigate(`/candidates/${finalSchoolYear}`);
        },
        onError: (err: any) => {
          toast.error(
            err.response?.data?.message || "Failed to bulk add students."
          );
        },
      }
    );
  };

  const isPending = enrollMutation.isPending || bulkMutation.isPending;
  const backTarget = routeSchoolYear
    ? `/candidates/${routeSchoolYear}`
    : "/candidates";
  const backTitle = routeSchoolYear
    ? `Back to S.Y. ${routeSchoolYear}`
    : "Back to School Years";

  return (
    <div className="w-full flex-1 flex flex-col space-y-6 font-sans pb-12 animate-in fade-in duration-200">
      {/* ── Top Navigation & Header ── */}
      <AddStudentsHeader
        backTarget={backTarget}
        backTitle={backTitle}
        companyName={user?.companyName}
        allSchoolYears={allSchoolYears}
        selectedSchoolYear={selectedSchoolYear}
        onSchoolYearChange={setSelectedSchoolYear}
        isCustomSchoolYear={isCustomSchoolYear}
        onCustomSchoolYearToggle={setIsCustomSchoolYear}
        customSchoolYear={customSchoolYear}
        onCustomSchoolYearChange={setCustomSchoolYear}
        isPending={isPending}
      />

      {/* ── Two-Tab Navigation Bar ── */}
      <StandardNavTabs
        tabs={[
          { id: "individual", label: "Individual Student", icon: User },
          { id: "bulk", label: "Bulk Import", icon: FileSpreadsheet },
        ]}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      {/* ── Tab 1: Individual Student Form ── */}
      {activeTab === "individual" && (
        <IndividualStudentForm
          name={name}
          onNameChange={setName}
          email={email}
          onEmailChange={setEmail}
          schoolId={schoolId}
          onSchoolIdChange={setSchoolId}
          status={status}
          onStatusChange={setStatus}
          onSubmit={handleIndividualSubmit}
          onCancel={() => navigate(backTarget)}
          isPending={isPending}
        />
      )}

      {/* ── Tab 2: Bulk Import ── */}
      {activeTab === "bulk" && (
        <BulkImportStudents
          finalSchoolYear={finalSchoolYear}
          parsedBulkStudents={parsedBulkStudents}
          validBulkStudents={validBulkStudents}
          uploadedFileName={uploadedFileName}
          onRawTextLoaded={(content, fileName) => {
            setBulkRawText(content);
            setUploadedFileName(fileName);
          }}
          onClearFile={() => {
            setUploadedFileName(null);
            setBulkRawText("");
          }}
          onSubmit={handleBulkSubmit}
          onCancel={() => navigate(backTarget)}
          isPending={isPending}
        />
      )}
    </div>
  );
}

export default AddStudentsPage;
