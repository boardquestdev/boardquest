import { useState, useEffect } from "react";
import { useSearchParams, useLocation } from "react-router-dom";
import { Award, Crown } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/reui/badge";
import { cn } from "@/lib/utils";
import { useGameBadges, useGameRanks } from "../api/useGameManagement";
import { BadgesManagementTab } from "../components/BadgesManagementTab";
import { RanksManagementTab } from "../components/RanksManagementTab";
import GameManagementHeader from "../components/GameManagementHeader";

interface GameManagementPageProps {
  embedded?: boolean;
}

export function GameManagementPage({
  embedded = false,
}: GameManagementPageProps = {}) {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isRanksRoute = location.pathname.includes("rank");

  const gameTabParam =
    searchParams.get("gameTab") ||
    searchParams.get("subTab") ||
    (!location.pathname.includes("settings") ? searchParams.get("tab") : null);

  const initialTab =
    gameTabParam === "ranks" || isRanksRoute ? "ranks" : "badges";

  const [activeTab, setActiveTab] = useState<"badges" | "ranks">(initialTab);
  const [badgeCreateNonce, setBadgeCreateNonce] = useState(0);
  const [rankCreateNonce, setRankCreateNonce] = useState(0);

  const { data: allBadges = [] } = useGameBadges();
  const { data: allRanks = [] } = useGameRanks();

  useEffect(() => {
    const p =
      searchParams.get("gameTab") ||
      searchParams.get("subTab") ||
      (!location.pathname.includes("settings")
        ? searchParams.get("tab")
        : null);

    if (p === "ranks" || location.pathname.includes("rank")) {
      setActiveTab("ranks");
    } else if (p === "badges") {
      setActiveTab("badges");
    }
  }, [searchParams, location.pathname]);

  const handleTabChange = (tab: "badges" | "ranks") => {
    setActiveTab(tab);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (location.pathname.includes("settings")) {
        next.set("gameTab", tab);
      } else {
        next.set("tab", tab);
      }
      return next;
    });
  };

  const handleHeaderAddClick = () => {
    if (activeTab === "ranks") {
      setRankCreateNonce((n) => n + 1);
    } else {
      setBadgeCreateNonce((n) => n + 1);
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-6 w-full min-h-full font-sans bg-background text-foreground pb-12",
        embedded ? "p-0 pb-6" : "p-4 md:p-6"
      )}
    >
      {/* Page Header */}
      <GameManagementHeader
        activeTab={activeTab}
        onAddClick={handleHeaderAddClick}
      />

      {/* Directory Surface */}
      <div className="flex flex-col gap-3">
        {/* ReUI Underline Navigation Tabs */}
        <div className="flex items-center justify-between">
          <Tabs
            value={activeTab}
            onValueChange={(val) => handleTabChange(val as "badges" | "ranks")}
          >
            <TabsList variant="line" className="h-9">
              <TabsTrigger
                value="badges"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Award className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Badges Catalog</span>
                <Badge variant="secondary">{allBadges.length}</Badge>
              </TabsTrigger>
              <TabsTrigger
                value="ranks"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Crown className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Aspirant Ranks</span>
                <Badge variant="secondary">{allRanks.length}</Badge>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Active Tab Frame */}
        {activeTab === "badges" && (
          <BadgesManagementTab createTrigger={badgeCreateNonce} />
        )}
        {activeTab === "ranks" && (
          <RanksManagementTab createTrigger={rankCreateNonce} />
        )}
      </div>
    </div>
  );
}

export default GameManagementPage;
