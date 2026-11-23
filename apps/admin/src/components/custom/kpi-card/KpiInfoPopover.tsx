import { Info } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface KpiInfoData {
  title: string;
  whatItIs: string;
  whatItsFor: string;
  whereItComesFrom: string;
}

interface KpiInfoPopoverProps {
  info: KpiInfoData;
  className?: string;
}

export function KpiInfoPopover({ info, className }: KpiInfoPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className={
            className ||
            "size-4 sm:size-4.5 rounded-full border border-border/80 text-muted-foreground/70 hover:text-primary hover:border-primary/50 hover:bg-primary/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          }
          aria-label={`About ${info.title}`}
          title={`Information about ${info.title}`}
        >
          <Info className="size-2.5 sm:size-3 stroke-[2.2]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        side="top"
        sideOffset={6}
        className="w-72 sm:w-80 p-3.5 space-y-3 bg-popover text-popover-foreground border border-border shadow-xl rounded-md z-50 animate-in fade-in-0 zoom-in-95 font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-border/60 pb-1.5">
          <h4 className="font-bold text-sm text-foreground tracking-tight">
            {info.title}
          </h4>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
            What it is
          </span>
          <p className="text-xs text-foreground/90 leading-relaxed">
            {info.whatItIs}
          </p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
            What it's for
          </span>
          <p className="text-xs text-foreground/90 leading-relaxed">
            {info.whatItsFor}
          </p>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
            Where it comes from
          </span>
          <p className="text-xs text-foreground/90 leading-relaxed">
            {info.whereItComesFrom}
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default KpiInfoPopover;
