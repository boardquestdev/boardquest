import { Link } from "react-router-dom";
import boardQuestIcon from "@/assets/baordquest-no-title.png";
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export interface SidebarBrandProps {
  logoUrl?: string;
  systemName?: string;
  portalTitle: string;
}

export function SidebarBrand({
  logoUrl,
  systemName = "BoardQuest",
  portalTitle,
}: SidebarBrandProps) {
  const currentLogo = logoUrl || boardQuestIcon;

  return (
    <SidebarHeader className="border-0 p-2">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            asChild
            className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
          >
            <Link to="/">
              <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-primary/10 text-primary shrink-0 ring-1 ring-primary/20">
                <img
                  src={currentLogo}
                  alt={systemName}
                  className="size-5 object-contain"
                />
              </div>
              <div className="grid flex-1 text-left text-xs leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-bold tracking-tight text-foreground">
                  {systemName}
                </span>
                <span className="truncate text-xs font-medium text-muted-foreground">
                  {portalTitle}
                </span>
              </div>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
  );
}

export default SidebarBrand;

