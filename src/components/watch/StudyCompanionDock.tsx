"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  HelpCircle,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  XCircle,
} from "lucide-react";
import type {
  Lecture,
  PdfAsset,
  QuizTier,
  SubjectId,
  SubjectMeta,
} from "@/types/curriculum";
import { SUBJECT_VISUALS } from "@/lib/subject-visuals";
import { useProgress } from "@/components/providers/ProgressProvider";
import { LiquidCard } from "@/components/ui/LiquidCard";

type DockTab = "notes" | "mcq-bank" | "quick-quiz";

const TIER_STYLES: Record<
  QuizTier,
  { label: string; dot: string; badgeClass: string }
> = {
  TRAP: {
    label: "TRAP",
    dot: "#F43F5E",
    badgeClass:
      "border-rose-500/30 bg-rose-500/12 text-rose-700 dark:text-rose-300",
  },
  "HIGH-YIELD": {
    label: "HIGH-YIELD",
    dot: "#F59E0B",
    badgeClass:
      "border-amber-500/30 bg-amber-500/12 text-amber-800 dark:text-amber-300",
  },
  "HIGH LEVEL": {
    label: "HIGH LEVEL",
    dot: "#8B5CF6",
    badgeClass:
      "border-violet-500/30 bg-violet-500/12 text-violet-700 dark:text-violet-300",
  },
  "WRITTEN KEY": {
    label: "WRITTEN KEY",
    dot: "#0EA5E9",
    badgeClass:
      "border-sky-500/30 bg-sky-500/12 text-sky-800 dark:text-sky-300",
  },
  CORE: {
    label: "CORE",
    dot: "#10B981",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
  },
};

const TIER_ORDER: QuizTier[] = [
  "TRAP",
  "HIGH-YIELD",
  "HIGH LEVEL",
  "WRITTEN KEY",
  "CORE",
];

