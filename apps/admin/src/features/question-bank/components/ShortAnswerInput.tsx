import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { KeyRound } from "lucide-react";
import { FormattedText } from "@/components/common/FormattedText";

interface ShortAnswerInputProps {
  saCorrectAnswer: string;
  setSaCorrectAnswer: (value: string) => void;
}

function ShortAnswerInput({ saCorrectAnswer, setSaCorrectAnswer }: ShortAnswerInputProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <Label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
        <KeyRound size={13} className="text-primary" />
        <span>Expected Correct Answer Key</span>
      </Label>
      <Textarea
        placeholder="Type the exact expected answer text (supports *italic* and **bold**)..."
        value={saCorrectAnswer}
        onChange={(e) => setSaCorrectAnswer(e.target.value)}
        rows={2}
        className="min-h-[72px] bg-background border-border rounded-md focus-visible:ring-1 focus-visible:ring-primary text-xs flex-1 resize-y leading-relaxed"
      />
      {saCorrectAnswer.includes("*") && (
        <div className="text-xs text-muted-foreground px-1 truncate flex items-center gap-1.5">
          <span className="font-semibold text-[9px] uppercase tracking-wider text-muted-foreground/70">Formatted Key Preview:</span>
          <FormattedText text={saCorrectAnswer} className="text-foreground font-semibold" />
        </div>
      )}
    </div>
  );
}

export default ShortAnswerInput;