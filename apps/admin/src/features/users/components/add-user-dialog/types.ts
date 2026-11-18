import type React from "react";

export interface CollaboratorRow {
  id: string;
  email: string;
  role: string;
  companyName?: string;
}

export interface AddUserDialogProps {
  open: boolean;
  onClose: () => void;
  defaultCategory?: "internal" | "external";
  onSuccess?: () => void;
}

export interface AddUserDialogHeaderProps {
  showFileImport: boolean;
  onToggleFileImport: () => void;
  onClose: () => void;
}

export interface AddUserFileImportDropzoneProps {
  dragActive: boolean;
  isUploadingFile: boolean;
  defaultCategory: "internal" | "external";
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export interface AddUserCollaboratorRowProps {
  row: CollaboratorRow;
  index: number;
  isSuperAdmin: boolean;
  isDeanOrSuperAdmin: boolean;
  firstSelectTriggerRef?: React.RefObject<HTMLButtonElement | null>;
  onEmailChange: (id: string, value: string) => void;
  onRoleChange: (id: string, role: string) => void;
  onRemoveRow: (id: string) => void;
}

export interface AddUserCollaboratorRowsListProps {
  rows: CollaboratorRow[];
  isSuperAdmin: boolean;
  isDeanOrSuperAdmin: boolean;
  firstSelectTriggerRef: React.RefObject<HTMLButtonElement | null>;
  onEmailChange: (id: string, value: string) => void;
  onRoleChange: (id: string, role: string) => void;
  onRemoveRow: (id: string) => void;
  onAddMember: () => void;
}

export interface AddUserDialogFooterProps {
  showFileImport: boolean;
  isPending: boolean;
  hasAtLeastOneEmail: boolean;
  onClose: () => void;
  onManualEntry: () => void;
  onSendInvitations: () => void;
}
