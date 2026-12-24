"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cloud,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Play,
  Search,
  ShieldCheck,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import { BRAND_NAME } from "@/config/site";
import {
  getLectureById,
  searchCurriculum,
  SUBJECT_LIST,
  SUBJECTS,
} from "@/data/curriculum";
import { BrandMark, SubjectIcon } from "@/components/icons/MedicalIcons";
import { useTheme, type RouteTheme } from "@/components/providers/ThemeProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useProgress } from "@/components/providers/ProgressProvider";

interface NavItem {
  id: string;
  label: string;
  href: string;
  accentHex?: string;
  lightActiveClass: string;
  lightPillTintClass: string;
}

const NAV_LIGHT_STYLES: Record<
  string,
  { activeText: string; pillTint: string }
> = {
  home: {
    activeText: "text-[#1D4ED8] dark:text-white",
    pillTint: "ring-1 ring-[#2563EB]/32 dark:ring-[#60A5FA]/42",
  },
  physiology: {
    activeText: "text-[#6D28D9] dark:text-white",
    pillTint: "ring-1 ring-[#7C3AED]/32 dark:ring-[#A78BFA]/42",
  },
  anatomy: {
    activeText: "text-[#B91C1C] dark:text-white",
    pillTint: "ring-1 ring-[#DC2626]/32 dark:ring-[#F87171]/42",
  },
  biochemistry: {
    activeText: "text-[#047857] dark:text-white",
    pillTint: "ring-1 ring-[#059669]/32 dark:ring-[#34D399]/42",
  },
  histology: {
    activeText: "text-[#0369A1] dark:text-white",
    pillTint: "ring-1 ring-[#0284C7]/32 dark:ring-[#38BDF8]/42",
  },
};

const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    lightActiveClass: NAV_LIGHT_STYLES.home.activeText,
    lightPillTintClass: NAV_LIGHT_STYLES.home.pillTint,
  },
  ...SUBJECT_LIST.map((subject) => ({
    id: subject.id,
    label: subject.shortName,
    href: `/module-103/${subject.id}`,
    accentHex: subject.accentHex,
    lightActiveClass:
      NAV_LIGHT_STYLES[subject.id]?.activeText ??
      "text-slate-950 dark:text-white",
    lightPillTintClass: NAV_LIGHT_STYLES[subject.id]?.pillTint ?? "",
  })),
];

