import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  BookMarked,
  BookOpen,
  GraduationCap,
  Library,
  Loader2,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const navigate = useNavigate();
  const isLoggingIn = loginStatus === "logging-in";

  useEffect(() => {
    if (identity && !isInitializing) {
      navigate({ to: "/dashboard" });
    }
  }, [identity, isInitializing, navigate]);

  const handleLogin = async () => {
    try {
      await login();
    } catch (err) {
      console.error("Login error", err);
    }
  };

  return (
    <div
      className="app-shell min-h-dvh flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.10 0.04 240) 0%, oklch(0.07 0.025 240) 60%, oklch(0.06 0.02 240) 100%)",
      }}
      data-ocid="login.page"
    >
      {/* Background decorative elements */}
      <div
        className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-10"
        style={{ background: "oklch(0.62 0.19 250)" }}
      />
      <div
        className="absolute bottom-20 left-0 w-48 h-48 rounded-full blur-3xl opacity-8"
        style={{ background: "oklch(0.62 0.19 250)" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-[360px] px-6 flex flex-col items-center gap-8"
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              background: "oklch(0.62 0.19 250 / 0.15)",
              border: "1px solid oklch(0.62 0.19 250 / 0.3)",
            }}
          >
            <BookOpen
              className="w-8 h-8"
              style={{ color: "oklch(0.62 0.19 250)" }}
            />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white tracking-tight">
              UniStudy
            </h1>
            <p
              className="text-sm mt-1"
              style={{ color: "oklch(0.73 0.03 220)" }}
            >
              Your academic learning platform
            </p>
          </div>
        </div>

        {/* Card */}
        <div
          className="w-full rounded-2xl p-6 flex flex-col gap-6"
          style={{
            background: "oklch(0.13 0.045 240)",
            border: "1px solid oklch(0.22 0.055 240)",
          }}
        >
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold text-white">Welcome back</h2>
            <p className="text-sm" style={{ color: "oklch(0.73 0.03 220)" }}>
              Sign in to access your study materials
            </p>
          </div>

          {/* Features list */}
          <div className="flex flex-col gap-3">
            {[
              { icon: GraduationCap, text: "Access notes by year & semester" },
              { icon: BookMarked, text: "Download lecture materials" },
              { icon: Library, text: "Previous question papers" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "oklch(0.62 0.19 250 / 0.12)" }}
                >
                  <Icon
                    className="w-4 h-4"
                    style={{ color: "oklch(0.62 0.19 250)" }}
                  />
                </div>
                <span
                  className="text-sm"
                  style={{ color: "oklch(0.73 0.03 220)" }}
                >
                  {text}
                </span>
              </div>
            ))}
          </div>

          <Button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full h-11 text-sm font-semibold"
            style={{
              background: "oklch(0.62 0.19 250)",
              color: "white",
            }}
            data-ocid="login.primary_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign in with Internet Identity"
            )}
          </Button>

          <p
            className="text-xs text-center"
            style={{ color: "oklch(0.60 0.03 220)" }}
          >
            New users are automatically registered on first sign-in.
          </p>
        </div>

        <p className="text-xs" style={{ color: "oklch(0.50 0.03 220)" }}>
          Secure · Decentralized · Privacy-first
        </p>
      </motion.div>
    </div>
  );
}
