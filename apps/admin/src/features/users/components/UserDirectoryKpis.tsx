import { Users, Building2, ShieldCheck, Activity, PowerOff } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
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

  const kpis = [
    {
      id: "total",
      title: isExternal ? "Partner Accounts" : "Internal Staff",
      value: displayTotal > 0 ? displayTotal : totalUsers,
      subtitle: isExternal
        ? "Review center partners"
        : "Faculty, leads & administrators",
      icon: isExternal ? Building2 : Users,
    },
    {
      id: "active",
      title: "Active Accounts",
      value: activeCount,
      subtitle: "Eligible for system authentication",
      icon: ShieldCheck,
    },
    {
      id: "online",
      title: "Online Now",
      value: onlineCount,
      subtitle: "Active within the last 5 minutes",
      icon: Activity,
    },
    {
      id: "deactivated",
      title: "Deactivated",
      value: deactivatedCount,
      subtitle: "Login credentials suspended",
      icon: PowerOff,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 w-full">
      {kpis.map((kpi) => {
        const IconComponent = kpi.icon;
        return (
          <Card
            key={kpi.id}
            size="sm"
            className="bg-card border border-border transition-colors hover:border-border/80"
          >
            <CardHeader className="flex items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground tracking-normal uppercase">
                {kpi.title}
              </CardTitle>
              <IconComponent className="size-4 text-muted-foreground stroke-[2]" aria-hidden="true" />
            </CardHeader>
            <CardContent className="pt-1">
              {isLoading ? (
                <Skeleton className="h-8 w-16 rounded" />
              ) : (
                <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums font-mono">
                  {kpi.value.toLocaleString()}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {kpi.subtitle}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
