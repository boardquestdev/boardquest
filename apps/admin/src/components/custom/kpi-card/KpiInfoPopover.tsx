import { useSyncExternalStore } from "react";
import { Info } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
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

// Global active popover coordinator: ensures opening any popover closes all other open popovers
let activePopoverId: string | null = null;
const listeners = new Set<() => void>();

function setActivePopoverId(id: string | null) {
  if (activePopoverId === id) return;
  activePopoverId = id;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return activePopoverId;
}

export function KpiInfoPopover({ info, className }: KpiInfoPopoverProps) {
  const activeId = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const id = info.title;
  const isOpen = activeId === id;

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setActivePopoverId(id);
    } else if (activeId === id) {
      setActivePopoverId(null);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenChange(!isOpen);
          }}
          className={
            className ||
            "size-4 rounded-full border border-border/80 text-muted-foreground/70 hover:text-foreground hover:border-foreground/30 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          }
          aria-label={`Information about ${info.title}`}
          title={`Information about ${info.title}`}
        >
          <Info className="size-2.5 stroke-[2.2]" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        side="top"
        sideOffset={6}
        className="w-80 p-3.5 gap-3 font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        <PopoverHeader className="border-b border-border/60 pb-2">
          <PopoverTitle className="text-sm font-semibold text-foreground tracking-tight flex items-center gap-2">
            <Info className="size-3.5 text-primary" aria-hidden="true" />
            <span>{info.title}</span>
          </PopoverTitle>
        </PopoverHeader>

        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              What it is
            </span>
            <p className="text-xs text-foreground leading-relaxed">
              {info.whatItIs}
            </p>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              What it's for
            </span>
            <p className="text-xs text-foreground leading-relaxed">
              {info.whatItsFor}
            </p>
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Where it comes from
            </span>
            <p className="text-xs text-foreground leading-relaxed">
              {info.whereItComesFrom}
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default KpiInfoPopover;
