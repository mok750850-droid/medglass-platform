"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  FileText,
  PenTool,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { LiquidCard } from "@/components/ui/LiquidCard";

interface HeroSampleMcq {
  id: string;
  tag: string;
  subjectLabel: string;
  lectureHref: string;
  stem: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

const HERO_TRAPS: HeroSampleMcq[] = [
  {
    id: "d5w-trap",
    tag: "TRAP",
    subjectLabel: "Physiology · Cell Membrane Transport 1",
    lectureHref: "/watch/m103-phys-l1",
    stem: "5% Dextrose in water (D5W, ~278 mOsm/L) is infused IV. Once glucose enters cells and is metabolized, what happens to red blood cell volume?",
    options: [
      "Unchanged — D5W stays isotonic in vivo",
      "Cells shrink (crenate) from hyperosmolarity",
      "Cells swell — D5W becomes functionally hypotonic",
      "Immediate arrest of Na+/K+-ATPase",
    ],
    correctIndex: 2,
    explanation:
      "5% dextrose is iso-osmotic in the bag, NOT permanently isotonic in vivo. Glucose is rapidly taken up and metabolized to CO2 + H2O, leaving free water that lowers ECF tonicity and swells RBCs.",
  },
  {
    id: "hydrated-na-trap",
    tag: "TRAP",
    subjectLabel: "Physiology · Cell Membrane Transport 1",
    lectureHref: "/watch/m103-phys-l1",
    stem: "Unhydrated Na+ has a smaller atomic radius than K+. Why does hydrated Na+ diffuse MORE slowly through aqueous pores than hydrated K+?",
    options: [
      "Na+ carries a +2 charge in extracellular fluid",
      "Higher charge density binds a larger water hydration shell",
      "K+ diffuses directly through the lipid bilayer core",
      "Na+ binds covalently to membrane cholesterol",
    ],
    correctIndex: 1,
    explanation:
      "Na+'s smaller unhydrated radius concentrates positive charge more densely, pulling a bulkier hydration shell of water dipoles around it — making hydrated Na+ larger than hydrated K+.",
  },
];

export function HeroInteractiveQuizWidget() {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const mcq = HERO_TRAPS[questionIdx];
  const hasAnswered = selected !== null;
  const isCorrect = selected === mcq.correctIndex;

  const switchQuestion = (nextIdx: number) => {
    setQuestionIdx(nextIdx);
    setSelected(null);
    setShowExplanation(false);
  };

  return (
    <div className="relative mx-auto w-full max-w-[540px] sm:px-2 sm:pt-6 sm:pb-8">
      {/* Top-Right Floating Mini-Badge (clean inline row on mobile, floating corner on sm+) */}
      <div className="mb-2.5 flex justify-end sm:mb-0">
        <div className="liquid-pill pointer-events-auto inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 sm:absolute sm:top-0 sm:right-0 sm:z-20">
          <FileText className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
          <span className="text-[11px] font-semibold tracking-tight text-slate-800 dark:text-slate-100">
            Light &amp; Dark PDFs Included
          </span>
        </div>
      </div>

      {/* Main Playable Liquid Glass Preview Widget (richer Sapphire-tinted frosted glass for hierarchy) */}
      <LiquidCard
        accentRgb="59, 130, 246"
        accentRim
        className="liquid-glass-featured overflow-hidden rounded-[26px] p-4 sm:rounded-[28px] sm:p-6"
      >
        {/* Widget Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 pb-3.5 dark:border-white/10">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/12 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider text-rose-700 dark:text-rose-300">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              {mcq.tag}
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Try Live MCQ
            </span>
          </div>

          <div className="flex items-center gap-1">
            {HERO_TRAPS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => switchQuestion(idx)}
                className={`tabular-nums rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  questionIdx === idx
                    ? "liquid-pill-active text-slate-950 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {idx === 0 ? "5% Dextrose" : "Hydrated Na+"}
              </button>
            ))}
          </div>
        </div>

        {/* Subject context */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="tabular-nums text-[11.5px] font-semibold text-violet-700 dark:text-violet-300">
            {mcq.subjectLabel}
          </span>
          <button
            type="button"
            onClick={() => setShowExplanation((prev) => !prev)}
            aria-expanded={showExplanation}
            aria-label="Toggle live MCQ explanation"
            title="Reveal clinical explanation"
            className={`flex h-6.5 w-6.5 items-center justify-center rounded-full border text-[11.5px] font-bold transition-colors ${
              showExplanation
                ? "border-[rgba(var(--theme-accent-rgb),0.55)] bg-[rgba(var(--theme-accent-rgb),0.22)] text-[var(--theme-ink-strong)]"
                : "border-[rgba(var(--theme-accent-rgb),0.28)] bg-[rgba(var(--theme-accent-rgb),0.10)] text-[var(--theme-ink-strong)] hover:bg-[rgba(var(--theme-accent-rgb),0.18)]"
            }`}
          >
            ?
          </button>
        </div>

        {/* Stem */}
        <p className="tabular-nums mt-2.5 text-[14px] leading-relaxed font-semibold text-slate-900 dark:text-white">
          {mcq.stem}
        </p>

        {/* Clickable Options (clean translucent rgba fills — zero nested backdrop-filter) */}
        <div className="mt-3.5 space-y-2">
          {mcq.options.map((option, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const isSelectedOption = selected === idx;
            const isCorrectOption = idx === mcq.correctIndex;

            let btnClass =
              "border-[rgba(var(--theme-accent-rgb),0.24)] bg-[rgba(var(--theme-accent-rgb),0.08)] text-slate-800 hover:border-[rgba(var(--theme-accent-rgb),0.45)] hover:bg-[rgba(var(--theme-accent-rgb),0.15)] dark:border-[rgba(var(--theme-accent-rgb),0.28)] dark:bg-[rgba(8,12,24,0.44)] dark:text-slate-100 dark:hover:border-[rgba(var(--theme-accent-rgb),0.50)] dark:hover:bg-[rgba(var(--theme-accent-rgb),0.18)]";

            if (hasAnswered) {
              if (isCorrectOption) {
                btnClass =
                  "border-emerald-500/50 bg-emerald-500/18 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/20 dark:text-emerald-100";
              } else if (isSelectedOption && !isCorrectOption) {
                btnClass =
                  "border-rose-500/50 bg-rose-500/18 text-rose-950 dark:border-rose-400/50 dark:bg-rose-500/20 dark:text-rose-100";
              } else {
                btnClass =
                  "border-[rgba(var(--theme-accent-rgb),0.14)] bg-[rgba(var(--theme-accent-rgb),0.04)] text-slate-500 opacity-65 dark:border-[rgba(var(--theme-accent-rgb),0.14)] dark:bg-[rgba(8,12,24,0.28)] dark:text-slate-400";
              }
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelected(idx);
                  setShowExplanation(true);
                }}
                className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-xl border px-3 py-3 text-left text-[13px] leading-snug transition-colors sm:min-h-0 sm:py-2.5 sm:text-[12.5px] ${btnClass}`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10.5px] font-bold ${
                    hasAnswered && isCorrectOption
                      ? "bg-emerald-500 text-white"
                      : hasAnswered && isSelectedOption && !isCorrectOption
                        ? "bg-rose-500 text-white"
                        : "bg-[rgba(var(--theme-accent-rgb),0.16)] text-[var(--theme-ink-strong)]"
                  }`}
                >
                  {letter}
                </span>
                <span className="flex-1">{option}</span>
                {hasAnswered && isCorrectOption && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
                {hasAnswered && isSelectedOption && !isCorrectOption && (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback & Actions Row */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          {hasAnswered ? (
            <span
              className={`font-semibold ${
                isCorrect
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-rose-700 dark:text-rose-400"
              }`}
            >
              {isCorrect
                ? "Trap avoided — spot on."
                : `Classic trap — answer is ${String.fromCharCode(
                    65 + mcq.correctIndex
                  )}.`}
            </span>
          ) : (
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
              Select an answer to test yourself
            </span>
          )}

          <div className="flex items-center gap-2">
            {hasAnswered && (
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setShowExplanation(false);
                }}
                className="liquid-chip inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
            <Link
              href={mcq.lectureHref}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
            >
              <span>Open Lecture</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Explanation Drawer */}
        <AnimatePresence initial={false}>
          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 rounded-xl border border-[#2563EB]/24 bg-[#2563EB]/[0.08] p-3 text-[12px] leading-relaxed text-slate-700 dark:border-[#60A5FA]/26 dark:bg-[#3B82F6]/[0.12] dark:text-slate-200">
                <p className="text-[10.5px] font-bold tracking-wider text-[#1D4ED8] uppercase dark:text-[#93C5FD]">
                  Clinical Rationale · Key{" "}
                  {String.fromCharCode(65 + mcq.correctIndex)}
                </p>
                <p className="mt-1">{mcq.explanation}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </LiquidCard>

      {/* Bottom-Left Floating Mini-Badge (clean inline row on mobile, floating corner on sm+) */}
      <div className="mt-2.5 flex justify-start sm:mt-0">
        <div className="liquid-pill pointer-events-auto inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 sm:absolute sm:bottom-0 sm:left-0 sm:z-20">
          <PenTool className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
          <span className="text-[11px] font-semibold tracking-tight text-slate-800 dark:text-slate-100">
            Written-Final Lock-In
          </span>
        </div>
      </div>
    </div>
  );
}
