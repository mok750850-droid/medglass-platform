"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookmarkCheck,
  Clock,
  FolderOpen,
  Moon,
  Stethoscope,
  Sun,
  Zap,
} from "lucide-react";
import {
  LECTURES as STATIC_LECTURES,
  SUBJECT_LIST as STATIC_SUBJECT_LIST,
  SUBJECTS as STATIC_SUBJECTS,
} from "@/data/curriculum";
import type { Lecture, SubjectId, SubjectMeta } from "@/types/curriculum";
import { useProgress } from "@/components/providers/ProgressProvider";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { QuickMixedQuizModal } from "@/components/toolkit/QuickMixedQuizModal";
import { AllPdfsVaultModal } from "@/components/toolkit/AllPdfsVaultModal";
import {
  buildReviewQueue,
  MistakesReviewModal,
} from "@/components/toolkit/MistakesReviewModal";
import { MiniClinicalCasesModal } from "@/components/toolkit/MiniClinicalCasesModal";

type ActiveToolkitModal = "quiz" | "pdfs" | "mistakes" | "cases" | null;

interface StudyToolkitBentoProps {
  lectures?: Lecture[];
  subjects?: SubjectMeta[];
  subjectMap?: Record<SubjectId, SubjectMeta>;
}

export function StudyToolkitBento({
  lectures = STATIC_LECTURES,
  subjects = STATIC_SUBJECT_LIST,
  subjectMap = STATIC_SUBJECTS,
}: StudyToolkitBentoProps) {
  const [activeModal, setActiveModal] = useState<ActiveToolkitModal>(null);
  const { store, hydrated } = useProgress();

  const reviewStats = useMemo(() => {
    if (!hydrated) {
      return { total: 0, mistakes: 0, bookmarks: 0 };
    }
    const queue = buildReviewQueue(lectures, subjectMap, store.lectures);
    return {
      total: queue.length,
      mistakes: queue.filter((i) => i.isMistake).length,
      bookmarks: queue.filter((i) => i.isBookmarked).length,
    };
  }, [hydrated, lectures, subjectMap, store.lectures]);

  const totalPdfCount = lectures.length * 4; // Light+Dark Notes & Light+Dark MCQs

  const handleCardKeyDown = (
    e: React.KeyboardEvent,
    modal: ActiveToolkitModal
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setActiveModal(modal);
    }
  };

  return (
    <>
      <section id="study-toolkit" className="mt-20 scroll-mt-24 bg-transparent sm:mt-24">
        <div className="mb-7 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-600/22 bg-violet-500/12 px-3 py-1 text-[11px] font-bold tracking-widest text-violet-700 uppercase dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-600 dark:bg-violet-400" />
              Study Toolkit
            </span>
            <h2 className="mt-2.5 font-serif text-3xl tracking-tight text-slate-950 sm:text-4xl dark:text-white">
              Interactive revision tools, one tap away.
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Timed drills · Full PDF vault · Smart retry · Clinical vignettes
          </span>
        </div>

        {/* Preserved 2x2 Mobile / 4-Col Desktop Glowing-Border Liquid Glass Bento Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {/* Card 1 (Blue Accent): Quick Mixed Quiz */}
          <LiquidCard
            accentRgb="56, 189, 248"
            accentRim
            role="button"
            tabIndex={0}
            aria-label="Launch Quick Mixed Quiz — 10-question timed mixed MCQ sprint"
            onClick={() => setActiveModal("quiz")}
            onKeyDown={(e) => handleCardKeyDown(e, "quiz")}
            className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[20px] p-3.5 text-left hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none sm:rounded-[26px] sm:p-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
              style={{
                background:
                  "radial-gradient(72% 62% at 96% 4%, rgba(2, 132, 199, 0.17) 0%, rgba(2, 132, 199, 0.05) 48%, transparent 78%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden opacity-60 transition-opacity duration-300 group-hover:opacity-100 dark:block"
              style={{
                background:
                  "radial-gradient(60% 52% at 96% 4%, rgba(56, 189, 248, 0.15) 0%, rgba(56, 189, 248, 0.03) 48%, transparent 78%)",
              }}
            />

            <div className="rounded-xl border border-slate-900/8 bg-white/80 p-2 sm:rounded-2xl sm:p-3 dark:border-white/10 dark:bg-white/[0.045]">
              <div className="flex items-center justify-between gap-1">
                <span className="tabular-nums truncate text-[8.5px] font-bold tracking-wider text-sky-700 uppercase sm:text-[10px] dark:text-sky-300">
                  10-Q SPRINT · 05:00
                </span>
                <Zap className="h-3 w-3 shrink-0 text-sky-500" />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1.5 sm:mt-2">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-violet-500" />
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                </div>
                <span className="tabular-nums inline-flex items-center gap-1 rounded-md bg-sky-500/14 px-1.5 py-0.5 text-[8.5px] font-bold text-sky-800 sm:text-[9.5px] dark:text-sky-200">
                  <Clock className="h-2.5 w-2.5" />
                  Timed
                </span>
              </div>
            </div>

            <div className="mt-3 sm:mt-4">
              <div className="flex items-center justify-between gap-1">
                <h3 className="font-serif text-[16.5px] leading-tight text-slate-950 sm:text-[22px] sm:leading-snug dark:text-white">
                  Quick Mixed Quiz
                </h3>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-sky-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-4 sm:w-4 dark:text-sky-400" />
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-600 sm:mt-1.5 sm:text-[12.5px] sm:leading-relaxed dark:text-slate-300/85">
                10-question timed MCQ sprint across all 4 subjects with instant
                rationale &amp; breakdown.
              </p>
            </div>
          </LiquidCard>

          {/* Card 2 (Emerald Accent): All PDFs Vault */}
          <LiquidCard
            accentRgb="16, 185, 129"
            accentRim
            role="button"
            tabIndex={0}
            aria-label="Open All PDFs Vault — filterable Light and Dark Notes and MCQ PDF library"
            onClick={() => setActiveModal("pdfs")}
            onKeyDown={(e) => handleCardKeyDown(e, "pdfs")}
            className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[20px] p-3.5 text-left hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none sm:rounded-[26px] sm:p-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
              style={{
                background:
                  "radial-gradient(72% 62% at 96% 4%, rgba(5, 150, 105, 0.17) 0%, rgba(16, 185, 129, 0.05) 48%, transparent 78%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden opacity-60 transition-opacity duration-300 group-hover:opacity-100 dark:block"
              style={{
                background:
                  "radial-gradient(60% 52% at 96% 4%, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.03) 48%, transparent 78%)",
              }}
            />

            <div className="rounded-xl border border-slate-900/8 bg-white/80 p-2 sm:rounded-2xl sm:p-3 dark:border-white/10 dark:bg-white/[0.045]">
              <div className="flex items-center justify-between gap-1">
                <span className="tabular-nums truncate text-[8.5px] font-bold tracking-wider text-emerald-700 uppercase sm:text-[10px] dark:text-emerald-300">
                  {totalPdfCount} PDF FILES
                </span>
                <FolderOpen className="h-3 w-3 shrink-0 text-emerald-500" />
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1 sm:mt-2 sm:gap-1.5">
                <span className="inline-flex items-center justify-center gap-0.5 rounded-md border border-amber-500/25 bg-white px-1 py-0.5 text-[8px] font-bold text-amber-700 sm:text-[9px]">
                  <Sun className="h-2.5 w-2.5" />
                  LIGHT
                </span>
                <span className="inline-flex items-center justify-center gap-0.5 rounded-md border border-white/15 bg-[#080E1B] px-1 py-0.5 text-[8px] font-bold text-emerald-400 sm:text-[9px]">
                  <Moon className="h-2.5 w-2.5" />
                  DARK
                </span>
              </div>
            </div>

            <div className="mt-3 sm:mt-4">
              <div className="flex items-center justify-between gap-1">
                <h3 className="font-serif text-[16.5px] leading-tight text-slate-950 sm:text-[22px] sm:leading-snug dark:text-white">
                  All PDFs Vault
                </h3>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-emerald-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-4 sm:w-4 dark:text-emerald-400" />
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-600 sm:mt-1.5 sm:text-[12.5px] sm:leading-relaxed dark:text-slate-300/85">
                Filterable library with one-click Light &amp; Dark Notes and MCQ
                PDFs for all 4 subjects.
              </p>
            </div>
          </LiquidCard>

          {/* Card 3 (Crimson Accent): Mistakes & Saved Review */}
          <LiquidCard
            accentRgb="255, 77, 109"
            accentRim
            role="button"
            tabIndex={0}
            aria-label="Open Mistakes and Saved Review — focused retry session"
            onClick={() => setActiveModal("mistakes")}
            onKeyDown={(e) => handleCardKeyDown(e, "mistakes")}
            className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[20px] p-3.5 text-left hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none sm:rounded-[26px] sm:p-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
              style={{
                background:
                  "radial-gradient(72% 62% at 96% 4%, rgba(225, 29, 72, 0.16) 0%, rgba(225, 29, 72, 0.05) 48%, transparent 78%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden opacity-60 transition-opacity duration-300 group-hover:opacity-100 dark:block"
              style={{
                background:
                  "radial-gradient(60% 52% at 96% 4%, rgba(255, 77, 109, 0.15) 0%, rgba(255, 77, 109, 0.03) 48%, transparent 78%)",
              }}
            />

            <div className="rounded-xl border border-slate-900/8 bg-white/80 p-2 sm:rounded-2xl sm:p-3 dark:border-white/10 dark:bg-white/[0.045]">
              <div className="flex items-center justify-between gap-1">
                <span className="tabular-nums truncate text-[8.5px] font-bold tracking-wider text-rose-700 uppercase sm:text-[10px] dark:text-rose-300">
                  {reviewStats.total} TO REVIEW
                </span>
                <BookmarkCheck className="h-3 w-3 shrink-0 text-rose-500" />
              </div>
              <div className="tabular-nums mt-1.5 flex items-center gap-1.5 text-[9px] font-semibold sm:mt-2 sm:text-[10px]">
                <span className="rounded-md bg-rose-500/14 px-1.5 py-0.5 text-rose-800 dark:text-rose-200">
                  {reviewStats.mistakes} Missed
                </span>
                <span className="rounded-md bg-amber-500/14 px-1.5 py-0.5 text-amber-800 dark:text-amber-200">
                  {reviewStats.bookmarks} Saved
                </span>
              </div>
            </div>

            <div className="mt-3 sm:mt-4">
              <div className="flex items-center justify-between gap-1">
                <h3 className="font-serif text-[16.5px] leading-tight text-slate-950 sm:text-[22px] sm:leading-snug dark:text-white">
                  Mistakes &amp; Saved Review
                </h3>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-rose-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-4 sm:w-4 dark:text-rose-400" />
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-600 sm:mt-1.5 sm:text-[12.5px] sm:leading-relaxed dark:text-slate-300/85">
                Auto-tracks missed &amp; bookmarked MCQs with cloud sync and
                focused retry mode.
              </p>
            </div>
          </LiquidCard>

          {/* Card 4 (Purple Accent): Mini Clinical Cases */}
          <LiquidCard
            accentRgb="167, 139, 250"
            accentRim
            role="button"
            tabIndex={0}
            aria-label="Open Mini Clinical Cases — step-by-step clinical vignette simulator"
            onClick={() => setActiveModal("cases")}
            onKeyDown={(e) => handleCardKeyDown(e, "cases")}
            className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[20px] p-3.5 text-left hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:outline-none sm:rounded-[26px] sm:p-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
              style={{
                background:
                  "radial-gradient(72% 62% at 96% 4%, rgba(124, 58, 237, 0.17) 0%, rgba(124, 58, 237, 0.05) 48%, transparent 78%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden opacity-60 transition-opacity duration-300 group-hover:opacity-100 dark:block"
              style={{
                background:
                  "radial-gradient(60% 52% at 96% 4%, rgba(167, 139, 250, 0.15) 0%, rgba(167, 139, 250, 0.03) 48%, transparent 78%)",
              }}
            />

            <div className="rounded-xl border border-slate-900/8 bg-white/80 p-2 sm:rounded-2xl sm:p-3 dark:border-white/10 dark:bg-white/[0.045]">
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-[8.5px] font-bold tracking-wider text-violet-700 uppercase sm:text-[10px] dark:text-violet-300">
                  4 PATIENT CASES
                </span>
                <Stethoscope className="h-3 w-3 shrink-0 text-violet-500" />
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1 sm:mt-2">
                {["D5W", "Femoral", "ATP", "Cartilage"].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-md border border-violet-500/25 bg-violet-500/10 px-1 py-0.5 text-[8px] font-semibold text-violet-800 sm:px-1.5 sm:text-[9px] dark:text-violet-200"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 sm:mt-4">
              <div className="flex items-center justify-between gap-1">
                <h3 className="font-serif text-[16.5px] leading-tight text-slate-950 sm:text-[22px] sm:leading-snug dark:text-white">
                  Mini Clinical Cases
                </h3>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-violet-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-4 sm:w-4 dark:text-violet-400" />
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-600 sm:mt-1.5 sm:text-[12.5px] sm:leading-relaxed dark:text-slate-300/85">
                Step-by-step bedside vignettes across all 4 subjects linked to
                the exact lecture.
              </p>
            </div>
          </LiquidCard>
        </div>
      </section>

      {/* ==================== 4 INTERACTIVE LIQUID GLASS TOOLKIT MODALS ==================== */}
      <QuickMixedQuizModal
        open={activeModal === "quiz"}
        onClose={() => setActiveModal(null)}
        lectures={lectures}
        subjectMap={subjectMap}
        onOpenMistakesReview={() => setActiveModal("mistakes")}
      />

      <AllPdfsVaultModal
        open={activeModal === "pdfs"}
        onClose={() => setActiveModal(null)}
        lectures={lectures}
        subjects={subjects}
        subjectMap={subjectMap}
      />

      <MistakesReviewModal
        open={activeModal === "mistakes"}
        onClose={() => setActiveModal(null)}
        lectures={lectures}
        subjectMap={subjectMap}
        onLaunchQuickQuiz={() => setActiveModal("quiz")}
      />

      <MiniClinicalCasesModal
        open={activeModal === "cases"}
        onClose={() => setActiveModal(null)}
      />
    </>
  );
}
