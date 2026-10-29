import React from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuestionBackButtonProps {
  from?: string | null;
  onBack: () => void;
}

export function QuestionBackButton({ from, onBack }: QuestionBackButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onBack}
      className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors cursor-pointer w-fit group h-auto p-0 hover:bg-transparent"
    >
      <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
      <span>Back</span>
    </Button>
  );
}

export default QuestionBackButton;
