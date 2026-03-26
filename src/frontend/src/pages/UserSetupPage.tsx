import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, UserCircle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveUserProfile } from "../hooks/useQueries";

const YEARS = [
  { value: "1", label: "1st Year" },
  { value: "2", label: "2nd Year" },
  { value: "3", label: "3rd Year" },
  { value: "4", label: "4th Year" },
];

const SEMESTERS = Array.from({ length: 8 }, (_, i) => ({
  value: String(i + 1),
  label: `Semester ${i + 1}`,
}));

export default function UserSetupPage() {
  const navigate = useNavigate();
  const { mutateAsync, isPending } = useSaveUserProfile();

  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Full name is required";
    if (!year) e.year = "Please select your year";
    if (!semester) e.semester = "Please select your semester";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await mutateAsync({
        name: name.trim(),
        year: Number(year),
        semester: Number(semester),
      });
      toast.success("Profile saved!");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error("Failed to save profile. Please try again.");
      console.error(err);
    }
  };

  return (
    <div
      className="app-shell min-h-dvh flex flex-col items-center justify-center px-6"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.10 0.04 240) 0%, oklch(0.07 0.025 240) 100%)",
      }}
      data-ocid="setup.page"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[360px] flex flex-col gap-6"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{
              background: "oklch(0.62 0.19 250 / 0.15)",
              border: "1px solid oklch(0.62 0.19 250 / 0.3)",
            }}
          >
            <UserCircle
              className="w-7 h-7"
              style={{ color: "oklch(0.62 0.19 250)" }}
            />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              Set Up Your Profile
            </h1>
            <p
              className="text-sm mt-1"
              style={{ color: "oklch(0.73 0.03 220)" }}
            >
              Tell us about yourself so we can personalize your experience
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl p-6 flex flex-col gap-5"
          style={{
            background: "oklch(0.13 0.045 240)",
            border: "1px solid oklch(0.22 0.055 240)",
          }}
        >
          {/* Full Name */}
          <div className="flex flex-col gap-2">
            <Label
              htmlFor="fullName"
              className="text-sm font-medium text-white"
            >
              Full Name
            </Label>
            <Input
              id="fullName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className="h-11 bg-input border-border text-foreground placeholder:text-muted-foreground"
              data-ocid="setup.input"
            />
            {errors.name && (
              <p
                className="text-xs text-destructive"
                data-ocid="setup.error_state"
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Year */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium text-white">
              Academic Year
            </Label>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger
                className="h-11 bg-input border-border text-foreground"
                data-ocid="setup.select"
              >
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map((y) => (
                  <SelectItem key={y.value} value={y.value}>
                    {y.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.year && (
              <p className="text-xs text-destructive">{errors.year}</p>
            )}
          </div>

          {/* Semester */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium text-white">Semester</Label>
            <Select value={semester} onValueChange={setSemester}>
              <SelectTrigger
                className="h-11 bg-input border-border text-foreground"
                data-ocid="setup.select"
              >
                <SelectValue placeholder="Select semester" />
              </SelectTrigger>
              <SelectContent>
                {SEMESTERS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.semester && (
              <p className="text-xs text-destructive">{errors.semester}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-11 font-semibold mt-1"
            style={{ background: "oklch(0.62 0.19 250)", color: "white" }}
            data-ocid="setup.submit_button"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Continue to Dashboard"
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
