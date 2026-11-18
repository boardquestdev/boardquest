import { useState, useEffect, useRef } from "react";
import { useBulkCreateUser } from "../../api/useUsers";
import { useRoleFlags } from "@/hooks/useRoleFlags";
import { showFeedback } from "@/components/modal";
import { parseInviteSpreadsheet } from "../../utils/userSpreadsheetParser";
import type { CollaboratorRow, AddUserDialogProps } from "./types";

const INITIAL_ROWS: CollaboratorRow[] = [
  { id: "collab-row-1", email: "", role: "TEACHER" },
];

export function useAddUserDialog({
  open,
  onClose,
  defaultCategory = "internal",
  onSuccess,
}: AddUserDialogProps) {
  const { isSuperAdmin, isDeanOrSuperAdmin } = useRoleFlags();
  const bulkCreateMutation = useBulkCreateUser();

  const [rows, setRows] = useState<CollaboratorRow[]>(INITIAL_ROWS);
  const [showFileImport, setShowFileImport] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const firstSelectTriggerRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset rows and state whenever dialog opens
  useEffect(() => {
    if (open) {
      const defaultRole =
        defaultCategory === "external" ? "REVIEWCENTER" : "TEACHER";
      setRows([{ id: "collab-row-1", email: "", role: defaultRole }]);
      setShowFileImport(false);
      setDragActive(false);

      // Auto-focus Row 1 select trigger on mount to match active focus ring state
      const timer = setTimeout(() => {
        firstSelectTriggerRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [open, defaultCategory]);

  const handleEmailChange = (id: string, value: string) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, email: value } : r)),
    );
  };

  const handleRoleChange = (id: string, role: string) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, role } : r)),
    );
  };

  const handleAddMember = () => {
    const newId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `collab-row-${rows.length + 1}`;

    const defaultRole =
      defaultCategory === "external" ? "REVIEWCENTER" : "TEACHER";

    setRows((prev) => [
      ...prev,
      {
        id: newId,
        email: "",
        role: defaultRole,
      },
    ]);
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => {
      if (prev.length <= 1) {
        const defaultRole =
          defaultCategory === "external" ? "REVIEWCENTER" : "TEACHER";
        return [{ id: prev[0].id, email: "", role: defaultRole }];
      }
      return prev.filter((r) => r.id !== id);
    });
  };

  // Check if at least one email field has text
  const hasAtLeastOneEmail = rows.some((r) => r.email.trim().length > 0);

  // Map UI role display string to system role enum with hierarchy protection
  const mapRoleToSystemRole = (uiRole: string) => {
    const r = uiRole.toUpperCase().trim();
    if (r === "REVIEWCENTER" || r === "EXTERNAL") return "REVIEWCENTER";
    if (r === "SUPERADMIN") return isSuperAdmin ? "SUPERADMIN" : "DEAN";
    if (r === "DEAN") return isSuperAdmin ? "DEAN" : "TEAMLEAD";
    if (r === "TEAMLEAD") return isDeanOrSuperAdmin ? "TEAMLEAD" : "TEACHER";
    return "TEACHER";
  };

  // Process spreadsheet file (from file input or drop event)
  const processFile = async (file: File) => {
    setIsUploadingFile(true);
    try {
      const fallbackRole =
        defaultCategory === "external" ? "REVIEWCENTER" : "TEACHER";
      const parsedRows = await parseInviteSpreadsheet(file, fallbackRole);
      if (parsedRows.length === 0) {
        showFeedback.warning("No valid emails found in the spreadsheet.");
        return;
      }

      const existingEmails = new Set(
        rows.map((r) => r.email.trim().toLowerCase()).filter(Boolean),
      );
      let addedCount = 0;
      const newItems: CollaboratorRow[] = [];

      for (const row of parsedRows) {
        const cleanEmail = row.email.toLowerCase();
        if (!existingEmails.has(cleanEmail)) {
          existingEmails.add(cleanEmail);
          const isRowExternal =
            row.role === "REVIEWCENTER" ||
            row.role === "EXTERNAL" ||
            Boolean(row.companyName);

          const parsedRole = row.role?.toUpperCase();
          const assignedRole = isRowExternal
            ? "REVIEWCENTER"
            : parsedRole &&
                ["SUPERADMIN", "DEAN", "TEAMLEAD", "TEACHER"].includes(
                  parsedRole,
                )
              ? parsedRole
              : "TEACHER";

          newItems.push({
            id:
              typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : `row-${cleanEmail}`,
            email: cleanEmail,
            role: assignedRole,
            companyName: row.companyName,
          });
          addedCount++;
        }
      }

      if (addedCount > 0) {
        setRows((prev) => {
          const populated = prev.filter((r) => r.email.trim().length > 0);
          return [...populated, ...newItems];
        });
        // Hide dropzone and return to iterative inputs with the extracted data populated
        setShowFileImport(false);
        showFeedback.success(
          `Extracted ${addedCount} collaborator(s) from spreadsheet. Review or adjust their details below before sending.`,
        );
      } else {
        showFeedback.info(
          "All emails from the uploaded file are already present.",
        );
        setShowFileImport(false);
      }
    } catch (err) {
      console.error("Spreadsheet upload error:", err);
      showFeedback.error("Failed to parse file. Please verify file columns.");
    } finally {
      setIsUploadingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processFile(file);
    }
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

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const toggleFileImport = () => {
    setShowFileImport((prev) => !prev);
  };

  const handleManualEntry = () => {
    setShowFileImport(false);
  };

  // Submit all invitations to backend
  const handleSendInvitations = async () => {
    const validRows = rows.filter((r) => r.email.trim().length > 0);
    if (validRows.length === 0) return;

    const payload = validRows.map((item) => ({
      email: item.email.trim().toLowerCase(),
      role: mapRoleToSystemRole(item.role),
      companyName:
        item.role === "REVIEWCENTER"
          ? item.companyName || `${item.email.split("@")[0]}'s Review Center`
          : undefined,
    }));

    try {
      const res = await bulkCreateMutation.mutateAsync(payload);
      const data = res?.data?.data || res?.data;
      const createdCount =
        data?.createdCount ?? data?.users?.length ?? validRows.length;

      showFeedback.success(
        `Successfully sent ${createdCount} collaborator invitation(s)! Credentials have been dispatched.`,
      );
      onClose();
      onSuccess?.();
    } catch (err: any) {
      console.error("Failed to send invitations:", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to send invitations. Please review entered email addresses.";
      showFeedback.error(msg);
    }
  };

  return {
    rows,
    showFileImport,
    toggleFileImport,
    handleManualEntry,
    dragActive,
    isUploadingFile,
    isPending: bulkCreateMutation.isPending,
    hasAtLeastOneEmail,
    isSuperAdmin,
    isDeanOrSuperAdmin,
    firstSelectTriggerRef,
    fileInputRef,
    handleEmailChange,
    handleRoleChange,
    handleAddMember,
    handleRemoveRow,
    handleFileUpload,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleSendInvitations,
  };
}
