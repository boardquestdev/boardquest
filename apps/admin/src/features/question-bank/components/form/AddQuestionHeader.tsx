import React from "react";
import { ArrowLeft, PlusCircle, FileSpreadsheet } from "lucide-react";
import { StandardNavTabs } from "@/components/custom/tabs";
import { Button } from "@/components/ui/button";

interface AddQuestionHeaderProps {
  activeTab: "individual" | "bulk";
  onTabChange: (tab: "individual" | "bulk") => void;
  isEditMode?: boolean;
  onBack: () => void;
}

export function AddQuestionHeader({
  activeTab,
  onTabChange,
  isEditMode = false,
  onBack,
}: AddQuestionHeaderProps) {
  return (
    <div className="flex flex-col gap-2.5 pb-2 border-b border-border/80 w-full">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors group cursor-pointer h-7 px-2 rounded-lg hover:bg-muted"
        >
          <ArrowLeft
            size={13}
            className="group-hover:-translate-x-0.5 transition-transform"
          />
          <span>Back to Question Bank</span>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-foreground tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-primary/10 text-primary rounded-lg border border-primary/20 shrink-0">
              {activeTab === "individual" ? (
                <PlusCircle size={16} className="stroke-[2.5]" />
              ) : (
                <FileSpreadsheet size={16} className="stroke-[2.5]" />
              )}
            </div>
            <span>
              {activeTab === "individual"
                ? isEditMode
                  ? "Edit Assessment Item"
                  : "Add Question"
                : "Bulk Import Questions"}
            </span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 pl-8 sm:pl-9">
            {activeTab === "individual"
              ? "Formulate evaluation questions linked to subject benchmarks, cognitive levels, and clinical competencies."
              : "Batch upload multiple exam questions via CSV file spreadsheet."}
          </p>
        </div>

        {/* Segmented Pill Tabs */}
        {!isEditMode && (
          <div className="shrink-0 sm:ml-auto">
            <StandardNavTabs
              variant="pills"
              tabs={[
                { id: "individual", label: "Individual Item", icon: PlusCircle },
                { id: "bulk", label: "Bulk Import", icon: FileSpreadsheet },
              ]}
              activeTab={activeTab}
              onTabChange={onTabChange}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default AddQuestionHeader;
