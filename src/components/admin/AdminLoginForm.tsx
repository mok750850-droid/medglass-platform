"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { BRAND_NAME } from "@/config/site";
import { BrandMark } from "@/components/icons/MedicalIcons";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(() => {
    if (urlError === "unauthorized") {
      return "Your account is signed in, but it is not listed as a MedGlass administrator.";
    }
    if (urlError === "config") {
      return "Supabase environment variables are not configured for this deployment.";
    }
    return null;
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setErrorMessage("Please enter both your admin email and password.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error || !data.user) {
        setErrorMessage(
          error?.message === "Invalid login credentials"
            ? "Invalid email or password. Please check your credentials and try again."
            : error?.message || "Unable to sign in right now."
        );
        setLoading(false);
        return;
      }

      // Verify administrator allowlist membership
      const { data: adminRow, error: adminErr } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminErr || !adminRow) {
        await supabase.auth.signOut();
        setErrorMessage(
          "This account does not have administrator permissions for MedGlass."
        );
        setLoading(false);
        return;
      }

      const safeTarget =
        nextPath.startsWith("/admin") && nextPath !== "/admin/login"
          ? nextPath
          : "/admin";
      router.replace(safeTarget);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unexpected sign-in error."
      );
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100svh-180px)] w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mb-5">
        <Link
          href="/"
          className="liquid-pill inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 hover:text-[#3730A3] sm:min-h-0 sm:px-3.5 sm:py-1.5 dark:text-slate-200 dark:hover:text-[#A5B4FC]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {BRAND_NAME}</span>
        </Link>
      </div>

      <div className="liquid-card relative overflow-hidden rounded-[30px] p-6 sm:p-8">
        {/* Subtle Royal Indigo radial tint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-80 dark:hidden"
          style={{
            background:
              "radial-gradient(65% 55% at 95% 5%, rgba(67, 56, 202, 0.14) 0%, rgba(99, 102, 241, 0.06) 45%, transparent 78%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden opacity-60 dark:block"
          style={{
            background:
              "radial-gradient(65% 55% at 95% 5%, rgba(99, 102, 241, 0.15) 0%, rgba(129, 140, 248, 0.06) 45%, transparent 78%)",
          }}
        />

        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#4338CA]/26 bg-[#4338CA]/12 text-[#4338CA] dark:border-[#818CF8]/32 dark:bg-[#6366F1]/18 dark:text-[#818CF8]">
              <BrandMark className="h-6 w-6" />
            </span>
            <div>
              <span className="brand-eyebrow inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider uppercase">
                <ShieldCheck className="h-3 w-3 text-[#4338CA] dark:text-[#818CF8]" />
                Protected Studio
              </span>
              <h1 className="mt-1 font-serif text-3xl leading-none tracking-tight text-slate-950 dark:text-white">
                Admin Sign In
              </h1>
            </div>
          </div>

          <p className="mt-3.5 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
            Sign in with your Supabase administrator credentials to manage
            lectures, PDF assets, thumbnails, and verified MCQs.
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[13px] leading-snug text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="medglass.admin@gmail.com"
                  className="min-h-[46px] w-full rounded-2xl border border-slate-900/12 bg-white/80 py-2.5 pr-4 pl-10 text-sm text-slate-950 placeholder:text-slate-400 transition-colors focus:border-[#4338CA] focus:bg-white focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#818CF8] dark:focus:bg-white/[0.1] dark:focus:ring-[#6366F1]/28"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Sign In to Admin Studio</span>
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-[11.5px] text-slate-500 dark:text-slate-400">
            Student portal remains 100% open &amp; login-free. Only verified
            admins can publish changes.
          </p>
        </div>
      </div>
    </div>
  );
}