function PdfVariantCards({
  asset,
  kindLabel,
  accentHex,
  subjectId,
}: {
  asset: PdfAsset;
  kindLabel: string;
  accentHex: string;
  subjectId: SubjectId;
}) {
  const visual = SUBJECT_VISUALS[subjectId];
  return (
    <div className="space-y-3">
      {/* Light Edition PDF Card (zero nested backdrop-filter) */}
      <div className="group relative overflow-hidden rounded-2xl border border-amber-500/22 bg-gradient-to-br from-white/95 via-amber-50/45 to-white/85 p-4 shadow-sm transition-colors hover:border-amber-500/40 dark:border-amber-400/20 dark:from-white/[0.08] dark:via-amber-500/[0.05] dark:to-white/[0.03]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/14 text-amber-600 dark:text-amber-300">
              <Sun className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold tracking-wider text-amber-700 uppercase dark:text-amber-300">
                  Light Mode PDF
                </span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Print &amp; Sunlit iPad
                </span>
              </div>
              <h4 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                {asset.title}
              </h4>
              <p className="tabular-nums mt-0.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                {asset.pages} pages · {asset.fileSize}
                {asset.itemCountLabel ? ` · ${asset.itemCountLabel}` : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex items-center gap-2">
          <a
            href={asset.lightUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ${visual.ctaClassName}`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Light {kindLabel}</span>
          </a>
          <a
            href={asset.lightUrl}
            download
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-slate-900/12 bg-white/85 text-slate-700 transition-colors hover:bg-slate-900/8 dark:border-white/14 dark:bg-white/8 dark:text-slate-200 dark:hover:bg-white/15"
            title={`Download Light ${kindLabel} PDF`}
            aria-label={`Download Light ${kindLabel} PDF`}
          >
            <Download className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Dark Edition PDF Card (zero nested backdrop-filter, pure CSS corner glow) */}
      <div className="group relative overflow-hidden rounded-2xl border border-slate-900/14 bg-gradient-to-br from-slate-900/[0.94] via-[#0B1222] to-[#060A14] p-4 text-white shadow-md transition-colors hover:border-slate-700 dark:border-white/14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(45% 65% at 96% 8%, ${accentHex}28 0%, transparent 72%)`,
          }}
        />
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10"
              style={{ color: accentHex }}
            >
              <Moon className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="text-[11px] font-bold tracking-wider uppercase"
                  style={{ color: accentHex }}
                >
                  Dark Mode PDF
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-[11px] font-medium text-slate-400">
                  OLED Night Study
                </span>
              </div>
              <h4 className="mt-1 text-sm font-semibold text-white">
                {asset.title}
              </h4>
              <p className="tabular-nums mt-0.5 text-[11.5px] font-medium text-slate-400">
                {asset.pages} pages · {asset.fileSize}
                {asset.itemCountLabel ? ` · ${asset.itemCountLabel}` : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="relative mt-3.5 flex items-center gap-2">
          <a
            href={asset.darkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ${visual.ctaClassName} subject-liquid-cta-on-dark`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Dark {kindLabel}</span>
          </a>
          <a
            href={asset.darkUrl}
            download
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-slate-200 transition-colors hover:bg-white/18"
            title={`Download Dark ${kindLabel} PDF`}
            aria-label={`Download Dark ${kindLabel} PDF`}
          >
            <Download className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

interface StudyCompanionDockProps {
  lecture: Lecture;
  subject: SubjectMeta;
}

export function StudyCompanionDock({
  lecture,
  subject,
}: StudyCompanionDockProps) {
  const [activeTab, setActiveTab] = useState<DockTab>("quick-quiz");
  const [openExplanations, setOpenExplanations] = useState<
    Record<string, boolean>
  >({});

  const {
    getLectureProgress,
    recordQuizAnswer,
    toggleBookmark,
    isBookmarked,
    resetLectureQuiz,
    hydrated,
  } = useProgress();

  const progress = hydrated ? getLectureProgress(lecture.id) : undefined;
  const quizAnswers = progress?.quizAnswers ?? {};

  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = lecture.quickQuiz.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;

  const toggleExplanation = (questionId: string) => {
    setOpenExplanations((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const tabs: {
    id: DockTab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    { id: "notes", label: "Study Notes", mobileLabel: "Notes", icon: FileText },
    { id: "mcq-bank", label: "MCQ Bank", mobileLabel: "MCQ Bank", icon: Target },
    {
      id: "quick-quiz",
      label: "Quick Quiz",
      mobileLabel: "Quiz",
      icon: HelpCircle,
      badge: `${lecture.quickQuiz.length}`,
    },
  ];

  return (
    <aside aria-label="Study Companion Dock">
      <LiquidCard
        accentRgb={subject.accentRgb}
        accentRim
        className="flex flex-col overflow-hidden rounded-[28px]"
      >
        {/* Dock Header */}
        <div className="border-b border-slate-900/8 px-4 pt-4 pb-3 dark:border-white/10">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: subject.accentHex }}
              />
              <span className="text-[11px] font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                Study Companion Dock
              </span>
            </div>
            <span className="tabular-nums text-[11px] font-semibold text-slate-400">
              L{String(lecture.lectureNumber).padStart(2, "0")} ·{" "}
              {subject.shortName}
            </span>
          </div>

          {/* Tab Bar with Spring Sliding Pill */}
          <div
            role="tablist"
            aria-label="Study Companion Tabs"
            className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-900/8 bg-slate-900/[0.04] p-1 dark:border-white/10 dark:bg-white/[0.04]"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex min-h-[44px] items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11.5px] font-semibold transition-colors sm:min-h-0 sm:gap-1.5 sm:px-2 sm:text-[12px] ${
                    isSelected
                      ? "text-slate-950 dark:text-white"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="study-dock-active-tab"
                      transition={{
                        type: "spring",
                        stiffness: 440,
                        damping: 35,
                      }}
                      className="liquid-pill-active absolute inset-0 -z-10 rounded-xl"
                    />
                  )}
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden truncate sm:inline">{tab.label}</span>
                  {tab.badge && (
                    <span
                      className="tabular-nums rounded-full px-1.5 py-0.2 text-[10.5px] font-bold"
                      style={{
                        backgroundColor: `rgba(${subject.accentRgb}, 0.16)`,
                        color: subject.accentHex,
                      }}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dock Content Area (natural page flow on mobile; contained scroll on desktop lg+) */}
        <div className="glass-scroll p-4 sm:p-5 lg:max-h-[760px] lg:overflow-y-auto">
          <AnimatePresence mode="wait">
            {/* TAB 1: STUDY NOTES */}
            {activeTab === "notes" && (
              <motion.div
                key="notes"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-5"
              >
                <PdfVariantCards
                  asset={lecture.notesPdf}
                  kindLabel="Notes"
                  accentHex={subject.accentHex}
                  subjectId={subject.id}
                />

                <div className="rounded-2xl border border-slate-900/8 bg-white/65 p-4 dark:border-white/10 dark:bg-white/[0.035]">
                  <div className="flex items-center gap-2">
                    <Sparkles
                      className="h-4 w-4"
                      style={{ color: subject.accentHex }}
                    />
                    <h4 className="text-[11px] font-bold tracking-wider text-slate-700 uppercase dark:text-slate-200">
                      High-Yield Key Takeaways
                    </h4>
                  </div>
                  <ul className="mt-3 space-y-2.5">
                    {lecture.highYieldSummary.map((point, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: subject.accentHex }}
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}

            {/* TAB 2: MCQ BANK */}
            {activeTab === "mcq-bank" && (
              <motion.div
                key="mcq-bank"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-5"
              >
                <PdfVariantCards
                  asset={lecture.mcqPdf}
                  kindLabel="MCQ Pack"
                  accentHex={subject.accentHex}
                  subjectId={subject.id}
                />

                <div className="rounded-2xl border border-slate-900/8 bg-white/65 p-4 dark:border-white/10 dark:bg-white/[0.035]">
                  <h4 className="tabular-nums text-[11px] font-bold tracking-wider text-slate-700 uppercase dark:text-slate-200">
                    5-Tier Exam Tagging System
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Every question in the PDF packs and interactive quiz carries
                    one of five precision difficulty &amp; exam-frequency tags:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {TIER_ORDER.map((tier) => {
                      const style = TIER_STYLES[tier];
                      return (
                        <span
                          key={tier}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold tracking-wider ${style.badgeClass}`}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: style.dot }}
                          />
                          {style.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 3: INTERACTIVE QUICK QUIZ */}
            {activeTab === "quick-quiz" && (
              <motion.div
                key="quick-quiz"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                {/* Quiz Score Bar */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-900/8 bg-white/70 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.045]">
                  <div>
                    <p className="tabular-nums text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {answeredCount === 0
                        ? `${lecture.quickQuiz.length} High-Yield Questions Ready`
                        : `Score: ${correctCount}/${lecture.quickQuiz.length} Correct (${answeredCount} answered)`}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tap an option for instant feedback · Tap{" "}
                      <span className="font-bold">?</span> for explanation
                    </p>
                  </div>

                  {answeredCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        resetLectureQuiz(lecture.id);
                        setOpenExplanations({});
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-900/10 bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:text-slate-950 dark:border-white/12 dark:bg-white/8 dark:text-slate-300 dark:hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                {/* Questions List (zero nested backdrop-filter on inner cards or option rows) */}
                <div className="space-y-4">
                  {lecture.quickQuiz.map((question, qIndex) => {
                    const tierStyle = TIER_STYLES[question.tier];
                    const selectedIdx = quizAnswers[question.id];
                    const hasAnswered = selectedIdx !== undefined;
                    const isCorrect = selectedIdx === question.correctIndex;
                    const isDrawerOpen = Boolean(openExplanations[question.id]);

                    return (
                      <div
                        key={question.id}
                        className="rounded-2xl border border-slate-900/8 bg-white/72 p-4 dark:border-white/10 dark:bg-white/[0.04]"
                      >
                        {/* Question Header */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="tabular-nums text-[11.5px] font-bold text-slate-400">
                              Q{String(qIndex + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider ${tierStyle.badgeClass}`}
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: tierStyle.dot }}
                              />
                              {tierStyle.label}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                toggleBookmark(lecture.id, question.id)
                              }
                              aria-pressed={
                                hydrated && isBookmarked(lecture.id, question.id)
                              }
                              aria-label={
                                hydrated && isBookmarked(lecture.id, question.id)
                                  ? `Remove bookmark for question ${qIndex + 1}`
                                  : `Bookmark question ${qIndex + 1} for review`
                              }
                              title={
                                hydrated && isBookmarked(lecture.id, question.id)
                                  ? "Saved to Mistakes & Saved Review"
                                  : "Save to Mistakes & Saved Review"
                              }
                              className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors sm:h-7 sm:w-7 ${
                                hydrated && isBookmarked(lecture.id, question.id)
                                  ? "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-300"
                                  : "border-slate-900/12 bg-white/85 text-slate-500 hover:border-slate-900/25 hover:text-slate-950 dark:border-white/14 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/14 dark:hover:text-white"
                              }`}
                            >
                              <Bookmark
                                className={`h-3.5 w-3.5 ${
                                  hydrated &&
                                  isBookmarked(lecture.id, question.id)
                                    ? "fill-current"
                                    : ""
                                }`}
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleExplanation(question.id)}
                              aria-expanded={isDrawerOpen}
                              aria-label={`Toggle explanation for question ${qIndex + 1}`}
                              title="Toggle clinical explanation"
                              className={`flex h-11 w-11 items-center justify-center rounded-full border text-xs font-bold transition-colors sm:h-7 sm:w-7 ${
                                isDrawerOpen
                                  ? "border-sky-500/40 bg-sky-500/18 text-sky-700 dark:text-sky-300"
                                  : "border-slate-900/12 bg-white/85 text-slate-600 hover:border-slate-900/25 hover:text-slate-950 dark:border-white/14 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/14 dark:hover:text-white"
                              }`}
                            >
                              ?
                            </button>
                          </div>
                        </div>

                        {/* Stem */}
                        <p className="tabular-nums mt-3 text-[13.5px] leading-relaxed font-medium text-slate-900 dark:text-slate-100">
                          {question.stem}
                        </p>

                        {/* Selectable Options (clean translucent rgba fills — zero nested blur) */}
                        <div className="mt-3 space-y-2">
                          {question.options.map((option, optIdx) => {
                            const letter = String.fromCharCode(65 + optIdx);
                            const isThisSelected = selectedIdx === optIdx;
                            const isThisCorrect =
                              optIdx === question.correctIndex;

                            let optionClass =
                              "border-slate-900/8 bg-white/80 text-slate-700 hover:border-slate-900/20 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-white/22 dark:hover:bg-white/[0.09]";

                            if (hasAnswered) {
                              if (isThisCorrect) {
                                optionClass =
                                  "border-emerald-500/45 bg-emerald-500/14 text-emerald-950 dark:border-emerald-400/45 dark:bg-emerald-500/16 dark:text-emerald-100";
                              } else if (isThisSelected && !isThisCorrect) {
                                optionClass =
                                  "border-rose-500/45 bg-rose-500/14 text-rose-950 dark:border-rose-400/45 dark:bg-rose-500/16 dark:text-rose-100";
                              } else {
                                optionClass =
                                  "border-slate-900/6 bg-white/40 text-slate-500 opacity-70 dark:border-white/6 dark:bg-white/[0.025] dark:text-slate-400";
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => {
                                  recordQuizAnswer(
                                    lecture.id,
                                    question.id,
                                    optIdx,
                                    optIdx === question.correctIndex
                                  );
                                }}
                                className={`tabular-nums flex min-h-[46px] w-full items-start gap-2.5 rounded-xl border px-3 py-3 text-left text-[13px] leading-snug transition-colors sm:min-h-0 sm:py-2.5 sm:text-[12.5px] ${optionClass}`}
                              >
                                <span
                                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10.5px] font-bold ${
                                    hasAnswered && isThisCorrect
                                      ? "bg-emerald-500 text-white"
                                      : hasAnswered &&
                                          isThisSelected &&
                                          !isThisCorrect
                                        ? "bg-rose-500 text-white"
                                        : "bg-slate-900/7 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                                  }`}
                                >
                                  {letter}
                                </span>
                                <span className="flex-1">{option}</span>
                                {hasAnswered && isThisCorrect && (
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                )}
                                {hasAnswered &&
                                  isThisSelected &&
                                  !isThisCorrect && (
                                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                  )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Instant Feedback Row */}
                        {hasAnswered && (
                          <div className="mt-2.5 flex items-center justify-between text-[11.5px]">
                            <span
                              className={`font-semibold ${
                                isCorrect
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : "text-rose-700 dark:text-rose-400"
                              }`}
                            >
                              {isCorrect
                                ? "Correct — locked in."
                                : `Incorrect — correct answer is ${String.fromCharCode(
                                    65 + question.correctIndex
                                  )}.`}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleExplanation(question.id)}
                              className="text-[11.5px] font-semibold text-sky-700 underline-offset-2 hover:underline dark:text-sky-400"
                            >
                              {isDrawerOpen
                                ? "Hide explanation"
                                : "Reveal explanation ?"}
                            </button>
                          </div>
                        )}

                        {/* Clickable '?' Explanation Reveal Drawer */}
                        <AnimatePresence initial={false}>
                          {isDrawerOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-3 rounded-xl border border-sky-500/20 bg-sky-500/[0.07] p-3 text-[12.5px] leading-relaxed text-slate-700 dark:border-sky-400/20 dark:bg-sky-500/[0.08] dark:text-slate-200">
                                <p className="text-[10.5px] font-bold tracking-wider text-sky-700 uppercase dark:text-sky-300">
                                  Explanation · Answer{" "}
                                  {String.fromCharCode(
                                    65 + question.correctIndex
                                  )}
                                </p>
                                <p className="mt-1">{question.explanation}</p>
                                {question.clinicalPearl && (
                                  <p className="mt-2 border-t border-sky-500/15 pt-2 text-[12px] font-medium text-slate-800 dark:text-sky-100">
                                    Clinical Pearl: {question.clinicalPearl}
                                  </p>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </LiquidCard>
    </aside>
  );
}
