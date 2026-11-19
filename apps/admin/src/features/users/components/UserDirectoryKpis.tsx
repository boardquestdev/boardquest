import { useNavigate } from "react-router-dom";
import { Users, Building2, ShieldCheck, Activity, PowerOff, MoreHorizontal, ExternalLink } from "lucide-react";
import {
  Card,
  CardHeader,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserMember } from "../types/types";
import { isUserOnline } from "../utils/userUtils";

interface UserDirectoryKpisProps {
  users: UserMember[];
  totalUsers: number;
  internalCount: number;
  externalCount: number;
  activeTab: "internal" | "external";
  isLoading: boolean;
}

export default function UserDirectoryKpis({
  users,
  totalUsers,
  internalCount,
  externalCount,
  activeTab,
  isLoading,
}: UserDirectoryKpisProps) {
  const navigate = useNavigate();
  const isExternal = activeTab === "external";
  const displayTotal = isExternal ? externalCount : internalCount;

  // Derive counts from current directory dataset
  const activeCount = users.filter(
    (u) => u.accountStatus === "ACTIVE" || u.accountStatus !== "DEACTIVATED"
  ).length;

  const onlineCount = users.filter((u) =>
    isUserOnline(u.lastActiveAt, u.isActive)
  ).length;

  const deactivatedCount = users.filter(
    (u) => u.accountStatus === "DEACTIVATED" || u.isActive === false
  ).length;

  const formatCount = (count: number) => {
    if (count >= 0 && count < 10) {
      return `0${count}`;
    }
    return count.toLocaleString();
  };

  const kpis = [
    {
      id: "total",
      title: isExternal ? "Partner Accounts" : "Internal Staff",
      value: displayTotal > 0 ? displayTotal : totalUsers,
      subtitle: isExternal
        ? "Review center partners"
        : "Faculty, leads & administrators",
      icon: isExternal ? Building2 : Users,
      link: "/user-management",
    },
    {
      id: "active",
      title: "Active Accounts",
      value: activeCount,
      subtitle: "Eligible for system authentication",
      icon: ShieldCheck,
      link: "/user-management",
    },
    {
      id: "online",
      title: "Online Now",
      value: onlineCount,
      subtitle: "Active within the last 5 minutes",
      icon: Activity,
      link: "/user-management",
    },
    {
      id: "deactivated",
      title: "Deactivated",
      value: deactivatedCount,
      subtitle: "Login credentials suspended",
      icon: PowerOff,
      link: "/user-management",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 font-sans">
      {kpis.map((card) => {
        const IconComponent = card.icon;

        return (
          <Card
            key={card.id}
            size="sm"
            onClick={() => card.link && navigate(card.link)}
            className="group relative hover:border-foreground/20 transition-colors cursor-pointer flex flex-col justify-between p-4"
          >
            {/* Top Row: Icon + Label + Quick Action Menu */}
            <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                  <IconComponent className="size-3.5 stroke-[2]" aria-hidden="true" />
                </div>
                <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                  {card.title}
                </CardDescription>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="text-muted-foreground/60 hover:text-foreground shrink-0 cursor-pointer"
                    aria-label={`Options for ${card.title}`}
                  >
                    <MoreHorizontal className="size-3.5" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenuItem
                    onClick={() => card.link && navigate(card.link)}
                    className="gap-2 text-xs cursor-pointer"
                  >
                    <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                    <span>View details</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>

            {/* Middle & Bottom Rows: Large Value and Contextual Subtitle */}
            <CardContent className="p-0 space-y-1">
              {isLoading ? (
                <Skeleton className="h-8 w-20 rounded" />
              ) : (
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
                  {formatCount(card.value)}
                </div>
              )}
              <p className="text-xs text-muted-foreground truncate leading-tight">
                {card.subtitle}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
