import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BadgeUnlockCriteriaSectionProps {
  triggerRule?: {
    type: string;
    threshold: number;
  };
  isActive?: boolean;
  onUpdateTriggerRule: (triggerRule: { type: string; threshold: number }) => void;
  onToggleActive: (isActive: boolean) => void;
}

export default function BadgeUnlockCriteriaSection({
  triggerRule = { type: "accuracy", threshold: 80 },
  isActive = true,
  onUpdateTriggerRule,
  onToggleActive,
}: BadgeUnlockCriteriaSectionProps) {
  return (
    <section className="px-5 sm:px-6 py-5 space-y-4 text-xs">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Automatic Unlock Criteria
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="trigger-type" className="text-xs font-medium text-foreground">
            Condition Trigger
          </Label>
          <Select
            value={triggerRule.type || "accuracy"}
            onValueChange={(val: string) =>
              onUpdateTriggerRule({
                ...triggerRule,
                type: val,
              })
            }
          >
            <SelectTrigger
              id="trigger-type"
              className="h-9 w-full text-xs font-medium"
            >
              <SelectValue placeholder="Condition" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="accuracy" className="text-xs">
                Min Accuracy (% Score)
              </SelectItem>
              <SelectItem value="streak" className="text-xs">
                Min Study Streak (Days)
              </SelectItem>
              <SelectItem value="level" className="text-xs">
                Min Candidate Level
              </SelectItem>
              <SelectItem value="score" className="text-xs">
                Min Exam Score (%)
              </SelectItem>
              <SelectItem value="mastery" className="text-xs">
                Subject Mastery Proficiency (%)
              </SelectItem>
              <SelectItem value="xp" className="text-xs">
                Total Accumulated XP
              </SelectItem>
              <SelectItem value="questions" className="text-xs">
                Total Questions Solved
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="trigger-threshold" className="text-xs font-medium text-foreground">
            Threshold Value
          </Label>
          <Input
            id="trigger-threshold"
            type="number"
            placeholder="Threshold value"
            value={triggerRule.threshold ?? 80}
            onChange={(e) =>
              onUpdateTriggerRule({
                ...triggerRule,
                threshold: Number(e.target.value),
              })
            }
            className="h-9 text-xs md:text-xs font-medium tabular-nums"
          />
        </div>
      </div>

      {/* Activation Switch */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="space-y-0.5">
          <Label
            htmlFor="badge-active-toggle"
            className="text-xs font-medium text-foreground cursor-pointer"
          >
            Active in Production
          </Label>
          <p className="text-xs text-muted-foreground">
            When enabled, aspirants can earn and unlock this badge automatically.
          </p>
        </div>
        <Switch
          id="badge-active-toggle"
          checked={isActive}
          onCheckedChange={onToggleActive}
        />
      </div>
    </section>
  );
}
