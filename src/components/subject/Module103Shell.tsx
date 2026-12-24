"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { SubjectMeta } from "@/types/curriculum";
import { useTheme, type RouteTheme } from "@/components/providers/ThemeProvider";

interface Module103ShellProps {
  subjects: SubjectMeta[];
  children: React.ReactNode;
}

const SUBJECT_ACTIVE_TINTS: Record<
  string,
  { text: string; pillTint: string }
> = {
  physiology: {
    text: "text-[#7C3AED] dark:text-[#DDD6FE]",
    pillTint: "ring-1 ring-[#7C3AED]/40 dark:ring-[#A78BFA]/50",
  },
  anatomy: {
    text: "text-[#DC2626] dark:text-[#FECACA]",
    pillTint: "ring-1 ring-[#DC2626]/40 dark:ring-[#EF4444]/50",
  },
  biochemistry: {
    text: "text-[#059669] dark:text-[#A7F3D0]",
    pillTint: "ring-1 ring-[#059669]/40 dark:ring-[#34D399]/50",
  },
  histology: {
    text: "text-[#0284C7] dark:text-[#BAE6FD]",
    pillTint: "ring-1 ring-[#0284C7]/40 dark:ring-[#38BDF8]/50",
  },
};

/**
 * Persistent shared Module 103 shell so the subject switcher never unmounts across
 * Physiology / Anatomy / Biochemistry / Histology route changes. Uses optimistic
 * first-frame active state + 60fps Framer Motion layoutId Liquid Glass sliding pill.
 */
export function Module103Shell({ subjects, children }: Module103ShellProps) {
  const pathname = usePathname();
  const { setRouteThemeOverride } = useTheme();
  const routeSubject = pathname?.startsWith("/module-103/")
    ? pathname.split("/")[2] || "physiology"
    : "physiology";

  const [optimisticSubject, setOptimisticSubject] = useState<string | null>(
    null
  );

  useEffect(() => {
    setOptimisticSubject(null);
  }, [pathname]);

  const activeSubject = optimisticSubject ?? routeSubject;

  const handleSelectSubject = (subjectId: string) => {
    setOptimisticSubject(subjectId);
    setRouteThemeOverride(subjectId as RouteTheme);
  };

  return (
    <div
      data-route-theme={activeSubject}
      className="mx-auto max-w-6xl px-4 sm:px-6"
    >
      {/* Persistent Top Breadcrumb + 60fps Liquid Glass Subject Switcher Bar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          prefetch={true}
          onPointerDown={() => setRouteThemeOverride("sapphire")}
          onClick={() => setRouteThemeOverride("sapphire")}
          className="liquid-pill inline-flex min-h-[42px] w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950 sm:min-h-0 sm:px-3.5 sm:py-1.5 dark:text-slate-200 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Subjects</span>
        </Link>

        {/* Horizontal Liquid Glass Track with Smooth 60fps Sliding Pill (Mobile + Desktop) */}
        <div
          role="navigation"
          aria-label="Switch Module 103 Subject"
          className="liquid-pill no-scrollbar relative flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full p-1"
        >
          {subjects.map((item) => {
            const isActive = activeSubject === item.id;
            const styleMeta = SUBJECT_ACTIVE_TINTS[item.id] ?? {
              text: "text-slate-950 dark:text-white",
              pillTint: "",
            };
            return (
              <Link
                key={item.id}
                href={`/module-103/${item.id}`}
                prefetch={true}
                onPointerDown={() => handleSelectSubject(item.id)}
                onClick={() => handleSelectSubject(item.id)}
                className={`relative inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:min-h-[34px] sm:px-3.5 ${
                  isActive
                    ? styleMeta.text
                    : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="subject-bar-active-pill"
                    transition={{
                      type: "spring",
                      stiffness: 520,
                      damping: 36,
                      mass: 0.7,
                    }}
                    className={`liquid-pill-active absolute inset-0 z-0 rounded-full ${styleMeta.pillTint}`}
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full transition-transform duration-150"
                    style={{
                      backgroundColor: item.accentHex,
                      transform: isActive ? "scale(1.2)" : "scale(1)",
                    }}
                  />
                  <span>{item.shortName}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {children}
    </div>
  );
}
