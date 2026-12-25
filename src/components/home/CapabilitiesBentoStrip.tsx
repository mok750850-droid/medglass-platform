"use client";

import React from "react";
import { BookOpen, Layers, Moon, PenTool, Sun } from "lucide-react";
import { LiquidCard } from "@/components/ui/LiquidCard";

export function CapabilitiesBentoStrip() {
  return (
    <section className="mt-20 bg-transparent sm:mt-24">
      <div className="mb-7 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-600/22 bg-violet-500/12 px-3 py-1 text-[11px] font-bold tracking-widest text-violet-700 uppercase dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-600 dark:bg-violet-400" />
            Platform Capabilities
          </span>
          <h2 className="mt-2.5 font-serif text-3xl tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Engineered around how medical students actually revise.
          </h2>
        </div>
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Department-faithful · Exam-structured
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {/* Card A: Verbatim Department Book Notes */}
        <LiquidCard
          accentRgb="56, 189, 248"
          accentRim
          className="group flex flex-col justify-between overflow-hidden rounded-[20px] p-3.5 hover:-translate-y-1 sm:rounded-[26px] sm:p-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
            style={{
              background:
                "radial-gradient(72% 62% at 96% 4%, rgba(2, 132, 199, 0.16) 0%, rgba(2, 132, 199, 0.05) 48%, transparent 78%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-60 transition-opacity duration-300 group-hover:opacity-100 dark:block"
            style={{
              background:
                "radial-gradient(60% 52% at 96% 4%, rgba(56, 189, 248, 0.14) 0%, rgba(56, 189, 248, 0.03) 48%, transparent 78%)",
            }}
          />
          <div className="rounded-xl border border-slate-900/8 bg-white/80 p-2 sm:rounded-2xl sm:p-3 dark:border-white/10 dark:bg-white/[0.045]">
            <div className="flex items-center justify-between gap-1">
              <span className="tabular-nums truncate text-[8.5px] font-bold tracking-wider text-sky-700 uppercase sm:text-[10px] dark:text-sky-300">
                DEPT BOOK · P.14
              </span>
              <BookOpen className="h-3 w-3 shrink-0 text-sky-500" />
            </div>
            <div className="mt-1.5 space-y-1 sm:mt-2 sm:space-y-1.5">
              <div className="h-1 w-4/5 rounded-full bg-slate-900/15 sm:h-1.5 dark:bg-white/20" />
              <div className="tabular-nums truncate rounded-md bg-sky-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-sky-900 sm:px-2 sm:py-1 sm:text-[10px] dark:text-sky-200">
                5% Dextrose → Hypotonic
              </div>
              <div className="h-1 w-3/5 rounded-full bg-slate-900/10 sm:h-1.5 dark:bg-white/12" />
            </div>
          </div>

          <div className="mt-3 sm:mt-4">
            <h3 className="font-serif text-[16.5px] leading-tight text-slate-950 sm:text-[22px] sm:leading-snug dark:text-white">
              Verbatim Department Book Notes
            </h3>
            <p className="mt-1 text-[11px] leading-snug text-slate-600 sm:mt-1.5 sm:text-[12.5px] sm:leading-relaxed dark:text-slate-300/85">
              Every line aligned with faculty book wording — zero missing
              details, zero fluff.
            </p>
          </div>
        </LiquidCard>

        {/* Card B: 5-Pattern Written Final Lock-In */}
        <LiquidCard
          accentRgb="167, 139, 250"
          accentRim
          className="group flex flex-col justify-between overflow-hidden rounded-[20px] p-3.5 hover:-translate-y-1 sm:rounded-[26px] sm:p-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
            style={{
              background:
                "radial-gradient(72% 62% at 96% 4%, rgba(124, 58, 237, 0.16) 0%, rgba(124, 58, 237, 0.05) 48%, transparent 78%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-60 transition-opacity duration-300 group-hover:opacity-100 dark:block"
            style={{
              background:
                "radial-gradient(60% 52% at 96% 4%, rgba(167, 139, 250, 0.14) 0%, rgba(167, 139, 250, 0.03) 48%, transparent 78%)",
            }}
          />
          <div className="rounded-xl border border-slate-900/8 bg-white/80 p-2 sm:rounded-2xl sm:p-3 dark:border-white/10 dark:bg-white/[0.045]">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[8.5px] font-bold tracking-wider text-violet-700 uppercase sm:text-[10px] dark:text-violet-300">
                WRITTEN PATTERNS
              </span>
              <PenTool className="h-3 w-3 shrink-0 text-violet-500" />
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1 sm:mt-2">
              {["Enumerate", "Compare", "Give Reason", "Define", "Draw"].map(
                (pat) => (
                  <span
                    key={pat}
                    className="rounded-md border border-violet-500/25 bg-violet-500/10 px-1 py-0.5 text-[8.5px] font-semibold text-violet-800 sm:px-1.5 sm:text-[9.5px] dark:text-violet-200"
                  >
                    {pat}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="mt-3 sm:mt-4">
            <h3 className="font-serif text-[16.5px] leading-tight text-slate-950 sm:text-[22px] sm:leading-snug dark:text-white">
              5-Pattern Written Final Lock-In
            </h3>
            <p className="mt-1 text-[11px] leading-snug text-slate-600 sm:mt-1.5 sm:text-[12.5px] sm:leading-relaxed dark:text-slate-300/85">
              Structured model answers tailored for enumerate, compare, and
              explain questions.
            </p>
          </div>
        </LiquidCard>

        {/* Card C: High-Res Reference Diagrams */}
        <LiquidCard
          accentRgb="255, 77, 109"
          accentRim
          className="group flex flex-col justify-between overflow-hidden rounded-[20px] p-3.5 hover:-translate-y-1 sm:rounded-[26px] sm:p-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
            style={{
              background:
                "radial-gradient(72% 62% at 96% 4%, rgba(225, 29, 72, 0.15) 0%, rgba(225, 29, 72, 0.05) 48%, transparent 78%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-60 transition-opacity duration-300 group-hover:opacity-100 dark:block"
            style={{
              background:
                "radial-gradient(60% 52% at 96% 4%, rgba(255, 77, 109, 0.14) 0%, rgba(255, 77, 109, 0.03) 48%, transparent 78%)",
            }}
          />
          <div className="rounded-xl border border-slate-900/8 bg-white/80 p-2 sm:rounded-2xl sm:p-3 dark:border-white/10 dark:bg-white/[0.045]">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[8.5px] font-bold tracking-wider text-rose-700 uppercase sm:text-[10px] dark:text-rose-300">
                VECTOR ATLAS
              </span>
              <Layers className="h-3 w-3 shrink-0 text-rose-500" />
            </div>
            <svg
              viewBox="0 0 140 44"
              fill="none"
              className="mt-1 h-9 w-full text-rose-500 sm:mt-1.5 sm:h-11"
              aria-hidden="true"
            >
              <ellipse
                cx="48"
                cy="22"
                rx="26"
                ry="16"
                stroke="currentColor"
                strokeWidth="1.4"
                fill="currentColor"
                fillOpacity="0.08"
              />
              <circle cx="48" cy="22" r="5" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M72 16 H104 M70 28 H114"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeDasharray="2 2"
              />
              <circle cx="106" cy="16" r="2.2" fill="currentColor" />
              <circle cx="116" cy="28" r="2.2" fill="currentColor" />
              <rect x="112" y="13.5" width="22" height="5" rx="2.5" fill="currentColor" fillOpacity="0.22" />
              <rect x="122" y="25.5" width="14" height="5" rx="2.5" fill="currentColor" fillOpacity="0.22" />
            </svg>
          </div>

          <div className="mt-3 sm:mt-4">
            <h3 className="font-serif text-[16.5px] leading-tight text-slate-950 sm:text-[22px] sm:leading-snug dark:text-white">
              High-Res Reference Diagrams
            </h3>
            <p className="mt-1 text-[11px] leading-snug text-slate-600 sm:mt-1.5 sm:text-[12.5px] sm:leading-relaxed dark:text-slate-300/85">
              Clean anatomical compartments, pathways, and slide maps built for
              fast recall.
            </p>
          </div>
        </LiquidCard>

        {/* Card D: Light & Dark Study PDFs */}
        <LiquidCard
          accentRgb="16, 185, 129"
          accentRim
          className="group flex flex-col justify-between overflow-hidden rounded-[20px] p-3.5 hover:-translate-y-1 sm:rounded-[26px] sm:p-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
            style={{
              background:
                "radial-gradient(72% 62% at 96% 4%, rgba(5, 150, 105, 0.15) 0%, rgba(245, 158, 11, 0.06) 48%, transparent 78%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-60 transition-opacity duration-300 group-hover:opacity-100 dark:block"
            style={{
              background:
                "radial-gradient(60% 52% at 96% 4%, rgba(16, 185, 129, 0.14) 0%, rgba(245, 158, 11, 0.04) 48%, transparent 78%)",
            }}
          />
          <div className="grid grid-cols-2 gap-1 sm:gap-1.5">
            <div className="rounded-lg border border-amber-500/25 bg-white p-1.5 shadow-xs sm:rounded-xl sm:p-2.5">
              <div className="flex items-center gap-0.5 text-amber-600 sm:gap-1">
                <Sun className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                <span className="text-[7.5px] font-bold tracking-wider sm:text-[9px]">LIGHT</span>
              </div>
              <div className="mt-1.5 space-y-1 sm:mt-2">
                <div className="h-1 w-full rounded-full bg-slate-900/18" />
                <div className="h-1 w-3/4 rounded-full bg-slate-900/12" />
                <div className="h-1 w-4/5 rounded-full bg-emerald-500/40" />
              </div>
            </div>
            <div className="rounded-lg border border-white/15 bg-[#080E1B] p-1.5 sm:rounded-xl sm:p-2.5">
              <div className="flex items-center gap-0.5 text-emerald-400 sm:gap-1">
                <Moon className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                <span className="text-[7.5px] font-bold tracking-wider sm:text-[9px]">DARK</span>
              </div>
              <div className="mt-1.5 space-y-1 sm:mt-2">
                <div className="h-1 w-full rounded-full bg-white/25" />
                <div className="h-1 w-3/4 rounded-full bg-white/15" />
                <div className="h-1 w-4/5 rounded-full bg-emerald-400/50" />
              </div>
            </div>
          </div>

          <div className="mt-3 sm:mt-4">
            <h3 className="font-serif text-[16.5px] leading-tight text-slate-950 sm:text-[22px] sm:leading-snug dark:text-white">
              Light &amp; Dark Study PDFs
            </h3>
            <p className="mt-1 text-[11px] leading-snug text-slate-600 sm:mt-1.5 sm:text-[12.5px] sm:leading-relaxed dark:text-slate-300/85">
              Crisp sunlit sheets for printing &amp; iPad notes plus obsidian
              OLED night editions.
            </p>
          </div>
        </LiquidCard>
      </div>
    </section>
  );
}
