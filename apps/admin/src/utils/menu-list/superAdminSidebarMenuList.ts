import type { NavItemProps } from "../../types/sidebarMenuItems";

export const superAdminNavItem: NavItemProps[] = [
  {
    sideBarCategoryName: "OVERVIEW",
    content: [
      {
        title: "Dashboard",
        path: "/",
        icon: "LayoutDashboard",
      },
    ],
  },
  {
    sideBarCategoryName: "LEARNING MANAGEMENT",
    content: [
      {
        title: "Subject",
        path: "/subject-management",
        icon: "BookMarked",
      },
      {
        title: "Review Center",
        path: "/review-center",
        icon: "BookOpen",
      },
      {
        title: "Calendar",
        path: "/calendar-management",
        icon: "Calendar",
      },
    ],
  },
  {
    sideBarCategoryName: "QUESTION BANK",
    content: [
      {
        title: "Encoding Tracker",
        path: "/question-bank/encoding-tracker",
        icon: "ClipboardCheck",
      },
      {
        title: "All Questions",
        path: "/question-bank",
        icon: "FileQuestion",
      },
      {
        title: "Review Questions",
        path: "/question-bank/review-questions",
        icon: "CheckSquare",
      },
    ],
  },
  {
    sideBarCategoryName: "STUDENT MANAGEMENT",
    content: [
      {
        title: "Students",
        path: "/student-management",
        icon: "GraduationCap",
      },
      {
        title: "Leaderboards",
        path: "/leaderboards",
        icon: "Trophy",
      },
    ],
  },
  {
    sideBarCategoryName: "SYSTEM & AUDIT",
    content: [
      {
        title: "Logs Management",
        path: "/logs-management",
        icon: "ScrollText",
      },
      {
        title: "Settings",
        path: "/settings",
        icon: "Settings",
        subItems: [
          {
            title: "General",
            path: "/settings",
          },
          {
            title: "Users",
            path: "/settings?tab=users",
          },
          {
            title: "Add Subject",
            path: "/settings?tab=add-subject",
          },
          {
            title: "Add Student",
            path: "/settings?tab=add-student",
          },
          {
            title: "Game Management",
            path: "/settings?tab=game-management",
          },
        ],
      },
    ],
  },
];
