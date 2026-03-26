import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  Atom,
  BarChart3,
  BookOpen,
  Calculator,
  Code2,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Globe,
  Layers,
  Network,
  Pencil,
  Sigma,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useGetCallerUserProfile, useGetSubjects } from "../hooks/useQueries";

const ICON_MAP: Record<string, React.ElementType> = {
  BookOpen,
  Calculator,
  FlaskConical,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Network,
  Sigma,
  Atom,
  Pencil,
  BarChart3,
  Zap,
  FileText,
};

const YEAR_LABELS: Record<number, string> = {
  1: "1st Year",
  2: "2nd Year",
  3: "3rd Year",
  4: "4th Year",
};

const CARD_COLORS = [
  "oklch(0.62 0.19 250)",
  "oklch(0.60 0.18 163)",
  "oklch(0.65 0.20 35)",
  "oklch(0.58 0.22 300)",
  "oklch(0.62 0.20 20)",
  "oklch(0.63 0.19 190)",
];

const SKELS = ["a", "b", "c", "d", "e", "f"];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data: profile } = useGetCallerUserProfile();
  const { data: subjects, isLoading } = useGetSubjects(
    profile?.year ?? 0,
    profile?.semester ?? 0,
  );

  if (!profile) return null;

  return (
    <main className="flex-1 pb-24 overflow-y-auto" data-ocid="dashboard.page">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="px-5 pt-6 pb-4"
      >
        <h1 className="text-3xl font-bold text-white leading-tight">
          Hello,{" "}
          <span style={{ color: "oklch(0.62 0.19 250)" }}>
            {profile.fullName.split(" ")[0]}!
          </span>
        </h1>
        <p className="text-sm mt-1.5" style={{ color: "oklch(0.73 0.03 220)" }}>
          {YEAR_LABELS[profile.year] ?? `Year ${profile.year}`} &bull; Semester{" "}
          {profile.semester} &bull; 2024–2025
        </p>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="px-5 mb-6"
      >
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Subjects", value: subjects?.length ?? 0 },
            { label: "Semester", value: profile.semester },
            { label: "Year", value: profile.year },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-xl p-3 text-center"
              style={{
                background: "oklch(0.13 0.045 240)",
                border: "1px solid oklch(0.22 0.055 240)",
              }}
            >
              <div className="text-2xl font-bold text-white">{value}</div>
              <div
                className="text-xs mt-0.5"
                style={{ color: "oklch(0.73 0.03 220)" }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      <section className="px-5">
        <h2 className="text-base font-semibold text-white mb-3">
          Your Subjects
        </h2>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {SKELS.map((k) => (
              <Skeleton key={k} className="h-[120px] rounded-xl" />
            ))}
          </div>
        ) : subjects && subjects.length > 0 ? (
          <div className="grid grid-cols-2 gap-3" data-ocid="dashboard.list">
            {subjects.map((subject, idx) => {
              const Icon = ICON_MAP[subject.iconName] ?? BookOpen;
              const color = CARD_COLORS[idx % CARD_COLORS.length];
              return (
                <motion.button
                  key={subject.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.05 * idx }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    navigate({
                      to: "/subject/$subjectId",
                      params: { subjectId: subject.id },
                    })
                  }
                  className="text-left rounded-xl p-4 flex flex-col gap-3 transition-colors"
                  style={{
                    background: "oklch(0.13 0.045 240)",
                    border: "1px solid oklch(0.22 0.055 240)",
                  }}
                  data-ocid={`dashboard.item.${idx + 1}`}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background: `${color}20`,
                      border: `1px solid ${color}40`,
                    }}
                  >
                    <Icon className="w-5 h-5" style={{ color }} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white leading-snug">
                      {subject.name}
                    </div>
                    <div className="mt-2">
                      <div
                        className="h-1 rounded-full overflow-hidden"
                        style={{ background: "oklch(0.22 0.055 240)" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{ width: "65%", background: color }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div
            className="rounded-xl p-8 text-center"
            style={{
              background: "oklch(0.13 0.045 240)",
              border: "1px solid oklch(0.22 0.055 240)",
            }}
            data-ocid="dashboard.empty_state"
          >
            <BookOpen
              className="w-10 h-10 mx-auto mb-3"
              style={{ color: "oklch(0.62 0.19 250)" }}
            />
            <p className="text-sm font-medium text-white">No subjects yet</p>
            <p
              className="text-xs mt-1"
              style={{ color: "oklch(0.73 0.03 220)" }}
            >
              Your subjects for Year {profile.year} Sem {profile.semester} will
              appear here.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
