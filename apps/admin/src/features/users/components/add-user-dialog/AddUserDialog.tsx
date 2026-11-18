import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { AddUserDialogProps } from "./types";
import { useAddUserDialog } from "./useAddUserDialog";
import { AddUserDialogHeader } from "./AddUserDialogHeader";
import { AddUserFileImportDropzone } from "./AddUserFileImportDropzone";
import { AddUserCollaboratorRowsList } from "./AddUserCollaboratorRowsList";
import { AddUserDialogFooter } from "./AddUserDialogFooter";

export function AddUserDialog({
  open,
  onClose,
  defaultCategory = "internal",
  onSuccess,
}: AddUserDialogProps) {
  const {
    rows,
    showFileImport,
    toggleFileImport,
    handleManualEntry,
    dragActive,
    isUploadingFile,
    isPending,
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
  } = useAddUserDialog({
    open,
    onClose,
    defaultCategory,
    onSuccess,
  });

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        overlayClassName="bg-black/40 backdrop-blur-sm dark:bg-black/60"
        showCloseButton={false}
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 max-w-3xl lg:max-w-[840px] w-[95vw] rounded-2xl bg-card text-card-foreground border border-border shadow-2xl gap-0 outline-none max-h-[90vh] overflow-y-auto"
      >
        <AddUserDialogHeader
          showFileImport={showFileImport}
          onToggleFileImport={toggleFileImport}
          onClose={onClose}
        />

        {showFileImport ? (
          <AddUserFileImportDropzone
            dragActive={dragActive}
            isUploadingFile={isUploadingFile}
            defaultCategory={defaultCategory}
            fileInputRef={fileInputRef}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onFileUpload={handleFileUpload}
          />
        ) : (
          <AddUserCollaboratorRowsList
            rows={rows}
            isSuperAdmin={isSuperAdmin}
            isDeanOrSuperAdmin={isDeanOrSuperAdmin}
            firstSelectTriggerRef={firstSelectTriggerRef}
            onEmailChange={handleEmailChange}
            onRoleChange={handleRoleChange}
            onRemoveRow={handleRemoveRow}
            onAddMember={handleAddMember}
          />
        )}

        <AddUserDialogFooter
          showFileImport={showFileImport}
          isPending={isPending}
          hasAtLeastOneEmail={hasAtLeastOneEmail}
          onClose={onClose}
          onManualEntry={handleManualEntry}
          onSendInvitations={handleSendInvitations}
        />
      </DialogContent>
    </Dialog>
  );
}

export default AddUserDialog;
