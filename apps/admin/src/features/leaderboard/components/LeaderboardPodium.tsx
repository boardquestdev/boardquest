import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/reui/badge";
import { Crown, Medal, Award, Flame } from "lucide-react";
import type { LeaderboardStudent } from "../types/types";

interface LeaderboardPodiumProps {
  top1?: LeaderboardStudent;
  top2?: LeaderboardStudent;
  top3?: LeaderboardStudent;
}

export default function LeaderboardPodium({
  top1,
  top2,
  top3,
}: LeaderboardPodiumProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
      {/* 2nd Place */}
      <Card className="border-slate-500/30 bg-slate-500/10 shadow-2xs relative overflow-hidden flex flex-col justify-between order-2 md:order-1 rounded-md">
        <div className="absolute top-0 right-0 p-3 opacity-20 pointer-events-none">
          <Medal className="size-20 text-slate-400" aria-hidden="true" />
        </div>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="font-bold px-2 py-0.5 text-[10px] gap-1">
              🥈 2ND PLACE
            </Badge>
            <span className="text-[11px] font-semibold text-muted-foreground">
              Lvl {top2?.level} Candidate
            </span>
          </div>

          <div>
            <h3 className="text-sm font-bold text-foreground truncate" title={top2?.name}>
              {top2?.name}
            </h3>
            <p className="text-[11px] text-muted-foreground truncate" title={top2?.email}>
              {top2?.email}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/40 text-xs">
            <div>
              <span className="text-muted-foreground block text-[9.5px] uppercase font-bold">
                Total XP
              </span>
              <span className="text-sm font-extrabold text-slate-300 tabular-nums">
                {top2?.totalXP.toLocaleString()} XP
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[9.5px] uppercase font-bold">
                Accuracy
              </span>
              <span className="text-sm font-extrabold text-emerald-400 tabular-nums">
                {top2?.accuracy}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 1st Place Champion */}
      <Card className="border-amber-500/40 bg-amber-500/15 shadow-2xs relative overflow-hidden flex flex-col justify-between order-1 md:order-2 ring-1 ring-amber-500/30 rounded-md">
        <div className="absolute top-0 right-0 p-3 opacity-25 pointer-events-none">
          <Crown className="size-22 text-amber-400" aria-hidden="true" />
        </div>
        <CardContent className="p-4.5 space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="warning-light" className="font-bold px-2.5 py-0.5 text-[10.5px] gap-1 shadow-2xs">
              <Crown className="size-3 fill-amber-500 text-amber-500" aria-hidden="true" /> 1ST PLACE CHAMPION
            </Badge>
            <span className="text-xs font-bold text-amber-500">
              Lvl {top1?.level} Master
            </span>
          </div>

          <div>
            <h3 className="text-base font-black text-foreground truncate" title={top1?.name}>
              {top1?.name}
            </h3>
            <p className="text-[11px] text-muted-foreground truncate" title={top1?.email}>
              {top1?.email}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-amber-500/20 text-xs">
            <div>
              <span className="text-muted-foreground block text-[9.5px] uppercase font-bold">
                Total XP
              </span>
              <span className="text-sm font-black text-amber-400 tabular-nums">
                {top1?.totalXP.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[9.5px] uppercase font-bold">
                Accuracy
              </span>
              <span className="text-sm font-black text-emerald-400 tabular-nums">
                {top1?.accuracy}%
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[9.5px] uppercase font-bold">
                Streak
              </span>
              <span className="text-sm font-black text-orange-400 flex items-center gap-0.5 tabular-nums">
                <Flame className="size-3.5 fill-orange-400" aria-hidden="true" /> {top1?.streak}d
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3rd Place */}
      <Card className="border-orange-500/30 bg-orange-500/10 shadow-2xs relative overflow-hidden flex flex-col justify-between order-3 rounded-md">
        <div className="absolute top-0 right-0 p-3 opacity-20 pointer-events-none">
          <Award className="size-20 text-orange-400" aria-hidden="true" />
        </div>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="border-orange-500/30 text-orange-400 font-bold px-2 py-0.5 text-[10px] gap-1">
              🥉 3RD PLACE
            </Badge>
            <span className="text-[11px] font-semibold text-muted-foreground">
              Lvl {top3?.level} Candidate
            </span>
          </div>

          <div>
            <h3 className="text-sm font-bold text-foreground truncate" title={top3?.name}>
              {top3?.name}
            </h3>
            <p className="text-[11px] text-muted-foreground truncate" title={top3?.email}>
              {top3?.email}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/40 text-xs">
            <div>
              <span className="text-muted-foreground block text-[9.5px] uppercase font-bold">
                Total XP
              </span>
              <span className="text-sm font-extrabold text-orange-400 tabular-nums">
                {top3?.totalXP.toLocaleString()} XP
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[9.5px] uppercase font-bold">
                Accuracy
              </span>
              <span className="text-sm font-extrabold text-emerald-400 tabular-nums">
                {top3?.accuracy}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
