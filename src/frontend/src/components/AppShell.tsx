import { useLocation, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  ChevronLeft,
  LayoutDashboard,
  Search,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import type { UserProfile } from "../backend.d";

const NAV_ITEMS = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/search", label: "Search", icon: Search },
  { path: "/profile", label: "Profile", icon: User },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/search": "Search",
  "/profile": "Profile",
  "/admin": "Admin Panel",
  "/setup": "Edit Profile",
};

interface AppShellProps {
  profile: UserProfile;
  children: React.ReactNode;
}

export default function AppShell({ profile, children }: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;

  const isSubjectPage = pathname.startsWith("/subject/");
  const title = isSubjectPage
    ? "Subject Detail"
    : (PAGE_TITLES[pathname] ?? "UniStudy");

  const initials = profile.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className="app-shell flex flex-col min-h-dvh"
      style={{ background: "oklch(0.07 0.025 240)" }}
    >
      {/* Top bar */}
      <header
        className="flex items-center justify-between px-5 py-4 flex-shrink-0"
        style={{
          background: "oklch(0.09 0.03 240)",
          borderBottom: "1px solid oklch(0.22 0.055 240)",
        }}
      >
        <div className="flex items-center gap-3">
          {isSubjectPage && (
            <button
              type="button"
              onClick={() => navigate({ to: "/dashboard" })}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-muted"
              style={{ color: "oklch(0.73 0.03 220)" }}
              data-ocid="nav.button"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {!isSubjectPage && (
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: "oklch(0.62 0.19 250 / 0.15)" }}
              >
                <BookOpen
                  className="w-4 h-4"
                  style={{ color: "oklch(0.62 0.19 250)" }}
                />
              </div>
              <span className="text-sm font-bold text-white">UniStudy</span>
            </div>
          )}
          <span
            className="text-sm font-semibold"
            style={{ color: isSubjectPage ? "white" : "oklch(0.73 0.03 220)" }}
          >
            {isSubjectPage ? title : ""}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ color: "oklch(0.73 0.03 220)" }}
          >
            <Bell className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate({ to: "/profile" })}
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.62 0.19 250), oklch(0.55 0.22 280))",
            }}
            data-ocid="nav.link"
          >
            {initials}
          </button>
        </div>
      </header>

      {/* Page content */}
      <div className="flex-1 flex flex-col overflow-hidden">{children}</div>

      {/* Bottom nav */}
      <nav
        className="flex-shrink-0 flex items-center justify-around px-4 py-2"
        style={{
          background: "oklch(0.09 0.03 240)",
          borderTop: "1px solid oklch(0.22 0.055 240)",
          paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))",
        }}
        data-ocid="nav.panel"
      >
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const isActive =
            pathname === path || (path === "/dashboard" && isSubjectPage);
          return (
            <button
              type="button"
              key={path}
              onClick={() => navigate({ to: path })}
              className="flex flex-col items-center gap-1 px-5 py-1.5 rounded-xl transition-colors"
              style={{
                background: isActive
                  ? "oklch(0.62 0.19 250 / 0.12)"
                  : "transparent",
              }}
              data-ocid={`nav.${label.toLowerCase()}.link`}
            >
              <motion.div
                animate={{
                  scale: isActive ? 1.1 : 1,
                  y: isActive ? -1 : 0,
                }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                <Icon
                  className="w-5 h-5"
                  style={{
                    color: isActive
                      ? "oklch(0.62 0.19 250)"
                      : "oklch(0.55 0.04 240)",
                  }}
                />
              </motion.div>
              <span
                className="text-[10px] font-medium"
                style={{
                  color: isActive
                    ? "oklch(0.62 0.19 250)"
                    : "oklch(0.55 0.04 240)",
                }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