export function FloatingNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, mounted, toggleTheme, setRouteThemeOverride } = useTheme();
  const { user, fullName, email, initials, isAdmin, loading: authLoading, signOut } =
    useAuth();
  const { watchedTotal, answeredMcqTotal, syncStatus } = useProgress();

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [optimisticId, setOptimisticId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const routeActiveId = useMemo(() => {
    if (!pathname || pathname === "/") return "home";
    if (pathname.startsWith("/module-103/")) {
      const slug = pathname.split("/")[2];
      return slug || "home";
    }
    if (pathname.startsWith("/watch/")) {
      const lectureId = pathname.split("/")[2];
      const lecture = lectureId ? getLectureById(lectureId) : undefined;
      return lecture?.subjectId ?? "home";
    }
    if (
      pathname.startsWith("/login") ||
      pathname.startsWith("/signup") ||
      pathname.startsWith("/admin")
    ) {
      return "";
    }
    return "home";
  }, [pathname]);

  // Immediate first-frame active pill feedback before route swap completes
  const activeId = optimisticId ?? routeActiveId;

  const searchResults = useMemo(() => searchCurriculum(query), [query]);

  useEffect(() => {
    setOptimisticId(null);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setAccountMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        setSearchOpen(false);
        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [accountMenuOpen]);

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
    setQuery("");
  }, [searchOpen]);

  const firstName = fullName.split(/\s+/)[0] || "Account";

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await signOut();
    router.refresh();
  };

  const handleOptimisticNav = (itemId: string) => {
    setOptimisticId(itemId);
    const nextTheme: RouteTheme =
      itemId === "physiology" ||
      itemId === "anatomy" ||
      itemId === "biochemistry" ||
      itemId === "histology"
        ? itemId
        : "sapphire";
    setRouteThemeOverride(nextTheme);
  };

  return (
    <>
      <header className="fixed top-3 right-0 left-0 z-40 px-3 sm:top-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          {/* Outer navbar owns the single backdrop-filter; inner controls use zero-blur .liquid-chip */}
          <nav
            aria-label="Primary Navigation"
            className="liquid-nav-shell flex h-[56px] items-center justify-between gap-2 rounded-full px-2 sm:h-14 sm:px-3"
          >
            {/* Brand */}
            <Link
              href="/"
              prefetch={true}
              onPointerDown={() => handleOptimisticNav("home")}
              onClick={() => handleOptimisticNav("home")}
              className="group flex min-h-[44px] shrink-0 items-center gap-2 rounded-full py-1 pr-2.5 pl-1.5 transition-opacity hover:opacity-90 sm:gap-2.5 sm:pr-3"
            >
              <span className="brand-mark-badge flex h-8 w-8 items-center justify-center rounded-full">
                <BrandMark className="h-5 w-5" />
              </span>
              <span className="font-serif text-[21px] leading-none tracking-tight text-slate-900 dark:text-white">
                {BRAND_NAME}
              </span>
            </Link>

            {/* Desktop Nav Pills with 60fps Optimistic Spring-Sliding Liquid Glass Indicator */}
            <div className="hidden items-center gap-1 lg:flex">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    prefetch={true}
                    onPointerDown={() => handleOptimisticNav(item.id)}
                    onClick={() => handleOptimisticNav(item.id)}
                    className={`relative rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold transition-colors ${
                      isActive
                        ? item.lightActiveClass
                        : "text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{
                          type: "spring",
                          stiffness: 520,
                          damping: 36,
                          mass: 0.7,
                        }}
                        className={`liquid-pill-active absolute inset-0 z-0 rounded-full ${item.lightPillTintClass}`}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {item.accentHex ? (
                        <span
                          className="h-1.5 w-1.5 rounded-full transition-transform duration-150"
                          style={{
                            backgroundColor: item.accentHex,
                            opacity: isActive ? 1 : 0.75,
                            transform: isActive ? "scale(1.2)" : "scale(1)",
                          }}
                        />
                      ) : (
                        isActive && (
                          <span className="theme-dot h-1.5 w-1.5 rounded-full" />
                        )
                      )}
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="liquid-chip group flex h-11 w-11 items-center justify-center gap-2 rounded-full text-[13px] font-medium text-slate-700 hover:text-slate-950 sm:h-9 sm:w-auto sm:px-3 dark:text-slate-200 dark:hover:text-white"
                aria-label="Search lectures, chapters, and subjects"
              >
                <Search className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                <span className="hidden md:inline">Search...</span>
                <kbd className="tabular-nums hidden rounded-md border border-slate-900/10 bg-white/70 px-1.5 py-0.5 text-[10.5px] font-semibold tracking-tight text-slate-500 xl:inline dark:border-white/12 dark:bg-white/10 dark:text-slate-300">
                  Ctrl K
                </kbd>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="liquid-chip relative flex h-11 w-11 items-center justify-center rounded-full text-slate-700 hover:scale-[1.03] hover:text-slate-950 sm:h-9 sm:w-9 dark:text-slate-200 dark:hover:text-white"
                aria-label={
                  mounted && theme === "dark"
                    ? "Switch to Light Mode"
                    : "Switch to Dark Mode"
                }
                title={
                  mounted && theme === "dark"
                    ? "Switch to Light Mode"
                    : "Switch to Dark Mode"
                }
              >
                <AnimatePresence mode="wait" initial={false}>
                  {mounted && theme === "dark" ? (
                    <motion.span
                      key="sun"
                      initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                      transition={{ duration: 0.16 }}
                    >
                      <Sun className="h-4 w-4 text-amber-300" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="moon"
                      initial={{ rotate: 45, opacity: 0, scale: 0.7 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      exit={{ rotate: -45, opacity: 0, scale: 0.7 }}
                      transition={{ duration: 0.16 }}
                    >
                      <Moon className="h-4 w-4 text-slate-700" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Desktop Sign In / Account Avatar Pill */}
              <div ref={accountMenuRef} className="relative hidden lg:block">
                {!authLoading && user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setAccountMenuOpen((prev) => !prev)}
                      aria-expanded={accountMenuOpen}
                      aria-label="Open account menu"
                      className="liquid-chip inline-flex h-9 items-center gap-2 rounded-full pr-3 pl-1 text-xs font-semibold text-slate-800 hover:text-slate-950 dark:text-slate-100 dark:hover:text-white"
                    >
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-xs"
                        style={{ backgroundColor: "var(--theme-accent)" }}
                      >
                        {initials}
                      </span>
                      <span className="max-w-[92px] truncate">{firstName}</span>
                    </button>

                    <AnimatePresence>
                      {accountMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.97 }}
                          transition={{ duration: 0.15 }}
                          className="liquid-glass-strong absolute right-0 mt-2.5 w-72 overflow-hidden rounded-[24px] p-3"
                        >
                          <div className="flex items-center gap-3 border-b border-slate-900/8 px-2 pb-3 dark:border-white/10">
                            <span
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                              style={{ backgroundColor: "var(--theme-accent)" }}
                            >
                              {initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                                {fullName || "MedGlass Student"}
                              </p>
                              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {email}
                              </p>
                            </div>
                          </div>

                          {/* Synced Progress Mini-Summary */}
                          <div className="theme-panel mt-2.5 rounded-2xl border p-3">
                            <div className="flex items-center justify-between text-[11px] font-semibold">
                              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                                <Cloud className="h-3.5 w-3.5" />
                                {syncStatus === "syncing"
                                  ? "Syncing Progress..."
                                  : "Progress Synced"}
                              </span>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                            </div>
                            <div className="tabular-nums mt-2 grid grid-cols-2 gap-2 text-xs">
                              <div className="rounded-xl bg-slate-900/[0.04] px-2.5 py-1.5 dark:bg-white/[0.05]">
                                <span className="block font-bold text-slate-900 dark:text-white">
                                  {watchedTotal}
                                </span>
                                <span className="text-[10.5px] text-slate-500 dark:text-slate-400">
                                  Watched
                                </span>
                              </div>
                              <div className="rounded-xl bg-slate-900/[0.04] px-2.5 py-1.5 dark:bg-white/[0.05]">
                                <span className="block font-bold text-slate-900 dark:text-white">
                                  {answeredMcqTotal}
                                </span>
                                <span className="text-[10.5px] text-slate-500 dark:text-slate-400">
                                  MCQs Done
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="mt-2.5 space-y-1">
                            {isAdmin && (
                              <Link
                                href="/admin"
                                onClick={() => setAccountMenuOpen(false)}
                                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/15"
                              >
                                <span className="inline-flex items-center gap-2">
                                  <ShieldCheck className="h-4 w-4" />
                                  Admin Dashboard
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                              </Link>
                            )}

                            <button
                              type="button"
                              onClick={handleSignOut}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/15"
                            >
                              <LogOut className="h-4 w-4" />
                              <span>Sign Out</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <Link
                    href="/login"
                    prefetch={true}
                    className="crystal-cta inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="liquid-chip flex h-11 w-11 items-center justify-center rounded-full text-slate-700 sm:h-9 sm:w-9 lg:hidden dark:text-slate-200"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </nav>

          {/* Mobile Frosted Glass Dropdown Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="liquid-glass-strong mt-2 rounded-3xl p-3 lg:hidden"
              >
                <div className="grid grid-cols-1 gap-1">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        prefetch={true}
                        onPointerDown={() => handleOptimisticNav(item.id)}
                        onClick={() => handleOptimisticNav(item.id)}
                        className={`flex min-h-[44px] items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                          isActive
                            ? "border border-[rgba(var(--theme-accent-rgb),0.3)] bg-[rgba(var(--theme-accent-rgb),0.12)] text-[var(--theme-ink)] dark:border-[rgba(var(--theme-bright-rgb),0.34)] dark:bg-[rgba(var(--theme-accent-rgb),0.2)] dark:text-white"
                            : "text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/6"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          {item.accentHex ? (
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: item.accentHex }}
                            />
                          ) : (
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isActive ? "theme-dot" : "bg-slate-400"
                              }`}
                            />
                          )}
                          {item.label}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-50" />
                      </Link>
                    );
                  })}
                </div>

                {/* Mobile Account / Sign In Section */}
                <div className="mt-3 border-t border-slate-900/10 pt-3 dark:border-white/10">
                  {!authLoading && user ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-900/8 bg-white/60 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: "var(--theme-accent)" }}
                          >
                            {initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                              {fullName || "MedGlass Student"}
                            </p>
                            <p className="tabular-nums truncate text-[11px] text-emerald-700 dark:text-emerald-300">
                              {watchedTotal} watched · {answeredMcqTotal} MCQs
                              synced
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {isAdmin && (
                          <Link
                            href="/admin"
                            className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-violet-500/25 bg-violet-500/12 px-4 py-2.5 text-xs font-semibold text-violet-700 dark:text-violet-300"
                          >
                            <ShieldCheck className="h-4 w-4" />
                            <span>Admin Dashboard</span>
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/login"
                        prefetch={true}
                        className="crystal-cta flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        <span>Sign In</span>
                      </Link>
                      <Link
                        href="/signup"
                        prefetch={true}
                        className="liquid-chip flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-white"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Create Account</span>
                      </Link>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Instant Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/42 px-4 pt-20 dark:bg-black/72"
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="liquid-glass-strong w-full max-w-2xl overflow-hidden rounded-[28px]"
            >
              {/* Search Bar */}
              <div className="group flex items-center gap-3 border-b border-[var(--panel-border)] px-5 py-4 transition-colors focus-within:border-[var(--theme-accent)]">
                <Search className="h-4.5 w-4.5 shrink-0 text-slate-400 transition-colors group-focus-within:text-[var(--theme-ink)]" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Module 103 lectures, chapters, enzymes, fascia, cartilage..."
                  className="w-full bg-transparent text-[15px] text-slate-900 caret-[var(--theme-accent)] placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="rounded-full p-1 text-slate-400 hover:bg-slate-900/6 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="tabular-nums rounded-lg border border-slate-900/10 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-slate-500 hover:bg-slate-900/5 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  ESC
                </button>
              </div>

              {/* Search Results */}
              <div className="glass-scroll max-h-[65vh] overflow-y-auto p-3.5">
                {searchResults.subjects.length === 0 &&
                searchResults.lectures.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="font-serif text-2xl text-slate-800 dark:text-slate-200">
                      No matching lectures found
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Try searching &ldquo;5% dextrose&rdquo;, &ldquo;fascia
                      lata&rdquo;, &ldquo;ATP&rdquo;, or &ldquo;cartilage&rdquo;.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {searchResults.subjects.length > 0 && (
                      <div>
                        <p className="tabular-nums px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                          Subjects · Module 103
                        </p>
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          {searchResults.subjects.map((subject) => (
                            <button
                              key={subject.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                setOptimisticId(subject.id);
                                router.push(`/module-103/${subject.id}`);
                              }}
                              className="flex items-center gap-3 rounded-2xl border border-transparent px-3 py-2.5 text-left transition-colors hover:border-slate-900/8 hover:bg-slate-900/[0.04] dark:hover:border-white/10 dark:hover:bg-white/[0.06]"
                            >
                              <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                                style={{
                                  backgroundColor: `rgba(${subject.accentRgb}, 0.14)`,
                                  color: subject.accentHex,
                                }}
                              >
                                <SubjectIcon
                                  iconKey={subject.iconKey}
                                  className="h-4.5 w-4.5"
                                />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                  {subject.name}
                                </p>
                                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                  {subject.subtitle}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.lectures.length > 0 && (
                      <div>
                        <p className="tabular-nums px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                          {query ? "Matching Lectures" : "Featured Lecture 1s"}
                        </p>
                        <div className="space-y-1.5">
                          {searchResults.lectures.map((lecture) => {
                            const subject = SUBJECTS[lecture.subjectId];
                            return (
                              <button
                                key={lecture.id}
                                type="button"
                                onClick={() => {
                                  setSearchOpen(false);
                                  router.push(`/watch/${lecture.id}`);
                                }}
                                className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-transparent px-3 py-2.5 text-left transition-colors hover:border-slate-900/8 hover:bg-slate-900/[0.04] dark:hover:border-white/10 dark:hover:bg-white/[0.06]"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <span
                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                                    style={{
                                      backgroundColor: `rgba(${subject.accentRgb}, 0.14)`,
                                      color: subject.accentHex,
                                    }}
                                  >
                                    <Play className="h-3.5 w-3.5 fill-current" />
                                  </span>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span
                                        className="tabular-nums text-[11px] font-semibold tracking-wide uppercase"
                                        style={{ color: subject.accentHex }}
                                      >
                                        {subject.shortName} · L
                                        {lecture.lectureNumber}
                                      </span>
                                    </div>
                                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                                      {lecture.title}
                                    </p>
                                  </div>
                                </div>
                                <span className="tabular-nums flex shrink-0 items-center gap-1 text-xs font-medium text-slate-400">
                                  <Clock className="h-3 w-3" />
                                  {lecture.durationLabel}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
