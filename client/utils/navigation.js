import { ROUTES } from "./constants";

export const PRIMARY_MOBILE_NAV = [
  { label: "Home", href: ROUTES.DASHBOARD, icon: "home" },
  { label: "Explore", href: ROUTES.LIBRARY, icon: "openBook" },
  { label: "Play", href: ROUTES.ROOM_CREATE, icon: "trophy" },
];

export function getNavigationGroups(includePlatform = false) {
  return [
    {
      label: "Workspace",
      description: "Learn, create, and track your progress.",
      items: [
        { label: "Home", href: ROUTES.DASHBOARD, icon: "home" },
        { label: "Explore quizzes", href: ROUTES.LIBRARY, icon: "openBook" },
        { label: "My quizzes", href: ROUTES.CREATE, icon: "create" },
        { label: "Live rooms", href: ROUTES.ROOM_CREATE, icon: "trophy" },
        { label: "My progress", href: ROUTES.PERFORMANCE, icon: "performance" },
        { label: "Account", href: ROUTES.PROFILE, icon: "user" },
      ],
    },
    {
      label: "Community",
      items: [
        { label: "Announcements", href: ROUTES.ANNOUNCEMENTS, icon: "megaphone" },
        { label: "Leaderboard", href: ROUTES.LEADERBOARD, icon: "trophy" },
      ],
    },
    ...(includePlatform
      ? [{
          label: "Platform",
          items: [{ label: "Admin workspace", href: ROUTES.ADMIN, icon: "shield" }],
        }]
      : []),
  ];
}
