"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { QuizTier } from "@/types/curriculum";
import { LiquidCard } from "@/components/ui/LiquidCard";

interface TierShowcaseItem {
  tier: QuizTier;
  dot: string;
  accentRgb: string;
  badgeClass: string;
  lightActivePillClass: string;
  lightActiveTextClass: string;
  examRole: string;
  subjectLabel: string;
  lectureHref: string;
  stem: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

const TIER_SHOWCASE: TierShowcaseItem[] = [
  {
    tier: "TRAP",
    dot: "#E11D48",
    accentRgb: "225, 29, 72",
    badgeClass:
      "border-rose-500/30 bg-rose-500/12 text-rose-700 dark:text-rose-300",
    lightActivePillClass:
      "bg-rose-500/[0.15] ring-1 ring-rose-500/30 dark:bg-white/15 dark:ring-0",
    lightActiveTextClass: "text-rose-700 dark:text-white",
    examRole:
      "Disarms department trick distractors and 'except / false' reversals that cost top students easy MCQ marks and Written Final definitions.",
    subjectLabel: "Anatomy · Fascia & Compartments of the Thigh",
    lectureHref: "/watch/m103-anat-l1",
    stem: "Which neurovascular structure lies INSIDE the femoral triangle but strictly OUTSIDE the fascial compartments of the femoral sheath?",
    options: [
      "Femoral artery",
      "Femoral vein",
      "Femoral nerve",
      "Deep inguinal lymph node of Cloquet",
    ],
    correctIndex: 2,
    explanation:
      "The femoral sheath encloses only the femoral artery, femoral vein, and femoral canal — the femoral nerve sits lateral and completely outside the sheath.",
  },
  {
    tier: "HIGH LEVEL",
    dot: "#7C3AED",
    accentRgb: "124, 58, 237",
    badgeClass:
      "border-violet-500/30 bg-violet-500/12 text-violet-700 dark:text-violet-300",
    lightActivePillClass:
      "bg-violet-500/[0.15] ring-1 ring-violet-500/30 dark:bg-white/15 dark:ring-0",
    lightActiveTextClass: "text-violet-700 dark:text-white",
    examRole:
      "Trains multi-step clinical reasoning and cross-pathway synthesis required for curve-breaking end-of-module vignettes and 'Give Reason' essays.",
    subjectLabel: "Physiology · Cell Membrane Transport 1",
    lectureHref: "/watch/m103-phys-l1",
    stem: "A solute has a Staverman reflection coefficient (σ) of 0.0 across a capillary wall. If 300 mOsm/L of this solute is added to plasma, what effective osmotic pressure does it exert at equilibrium?",
    options: [
      "Full theoretical osmotic pressure predicted by van 't Hoff's law",
      "Half of the theoretical osmotic pressure",
      "Zero effective osmotic pressure because the solute equilibrates freely",
      "Negative osmotic pressure pulling solute into plasma",
    ],
    correctIndex: 2,
    explanation:
      "Effective osmotic pressure = σ · R · T · ΔC. At σ = 0 (freely permeable solute like urea), the solute penetrates freely and generates zero sustained osmotic water shift.",
  },
  {
    tier: "HIGH-YIELD",
    dot: "#D97706",
    accentRgb: "217, 119, 6",
    badgeClass:
      "border-amber-500/30 bg-amber-500/12 text-amber-800 dark:text-amber-300",
    lightActivePillClass:
      "bg-amber-500/[0.16] ring-1 ring-amber-500/30 dark:bg-white/15 dark:ring-0",
    lightActiveTextClass: "text-amber-800 dark:text-white",
    examRole:
      "Locks in the top 20% recurring department facts that appear in nearly every End-of-Module MCQ paper and short-answer Written Final table.",
    subjectLabel: "Biochemistry · Introduction to Metabolism",
    lectureHref: "/watch/m103-bioc-l1",
    stem: "Which phosphorylated intermediate has a HIGHER standard free energy of hydrolysis than ATP and drives direct substrate-level phosphorylation of ADP?",
    options: [
      "Glucose-6-phosphate (-3.3 kcal/mol)",
      "Glycerol-3-phosphate (-2.2 kcal/mol)",
      "Phosphoenolpyruvate / PEP (-14.8 kcal/mol)",
      "AMP (-3.4 kcal/mol)",
    ],
    correctIndex: 2,
    explanation:
      "PEP (-14.8 kcal/mol), 1,3-BPG (-11.8 kcal/mol), and creatine phosphate (-10.3 kcal/mol) exceed ATP (-7.3 kcal/mol), transferring phosphate directly onto ADP.",
  },
  {
    tier: "WRITTEN KEY",
    dot: "#0284C7",
    accentRgb: "2, 132, 199",
    badgeClass:
      "border-sky-500/30 bg-sky-500/12 text-sky-800 dark:text-sky-300",
    lightActivePillClass:
      "bg-sky-500/[0.16] ring-1 ring-sky-600/30 dark:bg-white/15 dark:ring-0",
    lightActiveTextClass: "text-sky-800 dark:text-white",
    examRole:
      "Mirrors exact verbatim phrasing, comparison tables, and bullet points graded by examiners on Written Final 'Enumerate / Compare / Explain' questions.",
    subjectLabel: "Histology · Histology of the Cartilage",
    lectureHref: "/watch/m103-hist-l1",
    stem: "Why does the territorial (capsular) matrix immediately surrounding lacunae stain MORE intensely basophilic than the interterritorial matrix in hyaline cartilage?",
    options: [
      "Higher concentration of sulfated glycosaminoglycans (proteoglycans) and lower collagen density",
      "Dense accumulation of acidophilic Type I collagen bundles",
      "Abundant fenestrated capillaries hugging each lacuna",
      "Intracellular melanin deposition by mature chondrocytes",
    ],
    correctIndex: 0,
    explanation:
      "Territorial matrix around isogenous nests is rich in negatively charged sulfated GAGs (chondroitin & keratan sulfate on aggrecan) and poorer in collagen, binding hematoxylin intensely.",
  },
  {
    tier: "CORE",
    dot: "#059669",
    accentRgb: "5, 150, 105",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
    lightActivePillClass:
      "bg-emerald-500/[0.15] ring-1 ring-emerald-600/30 dark:bg-white/15 dark:ring-0",
    lightActiveTextClass: "text-emerald-800 dark:text-white",
    examRole:
      "Cements non-negotiable baseline definitions, stains, nerves, and pathway anchors so you never lose foundational marks under exam time pressure.",
    subjectLabel: "Histology · Histology of the Cartilage",
    lectureHref: "/watch/m103-hist-l1",
    stem: "Which histological stain selectively highlights the dense branching elastic fiber meshwork of elastic cartilage (epiglottis, pinna) dark brown-black?",
    options: [
      "Verhoeff or Orcein stain",
      "Prussian blue iron stain",
      "Oil Red O lipid stain",
      "Nissl cresyl violet stain",
    ],
    correctIndex: 0,
    explanation:
      "Routine H&E poorly differentiates elastic fibers; Orcein (brown-red) and Verhoeff–van Gieson (black) selectively reveal elastic cartilage's branching fiber network.",
  },
];

export function SmartMcqShowcase() {
  const [activeTier, setActiveTier] = useState<QuizTier>("TRAP");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const current =
    TIER_SHOWCASE.find((item) => item.tier === activeTier) ?? TIER_SHOWCASE[0];
  const selected = answers[current.tier];
  const hasAnswered = selected !== undefined;
  const isRevealed = Boolean(revealed[current.tier]) || hasAnswered;

  return (
    <section className="cv-auto mt-20 sm:mt-24">
      <div className="mb-7 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="theme-eyebrow tabular-nums inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-widest uppercase">
            <Sparkles className="theme-ink h-3.5 w-3.5" />
            <span>5-Tier Smart MCQ Architecture</span>
          </span>
          <h2 className="mt-2.5 font-serif text-4xl tracking-tight text-slate-950 sm:text-[44px] dark:text-white">
            Every question tagged by{" "}
            <span className="hero-accent-gradient italic">exam intent.</span>
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
          Switch between our 5 exam tiers to preview real Module 103 questions
          engineered for both End-of-Module MCQs and Written Finals.
        </p>
      </div>

      {/* Tier Selector Pills (smooth horizontal scroll on mobile without scrollbar clutter) */}
      <div className="-mx-4 mb-5 px-4 sm:mx-0 sm:px-0">
        <div
          role="tablist"
          aria-label="5-Tier Smart MCQ System"
          className="liquid-pill no-scrollbar flex w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full p-1.5 sm:inline-flex sm:w-auto sm:flex-wrap"
        >
          {TIER_SHOWCASE.map((item) => {
            const isSelected = activeTier === item.tier;
            return (
              <button
                key={item.tier}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTier(item.tier)}
                className={`relative min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[11.5px] font-bold tracking-wider transition-colors sm:min-h-0 ${
                  isSelected
                    ? item.lightActiveTextClass
                    : "text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="smart-mcq-tier-pill"
                    transition={{ type: "spring", stiffness: 440, damping: 35 }}
                    className={`liquid-pill-active absolute inset-0 -z-10 rounded-full ${item.lightActivePillClass}`}
                  />
                )}
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.dot }}
                  />
                  {item.tier}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Showcase Card (richer Sapphire-tinted frosted glass for visual hierarchy) */}
      <LiquidCard
        accentRgb="59, 130, 246"
        accentRim
        className="liquid-glass-featured overflow-hidden rounded-[30px] p-6 sm:p-8"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.tier}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-7 lg:grid-cols-12"
          >
            {/* Left Info Panel (5 cols) */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-5">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider ${current.badgeClass}`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: current.dot }}
                  />
                  {current.tier}
                </span>

                <h3 className="mt-4 font-serif text-3xl leading-tight text-slate-950 dark:text-white">
                  Built for End-of-Module MCQs &amp; Written Finals
                </h3>

                <p className="mt-3 text-[14.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {current.examRole}
                </p>
              </div>

              <div className="space-y-3 border-t border-slate-900/8 pt-4 dark:border-white/10">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Source Lecture:{" "}
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {current.subjectLabel}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={current.lectureHref}
                    className="crystal-cta inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:min-h-0"
                  >
                    <span>Practice Full Lecture Quiz</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {!isRevealed && (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealed((prev) => ({
                          ...prev,
                          [current.tier]: true,
                        }))
                      }
                      className="liquid-chip inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-800 sm:min-h-0 dark:text-slate-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Reveal Key</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Interactive Example Question Panel (7 cols, Sapphire-tinted frosted panel) */}
            <div className="theme-panel rounded-2xl border p-5 lg:col-span-7">
              <p className="tabular-nums text-[14.5px] leading-relaxed font-semibold text-slate-900 dark:text-white">
                {current.stem}
              </p>

              <div className="mt-4 space-y-2">
                {current.options.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isThisSelected = selected === idx;
                  const isThisCorrect = idx === current.correctIndex;

                  let optClass =
                    "border-[rgba(var(--theme-accent-rgb),0.24)] bg-[rgba(var(--theme-accent-rgb),0.08)] text-slate-800 hover:border-[rgba(var(--theme-accent-rgb),0.45)] hover:bg-[rgba(var(--theme-accent-rgb),0.15)] dark:border-[rgba(var(--theme-accent-rgb),0.28)] dark:bg-[rgba(8,12,24,0.44)] dark:text-slate-100 dark:hover:border-[rgba(var(--theme-accent-rgb),0.50)] dark:hover:bg-[rgba(var(--theme-accent-rgb),0.18)]";

                  if (isRevealed) {
                    if (isThisCorrect) {
                      optClass =
                        "border-emerald-500/50 bg-emerald-500/18 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/20 dark:text-emerald-100";
                    } else if (isThisSelected && !isThisCorrect) {
                      optClass =
                        "border-rose-500/50 bg-rose-500/18 text-rose-950 dark:border-rose-400/50 dark:bg-rose-500/20 dark:text-rose-100";
                    } else {
                      optClass =
                        "border-[rgba(var(--theme-accent-rgb),0.14)] bg-[rgba(var(--theme-accent-rgb),0.04)] text-slate-500 opacity-65 dark:border-[rgba(var(--theme-accent-rgb),0.14)] dark:bg-[rgba(8,12,24,0.28)] dark:text-slate-400";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [current.tier]: idx,
                        }))
                      }
                      className={`tabular-nums flex min-h-[44px] w-full items-start gap-2.5 rounded-xl border px-3.5 py-3 text-left text-[13px] leading-snug transition-colors sm:min-h-0 sm:py-2.5 ${optClass}`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10.5px] font-bold ${
                          isRevealed && isThisCorrect
                            ? "bg-emerald-500 text-white"
                            : isRevealed && isThisSelected && !isThisCorrect
                              ? "bg-rose-500 text-white"
                              : "bg-[rgba(var(--theme-accent-rgb),0.16)] text-[var(--theme-ink-strong)]"
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="flex-1">{opt}</span>
                      {isRevealed && isThisCorrect && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {isRevealed && isThisSelected && !isThisCorrect && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isRevealed && (
                <div className="theme-panel mt-3.5 rounded-xl border p-3.5 text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-200">
                  <span className="theme-ink-strong text-[11px] font-bold tracking-wider uppercase">
                    Answer {String.fromCharCode(65 + current.correctIndex)} ·
                    Exam Explanation
                  </span>
                  <p className="mt-1">{current.explanation}</p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </LiquidCard>
    </section>
  );
}
