import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/reui/badge";
import { TableRow, TableCell } from "@/components/ui/table";
import { Zap, Flame, ArrowUpRight, ArrowDownRight, Minus, Crown } from "lucide-react";
import type { LeaderboardStudent } from "../types/types";

interface LeaderboardTableRowProps {
  student: LeaderboardStudent;
  rank?: number;
}

export default function LeaderboardTableRow({ student, rank }: LeaderboardTableRowProps) {
  const displayRank = rank ?? student.rank;
  const isTop3 = displayRank <= 3;

  return (
    <TableRow
      className={`hover:bg-muted/30 transition-colors border-b border-foreground/10 last:border-b-0 ${
        isTop3 ? "bg-muted/10" : ""
      }`}
    >
      <TableCell className="py-2.5 px-4 text-center">
        {displayRank === 1 && (
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold text-[11px] gap-1">
            <Crown className="size-3 fill-amber-500 text-amber-500" aria-hidden="true" /> #1
          </span>
        )}
        {displayRank === 2 && (
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-slate-500/20 text-slate-600 dark:text-slate-300 border border-slate-500/30 font-bold text-[11px] gap-0.5">
            🥈 #2
          </span>
        )}
        {displayRank === 3 && (
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-500/30 font-bold text-[11px] gap-0.5">
            🥉 #3
          </span>
        )}
        {displayRank > 3 && (
          <span className="font-extrabold text-muted-foreground text-xs font-mono">
            #{displayRank}
          </span>
        )}
      </TableCell>

      <TableCell className="py-2.5 px-4">
        <div className="flex items-center gap-2.5">
          <Avatar className="size-7 border border-primary/20 bg-primary/10 text-primary shrink-0">
            <AvatarFallback className="font-bold text-[10px] bg-primary/10 text-primary uppercase">
              {student.name.slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="font-semibold text-foreground text-xs truncate max-w-[170px]" title={student.name}>
              {student.name}
            </span>
            <span className="text-[10px] text-muted-foreground truncate max-w-[170px]" title={student.email}>
              {student.email}
            </span>
          </div>
        </div>
      </TableCell>

      <TableCell className="py-2.5 px-4">
        <Badge
          variant="secondary"
          className="gap-1 px-2 py-0.5 text-[10px] font-semibold"
        >
          <Zap className="size-3 fill-amber-500 text-amber-500" aria-hidden="true" />
          Lvl {student.level}
        </Badge>
      </TableCell>

      <TableCell className="py-2.5 px-4 font-bold text-foreground text-xs tabular-nums">
        {student.totalXP.toLocaleString()} XP
      </TableCell>

      <TableCell className="py-2.5 px-4">
        <span
          className={`font-semibold text-xs tabular-nums ${
            student.accuracy >= 85
              ? "text-emerald-600 dark:text-emerald-400"
              : student.accuracy >= 60
              ? "text-foreground"
              : "text-destructive"
          }`}
        >
          {student.accuracy}%
        </span>
      </TableCell>

      <TableCell className="py-2.5 px-4">
        <span className="inline-flex items-center gap-1 font-semibold text-xs text-orange-600 dark:text-orange-400 tabular-nums">
          <Flame className="size-3.5 fill-orange-500 text-orange-500" aria-hidden="true" />
          {student.streak} Days
        </span>
      </TableCell>

      <TableCell className="py-2.5 px-4 text-xs font-medium text-muted-foreground">
        {student.topSubject}
      </TableCell>

      <TableCell className="py-2.5 px-4 text-right">
        {student.rankChange > 0 ? (
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            <ArrowUpRight className="size-3.5" aria-hidden="true" /> +{student.rankChange}
          </span>
        ) : student.rankChange < 0 ? (
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-destructive tabular-nums">
            <ArrowDownRight className="size-3.5" aria-hidden="true" /> {student.rankChange}
          </span>
        ) : (
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-muted-foreground tabular-nums">
            <Minus className="size-3" aria-hidden="true" /> 0
          </span>
        )}
      </TableCell>
    </TableRow>
  );
}
