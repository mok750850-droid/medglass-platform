"use client";

import React from "react";
import { BookOpen, Layers, Moon, PenTool, Sun } from "lucide-react";
import { LiquidCard } from "@/components/ui/LiquidCard";

export function CapabilitiesBentoStrip() {
  return (
    <section className="cv-auto mt-20 sm:mt-24">
      <div className="mb-7 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="theme-eyebrow inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-widest uppercase">
            <span className="theme-dot h-1.5 w-1.5 rounded-full" />
            <span>Platform Capabilities</span>
          </span>
          <h2 className="mt-2.5 font-serif text-3xl tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            Engineered around how medical students{" "}
            <span className="hero-accent-gradient italic">
              actually revise.
            </span>
          </h2>
        </div>
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Department-faithful · Exam-structured
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card A: Verbatim Department Book Notes */}
        <LiquidCard
          accentRgb="59, 130, 246"
          accentRim
          className="group flex flex-col justify-between overflow-hidden rounded-[26px] p-5 hover:-translate-y-1"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
            style={{
              background:
                "radial-gradient(72% 62% at 96% 4%, rgba(37, 99, 235, 0.14) 0%, rgba(37, 99, 235, 0.04) 48%, transparent 78%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-65 transition-opacity duration-300 group-hover:opacity-100 dark:block"
            style={{
              background:
                "radial-gradient(60% 52% at 96% 4%, rgba(59, 130, 246, 0.16) 0%, rgba(59, 130, 246, 0.04) 48%, transparent 78%)",
            }}
          />
          <div className="theme-panel rounded-2xl border p-3">
            <div className="flex items-center justify-between">
              <span className="tabular-nums text-[10px] font-bold tracking-wider text-[#1D4ED8] uppercase dark:text-[#60A5FA]">
                DEPT BOOK · P.14
              </span>
              <BookOpen className="h-3 w-3 text-[#2563EB] dark:text-[#60A5FA]" />
            </div>
            <div className="mt-2 space-y-1.5">
              <div className="h-1.5 w-4/5 rounded-full bg-slate-900/15 dark:bg-white/20" />
              <div className="tabular-nums rounded-md bg-[#2563EB]/14 px-2 py-1 text-[10px] font-semibold text-[#1E3A8A] dark:bg-[#3B82F6]/22 dark:text-[#BFDBFE]">
                5% Dextrose → Hypotonic
              </div>
              <div className="h-1.5 w-3/5 rounded-full bg-slate-900/10 dark:bg-white/12" />
            </div>
          </div>

          <div className="mt-4">
            <h3 className="font-serif text-[22px] leading-snug text-slate-950 dark:text-white">
              Verbatim Department Book Notes
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
              Every line aligned with faculty book wording — zero missing
              details, zero fluff.
            </p>
          </div>
        </LiquidCard>

        {/* Card B: 5-Pattern Written Final Lock-In */}
        <LiquidCard
          accentRgb="59, 130, 246"
          accentRim
          className="group flex flex-col justify-between overflow-hidden rounded-[26px] p-5 hover:-translate-y-1"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
            style={{
              background:
                "radial-gradient(72% 62% at 96% 4%, rgba(37, 99, 235, 0.14) 0%, rgba(37, 99, 235, 0.04) 48%, transparent 78%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-65 transition-opacity duration-300 group-hover:opacity-100 dark:block"
            style={{
              background:
                "radial-gradient(60% 52% at 96% 4%, rgba(59, 130, 246, 0.16) 0%, rgba(59, 130, 246, 0.04) 48%, transparent 78%)",
            }}
          />
          <div className="theme-panel rounded-2xl border p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-wider text-[#1D4ED8] uppercase dark:text-[#60A5FA]">
                WRITTEN PATTERNS
              </span>
              <PenTool className="h-3 w-3 text-[#2563EB] dark:text-[#60A5FA]" />
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {["Enumerate", "Compare", "Give Reason", "Define", "Draw"].map(
                (pat) => (
                  <span
                    key={pat}
                    className="rounded-md border border-[#2563EB]/24 bg-[#2563EB]/10 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#1E40AF] dark:border-[#60A5FA]/28 dark:bg-[#3B82F6]/16 dark:text-[#BFDBFE]"
                  >
                    {pat}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="mt-4">
            <h3 className="font-serif text-[22px] leading-snug text-slate-950 dark:text-white">
              5-Pattern Written Final Lock-In
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
              Structured model answers tailored for enumerate, compare, and
              explain questions.
            </p>
          </div>
        </LiquidCard>

        {/* Card C: High-Res Reference Diagrams */}
        <LiquidCard
          accentRgb="59, 130, 246"
          accentRim
          className="group flex flex-col justify-between overflow-hidden rounded-[26px] p-5 hover:-translate-y-1"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
            style={{
              background:
                "radial-gradient(72% 62% at 96% 4%, rgba(37, 99, 235, 0.14) 0%, rgba(37, 99, 235, 0.04) 48%, transparent 78%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-65 transition-opacity duration-300 group-hover:opacity-100 dark:block"
            style={{
              background:
                "radial-gradient(60% 52% at 96% 4%, rgba(59, 130, 246, 0.16) 0%, rgba(59, 130, 246, 0.04) 48%, transparent 78%)",
            }}
          />
          <div className="theme-panel rounded-2xl border p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-wider text-[#1D4ED8] uppercase dark:text-[#60A5FA]">
                VECTOR ATLAS
              </span>
              <Layers className="h-3 w-3 text-[#2563EB] dark:text-[#60A5FA]" />
            </div>
            <svg
              viewBox="0 0 140 44"
              fill="none"
              className="mt-1.5 h-11 w-full text-[#2563EB] dark:text-[#60A5FA]"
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

          <div className="mt-4">
            <h3 className="font-serif text-[22px] leading-snug text-slate-950 dark:text-white">
              High-Res Reference Diagrams
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
              Clean anatomical compartments, pathways, and slide maps built for
              fast recall.
            </p>
          </div>
        </LiquidCard>

        {/* Card D: Light & Dark Study PDFs */}
        <LiquidCard
          accentRgb="59, 130, 246"
          accentRim
          className="group flex flex-col justify-between overflow-hidden rounded-[26px] p-5 hover:-translate-y-1"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
            style={{
              background:
                "radial-gradient(72% 62% at 96% 4%, rgba(37, 99, 235, 0.14) 0%, rgba(37, 99, 235, 0.04) 48%, transparent 78%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden opacity-65 transition-opacity duration-300 group-hover:opacity-100 dark:block"
            style={{
              background:
                "radial-gradient(60% 52% at 96% 4%, rgba(59, 130, 246, 0.16) 0%, rgba(59, 130, 246, 0.04) 48%, transparent 78%)",
            }}
          />
          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-xl border border-[#2563EB]/22 bg-white p-2.5 shadow-xs">
              <div className="flex items-center gap-1 text-[#2563EB]">
                <Sun className="h-3 w-3" />
                <span className="text-[9px] font-bold tracking-wider">LIGHT</span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="h-1 w-full rounded-full bg-slate-900/18" />
                <div className="h-1 w-3/4 rounded-full bg-slate-900/12" />
                <div className="h-1 w-4/5 rounded-full bg-[#2563EB]/45" />
              </div>
            </div>
            <div className="rounded-xl border border-[#60A5FA]/22 bg-[#071128] p-2.5">
              <div className="flex items-center gap-1 text-[#60A5FA]">
                <Moon className="h-3 w-3" />
                <span className="text-[9px] font-bold tracking-wider">DARK</span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="h-1 w-full rounded-full bg-white/25" />
                <div className="h-1 w-3/4 rounded-full bg-white/15" />
                <div className="h-1 w-4/5 rounded-full bg-[#60A5FA]/55" />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <h3 className="font-serif text-[22px] leading-snug text-slate-950 dark:text-white">
              Light &amp; Dark Study PDFs
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
              Crisp sunlit sheets for printing &amp; iPad notes plus obsidian
              OLED night editions.
            </p>
          </div>
        </LiquidCard>
      </div>
    </section>
  );
}
