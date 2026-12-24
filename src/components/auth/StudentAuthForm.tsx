"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { BRAND_NAME } from "@/config/site";
import { BrandMark } from "@/components/icons/MedicalIcons";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";

interface StudentAuthFormProps {
  initialMode: "login" | "signup";
}

export function StudentAuthForm({ initialMode }: StudentAuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";
  const { refreshAuth } = useAuth();

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const switchMode = (next: "login" | "signup") => {
    setMode(next);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = fullName.trim();

    if (mode === "signup" && trimmedName.length < 2) {
      setErrorMessage("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (error) {
          setErrorMessage(
            error.message === "Invalid login credentials"
              ? "Invalid email or password. Please double-check and try again."
              : error.message
          );
          setLoading(false);
          return;
        }

        await refreshAuth();
        const safeTarget =
          nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
        router.replace(safeTarget);
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              full_name: trimmedName,
            },
          },
        });

        if (error) {
          setErrorMessage(error.message);
          setLoading(false);
          return;
        }

        if (data.session && data.user) {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            email: trimmedEmail,
            full_name: trimmedName,
          });
          await refreshAuth();
          const safeTarget =
            nextPath.startsWith("/") && !nextPath.startsWith("//")
              ? nextPath
              : "/";
          router.replace(safeTarget);
          router.refresh();
          return;
        }

        // Email confirmation enabled: show clear confirmation state
        setSuccessMessage(
          `Account created for ${trimmedEmail}! Check your inbox to confirm your email, then sign in to sync your study progress.`
        );
        setLoading(false);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Authentication failed."
      );
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100svh-180px)] w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mb-5">
        <Link
          href="/"
          prefetch={true}
          className="liquid-pill inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 hover:text-[#3730A3] sm:min-h-0 sm:px-3.5 sm:py-1.5 dark:text-slate-200 dark:hover:text-[#A5B4FC]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {BRAND_NAME}</span>
        </Link>
      </div>

      <div className="liquid-card relative overflow-hidden rounded-[30px] p-6 sm:p-8">
        {/* Subtle Royal Indigo top accent wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-80 dark:hidden"
          style={{
            background:
              "radial-gradient(65% 55% at 96% 4%, rgba(67, 56, 202, 0.14) 0%, rgba(99, 102, 241, 0.06) 46%, transparent 78%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden opacity-65 dark:block"
          style={{
            background:
              "radial-gradient(65% 55% at 96% 4%, rgba(99, 102, 241, 0.16) 0%, rgba(129, 140, 248, 0.06) 46%, transparent 78%)",
          }}
        />

        <div className="relative">
          {/* Header */}
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#4338CA]/26 bg-[#4338CA]/12 text-[#4338CA] dark:border-[#818CF8]/32 dark:bg-[#6366F1]/18 dark:text-[#818CF8]">
              <BrandMark className="h-6 w-6" />
            </span>
            <div>
              <span className="brand-eyebrow inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider uppercase">
                <Sparkles className="h-3 w-3 text-[#4338CA] dark:text-[#818CF8]" />
                Cloud Progress Sync
              </span>
              <h1 className="mt-1 font-serif text-3xl leading-none tracking-tight text-slate-950 dark:text-white">
                {mode === "login" ? "Welcome Back" : "Create Account"}
              </h1>
            </div>
          </div>

          <p className="mt-3 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
            {mode === "login"
              ? "Sign in to sync your watched Module 103 lectures and verified MCQ progress across devices."
              : "Join MedGlass free to save watched lectures and 5-tier MCQ progress securely to your account."}
          </p>

          {/* Liquid Glass Mode Toggle Pill (Sign In / Create Account) */}
          <div
            role="tablist"
            aria-label="Authentication Mode"
            className="mt-5 grid grid-cols-2 rounded-full border border-slate-900/10 bg-slate-900/[0.04] p-1 dark:border-white/12 dark:bg-white/[0.04]"
          >
            {(
              [
                { id: "login", label: "Sign In" },
                { id: "signup", label: "Create Account" },
              ] as const
            ).map((tab) => {
              const isSelected = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => switchMode(tab.id)}
                  className={`relative min-h-[40px] rounded-full text-xs font-semibold transition-colors ${
                    isSelected
                      ? "text-[#3730A3] dark:text-[#A5B4FC]"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="student-auth-mode-pill"
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 35,
                      }}
                      className="liquid-pill-active absolute inset-0 z-0 rounded-full ring-1 ring-[#4338CA]/28 dark:ring-[#818CF8]/38"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[13px] leading-snug text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-3 text-[13px] leading-snug text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="student-fullname"
                  className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="student-fullname"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Dr. Sara Ahmed"
                    className="min-h-[46px] w-full rounded-2xl border border-slate-900/12 bg-white/80 py-2.5 pr-4 pl-10 text-sm text-slate-950 placeholder:text-slate-400 transition-colors focus:border-[#4338CA] focus:bg-white focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#818CF8] dark:focus:bg-white/[0.1] dark:focus:ring-[#6366F1]/28"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="student-email"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="student-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="min-h-[46px] w-full rounded-2xl border border-slate-900/12 bg-white/80 py-2.5 pr-4 pl-10 text-sm text-slate-950 placeholder:text-slate-400 transition-colors focus:border-[#4338CA] focus:bg-white focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#818CF8] dark:focus:bg-white/[0.1] dark:focus:ring-[#6366F1]/28"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="student-password"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="student-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === "login"
                      ? "Enter your password"
                      : "Create a password (min 6 characters)"
                  }
                  className="min-h-[46px] w-full rounded-2xl border border-slate-900/12 bg-white/80 py-2.5 pr-12 pl-10 text-sm text-slate-950 placeholder:text-slate-400 transition-colors focus:border-[#4338CA] focus:bg-white focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#818CF8] dark:focus:bg-white/[0.1] dark:focus:ring-[#6366F1]/28"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-900/6 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="crystal-cta mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-65"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {mode === "login"
                      ? "Signing In..."
                      : "Creating Account..."}
                  </span>
                </>
              ) : (
                <span>
                  {mode === "login" ? "Sign In" : "Create Free Account"}
                </span>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-[11.5px] text-slate-500 dark:text-slate-400">
            All Module 103 lectures &amp; PDFs remain 100% free to study even
            without signing in.
          </p>
        </div>
      </div>
    </div>
  );
}
