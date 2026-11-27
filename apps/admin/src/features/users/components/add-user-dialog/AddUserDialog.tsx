import React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent } from "@/components/ui/sheet";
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
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:sm:max-w-xl sm:max-w-xl flex flex-col gap-0 p-0 overflow-hidden bg-background text-foreground"
      >
        <AddUserDialogHeader
          showFileImport={showFileImport}
          onToggleFileImport={toggleFileImport}
          onClose={onClose}
        />

        <ScrollArea className="flex-1 min-h-0 bg-background">
          <div className="flex flex-col gap-4 p-4 sm:p-5">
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
          </div>
        </ScrollArea>

        <AddUserDialogFooter
          showFileImport={showFileImport}
          isPending={isPending}
          hasAtLeastOneEmail={hasAtLeastOneEmail}
          onClose={onClose}
          onManualEntry={handleManualEntry}
          onSendInvitations={handleSendInvitations}
        />
      </SheetContent>
    </Sheet>
  );
}

export default AddUserDialog;
