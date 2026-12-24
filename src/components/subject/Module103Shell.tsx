"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { SubjectMeta } from "@/types/curriculum";

interface Module103ShellProps {
  subjects: SubjectMeta[];
  children: React.ReactNode;
}

const SUBJECT_ACTIVE_TINTS: Record<
  string,
  { text: string; pillTint: string }
> = {
  physiology: {
    text: "text-violet-700 dark:text-white",
    pillTint: "ring-1 ring-violet-500/30 dark:ring-violet-400/35",
  },
  anatomy: {
    text: "text-rose-700 dark:text-white",
    pillTint: "ring-1 ring-rose-500/30 dark:ring-rose-400/35",
  },
  biochemistry: {
    text: "text-emerald-700 dark:text-white",
    pillTint: "ring-1 ring-emerald-500/30 dark:ring-emerald-400/35",
  },
  histology: {
    text: "text-sky-700 dark:text-white",
    pillTint: "ring-1 ring-sky-500/30 dark:ring-sky-400/35",
  },
};

/**
 * Persistent shared Module 103 shell so the subject switcher never unmounts across
 * Physiology / Anatomy / Biochemistry / Histology route changes. Uses optimistic
 * first-frame active state + 60fps Framer Motion layoutId Liquid Glass sliding pill.
 */
export function Module103Shell({ subjects, children }: Module103ShellProps) {
  const pathname = usePathname();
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

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Persistent Top Breadcrumb + 60fps Liquid Glass Subject Switcher Bar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          prefetch={true}
          className="liquid-pill inline-flex min-h-[42px] w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 hover:text-[#3730A3] sm:min-h-0 sm:px-3.5 sm:py-1.5 dark:text-slate-200 dark:hover:text-[#A5B4FC]"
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
                onPointerDown={() => setOptimisticSubject(item.id)}
                onClick={() => setOptimisticSubject(item.id)}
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
