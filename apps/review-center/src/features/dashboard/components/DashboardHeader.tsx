import { useReviewCenterAuth } from "@/hooks/useReviewCenterAuth";

export function DashboardHeader() {
  const { user } = useReviewCenterAuth();

  return (
    <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">
          Welcome back, {user?.name || "Representative"}!
        </h1>
      </div>
    </div>
  );
}

export default DashboardHeader;
