import Link from "next/link";
import { useRouter } from "next/router";
import { ROUTES } from "@/utils/constants";
import useAuthStore from "@/store/authStore";
import { Roles } from "@/utils/roles";
import { cn } from "@/utils/cn";

const NAV_ITEMS = [
  {
    label: "Overview",
    href: ROUTES.ADMIN,
    minRole: Roles.RESEARCHER,
  },
  {
    label: "Users",
    href: ROUTES.ADMIN_USERS,
    minRole: Roles.DEVELOPER,
  },
  {
    label: "Subjects",
    href: ROUTES.ADMIN_SUBJECTS,
    minRole: Roles.RESEARCHER,
  },
  {
    label: "Languages",
    href: ROUTES.ADMIN_LANGUAGES,
    minRole: Roles.RESEARCHER,
  },
  {
    label: "Settings",
    href: ROUTES.ADMIN_SETTINGS,
    minRole: Roles.DEVELOPER,
  },
  {
    label: "Reports",
    href: ROUTES.ADMIN_REPORTS,
    minRole: Roles.RESEARCHER,
  },
  {
    label: "Research",
    href: ROUTES.ADMIN_RESEARCH,
    minRole: Roles.RESEARCHER,
  },
];

const ROLE_HIERARCHY = [
  Roles.DEVELOPER,
  Roles.RESEARCHER,
  Roles.TEACHER,
  Roles.STUDENT,
];

function hasMinRole(highestRole, minRole) {
  const userIndex = ROLE_HIERARCHY.indexOf(highestRole);
  const minIndex = ROLE_HIERARCHY.indexOf(minRole);
  // Lower index = higher privilege.
  return userIndex !== -1 && userIndex <= minIndex;
}

export default function AdminNav({ className }) {
  const router = useRouter();
  const { highestRole } = useAuthStore();

  const visibleItems = NAV_ITEMS.filter((item) =>
    hasMinRole(highestRole, item.minRole)
  );

  return (
    <nav aria-label="Admin navigation" className={cn(className)}>
      <ul role="list" className="flex flex-wrap gap-1.5">
        {visibleItems.map((item) => {
          const isActive =
            item.href === ROUTES.ADMIN
              ? router.pathname === item.href
              : router.pathname.startsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-10 items-center rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] focus-visible:ring-offset-2",
                  isActive
                    ? "bg-[var(--color-brand)]/10 text-[var(--color-brand)]"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]",
                  ""
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}