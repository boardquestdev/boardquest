import { type Location } from "react-router-dom";
import type { NavItemProps, NavContentProps } from "@/types/sidebarMenuItems";
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
} from "@/components/ui/sidebar";
import { SidebarItem } from "./sidebar-item";

export interface SidebarNavListProps {
  navItem: NavItemProps[];
  location: Location;
  authorsCount?: number;
  totalQuestions?: number;
  pendingRevisionCount?: number;
}

export function SidebarNavList({
  navItem,
  location,
  authorsCount = 0,
  totalQuestions = 0,
  pendingRevisionCount = 0,
}: SidebarNavListProps) {
  return (
    <SidebarContent className="px-2 py-2 gap-2">
      {navItem
        .filter((item: NavItemProps) => item.content && item.content.length > 0)
        .map((item: NavItemProps, index: number) => (
          <SidebarGroup key={index} className="px-0 py-0">
            <SidebarGroupLabel className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-wider px-2">
              {item.sideBarCategoryName}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {item.content.map(
                  (content: NavContentProps, contentIndex: number) => {
                    const isReviewItem =
                      content.path === "/question-bank/review-questions" ||
                      content.path === "/question-bank/review" ||
                      (content.subItems &&
                        content.subItems.some(
                          (s) =>
                            s.path === "/question-bank/review-questions" ||
                            s.path === "/question-bank/review",
                        ));

                    const isQuestionsItem =
                      content.path === "/question-bank" ||
                      content.path === "/question-bank/questions" ||
                      content.path === "/question-bank/my-questions" ||
                      content.path === "/question-bank/shared-library" ||
                      (content.subItems &&
                        content.subItems.some(
                          (s) =>
                            s.path === "/question-bank" ||
                            s.path === "/question-bank/questions" ||
                            s.path === "/question-bank/my-questions" ||
                            s.path === "/question-bank/shared-library",
                        ));

                    let itemBadge = content.badge;
                    let itemTooltip: string | undefined = undefined;

                    if (isReviewItem) {
                      itemBadge = authorsCount;
                      if (authorsCount > 0) {
                        itemTooltip = `Review Questions (${authorsCount} ${authorsCount === 1 ? "author" : "authors"} • ${totalQuestions} ${totalQuestions === 1 ? "question" : "questions"} pending)`;
                      }
                    } else if (isQuestionsItem) {
                      itemBadge = pendingRevisionCount;
                      if (pendingRevisionCount > 0) {
                        itemTooltip = `Questions (${pendingRevisionCount} ${pendingRevisionCount === 1 ? "question" : "questions"} pending revision)`;
                      }
                    }

                    return (
                      <SidebarItem
                        key={contentIndex}
                        content={content}
                        location={location}
                        badge={itemBadge}
                        badgeTooltip={itemTooltip}
                      />
                    );
                  },
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
    </SidebarContent>
  );
}

export default SidebarNavList;

