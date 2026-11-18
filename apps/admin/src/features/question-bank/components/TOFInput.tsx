import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle2 } from "lucide-react";

interface TrueOrFalseInputProps {
  tfCorrect: "True" | "False";
  setTfCorrect: (value: "True" | "False") => void;
}

const TOFOptions = [
  {
    value: "True",
    label: "True",
  },
  {
    value: "False",
    label: "False",
  },
] as const;

function TrueOrFalseInput({ tfCorrect, setTfCorrect }: TrueOrFalseInputProps) {
  return (
    <RadioGroup
      value={tfCorrect}
      onValueChange={(val) => setTfCorrect(val as "True" | "False")}
      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
    >
      {TOFOptions.map((option) => {
        const isSelected = tfCorrect === option.value;
        return (
          <Label
            key={option.value}
            htmlFor={`tof-${option.value}`}
            className={`flex items-center justify-between p-3 px-4 rounded-lg border text-left cursor-pointer transition-colors ${
              isSelected
                ? "bg-primary/10 border-primary text-primary font-bold shadow-2xs"
                : "bg-background border-border text-foreground hover:bg-muted font-medium"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <RadioGroupItem
                value={option.value}
                id={`tof-${option.value}`}
                className="size-4 border-2 border-border data-[state=checked]:border-primary data-[state=checked]:bg-primary text-primary-foreground cursor-pointer shrink-0"
              />
              <span className="text-xs">{option.label}</span>
            </div>
            {isSelected && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                <CheckCircle2 size={12} className="stroke-[2.5]" />
                Correct Key
              </span>
            )}
          </Label>
        );
      })}
    </RadioGroup>
  );
}

export default TrueOrFalseInput;