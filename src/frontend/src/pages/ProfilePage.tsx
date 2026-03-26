import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Calendar,
  Edit3,
  GraduationCap,
  LogOut,
  Moon,
  Shield,
  Sun,
  UserCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile, useIsAdmin } from "../hooks/useQueries";

const YEAR_LABELS: Record<number, string> = {
  1: "1st Year",
  2: "2nd Year",
  3: "3rd Year",
  4: "4th Year",
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const { clear } = useInternetIdentity();
  const { data: profile } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsAdmin();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: "/login" });
    toast.success("Logged out successfully");
  };

  if (!profile) return null;

  const initials = profile.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <main
      className="flex-1 pb-24 overflow-y-auto px-5 pt-4"
      data-ocid="profile.page"
    >
      {/* Avatar + name */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-4 py-6"
      >
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.62 0.19 250), oklch(0.55 0.22 280))",
          }}
        >
          {initials}
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-white">{profile.fullName}</h2>
          <p
            className="text-sm mt-0.5"
            style={{ color: "oklch(0.73 0.03 220)" }}
          >
            {YEAR_LABELS[profile.year]} &bull; Semester {profile.semester}
          </p>
        </div>
      </motion.div>

      {/* Info cards */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="rounded-2xl overflow-hidden mb-4"
        style={{
          background: "oklch(0.13 0.045 240)",
          border: "1px solid oklch(0.22 0.055 240)",
        }}
      >
        {[
          {
            icon: GraduationCap,
            label: "Academic Year",
            value: YEAR_LABELS[profile.year] ?? `Year ${profile.year}`,
          },
          {
            icon: Calendar,
            label: "Semester",
            value: `Semester ${profile.semester}`,
          },
          {
            icon: BookOpen,
            label: "Academic Session",
            value: "2024–2025",
          },
        ].map(({ icon: Icon, label, value }, i) => (
          <div key={label}>
            <div className="px-4 py-3.5 flex items-center gap-3">
              <Icon
                className="w-5 h-5 flex-shrink-0"
                style={{ color: "oklch(0.62 0.19 250)" }}
              />
              <div className="flex-1">
                <div
                  className="text-xs"
                  style={{ color: "oklch(0.60 0.03 220)" }}
                >
                  {label}
                </div>
                <div className="text-sm font-semibold text-white">{value}</div>
              </div>
            </div>
            {i < 2 && (
              <div
                className="mx-4"
                style={{ height: "1px", background: "oklch(0.22 0.055 240)" }}
              />
            )}
          </div>
        ))}
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex flex-col gap-3"
      >
        <Button
          variant="outline"
          onClick={() => navigate({ to: "/setup" })}
          className="w-full h-11 justify-start gap-3 text-foreground border-border"
          data-ocid="profile.edit_button"
        >
          <Edit3 className="w-4 h-4" />
          Edit Profile
        </Button>

        <Button
          variant="outline"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="w-full h-11 justify-start gap-3 text-foreground border-border"
          data-ocid="profile.toggle"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </Button>

        {isAdmin && (
          <Button
            variant="outline"
            onClick={() => navigate({ to: "/admin" })}
            className="w-full h-11 justify-start gap-3"
            style={{
              borderColor: "oklch(0.62 0.19 250 / 0.4)",
              color: "oklch(0.62 0.19 250)",
            }}
            data-ocid="profile.secondary_button"
          >
            <Shield className="w-4 h-4" />
            Admin Panel
          </Button>
        )}

        <Button
          variant="outline"
          onClick={handleLogout}
          className="w-full h-11 justify-start gap-3"
          style={{
            borderColor: "oklch(0.60 0.22 25 / 0.4)",
            color: "oklch(0.60 0.22 25)",
          }}
          data-ocid="profile.delete_button"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </motion.div>

      {/* Footer */}
      <p
        className="text-center text-xs mt-8 pb-4"
        style={{ color: "oklch(0.45 0.03 240)" }}
      >
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "oklch(0.62 0.19 250)" }}
        >
          caffeine.ai
        </a>
      </p>
    </main>
  );
}
