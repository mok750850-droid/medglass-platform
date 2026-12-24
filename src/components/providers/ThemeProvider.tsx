"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { getLectureById, isValidSubjectId } from "@/data/curriculum";

export type ThemeMode = "light" | "dark";
export type RouteTheme =
  | "sapphire"
  | "physiology"
  | "anatomy"
  | "biochemistry"
  | "histology";

export function resolveRouteTheme(pathname: string | null): RouteTheme {
  if (!pathname) return "sapphire";

  if (pathname.startsWith("/module-103/") || pathname.startsWith("/subjects/")) {
    const slug = pathname.split("/")[2];
    if (slug && isValidSubjectId(slug)) {
      return slug;
    }
  }

  if (pathname.startsWith("/watch/")) {
    const lectureId = pathname.split("/")[2] ?? "";
    const lecture = lectureId ? getLectureById(lectureId) : undefined;
    if (lecture) {
      return lecture.subjectId;
    }
    const lower = lectureId.toLowerCase();
    if (lower.includes("phys")) return "physiology";
    if (lower.includes("anat")) return "anatomy";
    if (lower.includes("bioc")) return "biochemistry";
    if (lower.includes("hist")) return "histology";
  }

  return "sapphire";
}

interface ThemeContextValue {
  theme: ThemeMode;
  mounted: boolean;
  routeTheme: RouteTheme;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setRouteThemeOverride: (next: RouteTheme | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = "medglass_theme_v1";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);
  const [routeOverride, setRouteOverride] = useState<RouteTheme | null>(null);

  const pathTheme = useMemo(() => resolveRouteTheme(pathname), [pathname]);
  const routeTheme: RouteTheme = routeOverride ?? pathTheme;

  // Clear route override whenever navigation completes to a new pathname
  useEffect(() => {
    setRouteOverride(null);
  }, [pathname]);

  // Sync light/dark mode from localStorage on mount
  useEffect(() => {
    const root = document.documentElement;
    const stored = window.localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    const initial: ThemeMode =
      stored === "dark" || stored === "light"
        ? stored
        : root.classList.contains("dark")
          ? "dark"
          : "light";

    setThemeState(initial);
    root.classList.toggle("dark", initial === "dark");
    setMounted(true);
  }, []);

  // Sync active route theme attribute on <html> so navbar, dropdowns, modals, cards & bg all respond
  useEffect(() => {
    document.documentElement.dataset.routeTheme = routeTheme;
  }, [routeTheme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const setRouteThemeOverride = useCallback((next: RouteTheme | null) => {
    setRouteOverride(next);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        mounted,
        routeTheme,
        setTheme,
        toggleTheme,
        setRouteThemeOverride,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
