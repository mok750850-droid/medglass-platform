"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  HelpCircle,
  Moon,
  Play,
  Sparkles,
  Sun,
} from "lucide-react";
import {
  getLecturesBySubject,
  MODULES,
  SUBJECT_LIST as STATIC_SUBJECT_LIST,
} from "@/data/curriculum";
import type { Lecture, ModuleId, SubjectMeta } from "@/types/curriculum";
import { SubjectIcon } from "@/components/icons/MedicalIcons";
import { useProgress } from "@/components/providers/ProgressProvider";
import { LiquidCard } from "@/components/ui/LiquidCard";

interface SubjectHubViewProps {
  subject: SubjectMeta;
  subjects?: SubjectMeta[];
  lectures?: Lecture[];
}

export function SubjectHubView({
  subject,
  subjects = STATIC_SUBJECT_LIST,
  lectures: incomingLectures,
}: SubjectHubViewProps) {
  const [activeModule, setActiveModule] = useState<ModuleId>("module-103");
  const { getLectureProgress, toggleWatched, hydrated } = useProgress();

  const allSubjectLectures = useMemo(
    () =>
      incomingLectures ?? getLecturesBySubject(subject.id),
    [incomingLectures, subject.id]
  );

  const lectures = useMemo(
    () => allSubjectLectures.filter((l) => l.moduleId === activeModule),
    [allSubjectLectures, activeModule]
  );

  const module103Lectures = useMemo(
    () => allSubjectLectures.filter((l) => l.moduleId === "module-103"),
    [allSubjectLectures]
  );

  const watchedCount = hydrated
    ? module103Lectures.filter((l) => getLectureProgress(l.id).watched).length
    : 0;

  const activeModuleMeta = MODULES.find((m) => m.id === activeModule);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Top Breadcrumb + Quick Subject Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="liquid-pill inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950 sm:min-h-0 sm:px-3.5 sm:py-1.5 dark:text-slate-200 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Subjects</span>
        </Link>

        <div className="no-scrollbar flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:pb-0">
          {subjects.map((item) => {
            const isCurrent = item.id === subject.id;
            return (
              <Link
                key={item.id}
                href={`/module-103/${item.id}`}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:min-h-0 sm:px-3 sm:py-1 ${
                  isCurrent
                    ? "border border-slate-900/12 bg-white/90 text-slate-950 shadow-sm dark:border-white/20 dark:bg-white/12 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: item.accentHex }}
                />
                {item.shortName}
              </Link>
            );
          })}
        </div>
      </div>

      {/* ==================== SUBJECT-THEMED HEADER BANNER ==================== */}
      <section>
        <LiquidCard
          accentRgb={subject.accentRgb}
          accentRim
          className="relative overflow-hidden rounded-[32px] p-6 sm:p-9"
        >
          {/* Light Mode: Rich signature subject wash behind glass */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 dark:hidden"
            style={{
              background: `radial-gradient(64% 68% at 95% 8%, rgba(${subject.lightAccentRgb}, 0.22) 0%, rgba(${subject.lightAccentRgb}, 0.08) 46%, transparent 78%), radial-gradient(48% 52% at 6% 94%, rgba(${subject.lightAccentRgb}, 0.11) 0%, transparent 72%)`,
            }}
          />
          {/* Dark Mode: Restrained corner wash (untouched) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden dark:block"
            style={{
              background: `radial-gradient(50% 60% at 95% 8%, rgba(${subject.accentRgb}, 0.18) 0%, rgba(${subject.accentRgb}, 0.04) 50%, transparent 78%)`,
            }}
          />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="flex h-13 w-13 items-center justify-center rounded-2xl border"
                  style={{
                    backgroundColor: `rgba(${subject.accentRgb}, 0.14)`,
                    borderColor: `rgba(${subject.accentRgb}, 0.32)`,
                    color: subject.accentHex,
                  }}
                >
                  <SubjectIcon iconKey={subject.iconKey} className="h-7 w-7" />
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="tabular-nums rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase"
                    style={{
                      backgroundColor: `rgba(${subject.accentRgb}, 0.14)`,
                      color: subject.accentHex,
                    }}
                  >
                    Module 103
                  </span>
                  <span className="rounded-full border border-slate-900/10 bg-white/75 px-3 py-1 text-[11.5px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                    {subject.examWeight}
                  </span>
                </div>
              </div>

              <h1 className="mt-5 font-serif text-4xl tracking-tight text-slate-950 sm:text-5xl md:text-[56px] dark:text-white">
                {subject.name}
              </h1>
              <p
                className="mt-1.5 text-base font-medium"
                style={{ color: subject.accentHex }}
              >
                {subject.subtitle}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300/90">
                {subject.description}
              </p>
            </div>

            {/* Progress Summary Pill Card (zero nested backdrop-filter) */}
            <div className="w-full shrink-0 rounded-2xl border border-slate-900/8 bg-white/75 p-4 lg:w-72 dark:border-white/10 dark:bg-white/[0.05]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Local Study Progress
                </span>
                <span
                  className="tabular-nums text-xs font-bold"
                  style={{ color: subject.accentHex }}
                >
                  {watchedCount}/{module103Lectures.length} Watched
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-900/8 dark:bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${
                      module103Lectures.length > 0
                        ? Math.round(
                            (watchedCount / module103Lectures.length) * 100
                          )
                        : 0
                    }%`,
                    backgroundColor: subject.accentHex,
                  }}
                />
              </div>
              <div className="tabular-nums mt-3 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{subject.mcqPoolCount} Verified MCQs</span>
                <span>Light &amp; Dark PDFs</span>
              </div>
            </div>
          </div>
        </LiquidCard>
      </section>

      {/* ==================== MODULE FILTER PILLS ==================== */}
      <section className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div
          role="tablist"
          aria-label="Filter by Module"
          className="liquid-pill no-scrollbar flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full p-1.5 sm:inline-flex"
        >
          {MODULES.map((mod) => {
            const isSelected = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveModule(mod.id)}
                className={`tabular-nums relative min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:min-h-0 sm:text-[13px] ${
                  isSelected
                    ? "text-slate-950 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="module-filter-pill"
                    transition={{ type: "spring", stiffness: 440, damping: 35 }}
                    className="liquid-pill-active absolute inset-0 -z-10 rounded-full"
                  />
                )}
                <span className="flex items-center gap-1.5">
                  {mod.label}
                  {mod.status === "active" && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: subject.accentHex }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <p className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
          Showing {lectures.length}{" "}
          {lectures.length === 1 ? "lecture" : "lectures"} in{" "}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {activeModuleMeta?.label}
          </span>
        </p>
      </section>

      {/* ==================== LECTURE CARDS ==================== */}
      <section className="mt-6">
        <AnimatePresence mode="wait">
          {lectures.length === 0 ? (
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="liquid-glass rounded-[30px] px-6 py-14 text-center"
            >
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: `rgba(${subject.accentRgb}, 0.14)`,
                  color: subject.accentHex,
                }}
              >
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-serif text-3xl text-slate-950 dark:text-white">
                {activeModuleMeta?.label} — {subject.name} coming soon
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                {activeModuleMeta?.description} Module 103 is fully live and
                ready to study today.
              </p>
              <button
                type="button"
                onClick={() => setActiveModule("module-103")}
                className="crystal-cta mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold"
              >
                <span>Return to Module 103</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {lectures.map((lecture) => {
                const progress = hydrated
                  ? getLectureProgress(lecture.id)
                  : undefined;
                const isWatched = Boolean(progress?.watched);
                const answeredCount = progress
                  ? Object.keys(progress.quizAnswers).length
                  : 0;
                const correctCount = progress
                  ? lecture.quickQuiz.filter(
                      (q) => progress.quizAnswers[q.id] === q.correctIndex
                    ).length
                  : 0;

                return (
                  <article key={lecture.id}>
                    <LiquidCard
                      accentRgb={subject.accentRgb}
                      className="group relative overflow-hidden rounded-[28px] p-5 sm:p-7"
                    >
                      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                        {/* Left Content */}
                        <div className="min-w-0 flex-1">
                          {/* Meta Row */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="tabular-nums rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase"
                              style={{
                                backgroundColor: `rgba(${subject.accentRgb}, 0.14)`,
                                color: subject.accentHex,
                              }}
                            >
                              Lecture{" "}
                              {String(lecture.lectureNumber).padStart(2, "0")}
                            </span>

                            <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-white/75 px-2.5 py-1 text-[11.5px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                              <Clock className="h-3 w-3" />
                              {lecture.durationLabel}
                            </span>

                            <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-white/75 px-2.5 py-1 text-[11.5px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                              <HelpCircle className="h-3 w-3" />
                              {answeredCount > 0
                                ? `Quiz: ${correctCount}/${lecture.quickQuiz.length} Correct`
                                : `${lecture.quickQuiz.length} Quick MCQs`}
                            </span>

                            <button
                              type="button"
                              onClick={() => toggleWatched(lecture.id)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                                isWatched
                                  ? "border-emerald-500/30 bg-emerald-500/14 text-emerald-700 dark:text-emerald-300"
                                  : "border-slate-900/8 bg-white/70 text-slate-500 hover:border-slate-900/18 hover:text-slate-800 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-400 dark:hover:text-white"
                              }`}
                            >
                              {isWatched ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                <Circle className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {isWatched ? "Watched" : "Mark Watched"}
                              </span>
                            </button>
                          </div>

                          {/* Title & Subtitle */}
                          <h2 className="mt-3.5 font-serif text-2xl leading-tight tracking-tight text-slate-950 sm:text-[30px] dark:text-white">
                            <Link
                              href={`/watch/${lecture.id}`}
                              className="transition-colors hover:opacity-80"
                            >
                              {lecture.title}
                            </Link>
                          </h2>
                          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-slate-600 dark:text-slate-300/85">
                            {lecture.subtitle}
                          </p>

                          {/* Direct Light/Dark Notes PDF & MCQ PDF Badges */}
                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            <a
                              href={lecture.notesPdf.lightUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.09] px-3 py-1.5 text-[11.5px] font-semibold text-amber-800 transition-colors hover:bg-amber-500/[0.16] dark:text-amber-200"
                            >
                              <Sun className="h-3.5 w-3.5" />
                              <span>Notes PDF · Light</span>
                            </a>

                            <a
                              href={lecture.notesPdf.darkUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-900/12 bg-slate-900/[0.06] px-3 py-1.5 text-[11.5px] font-semibold text-slate-700 transition-colors hover:bg-slate-900/[0.12] dark:border-white/14 dark:bg-white/[0.07] dark:text-slate-200 dark:hover:bg-white/[0.13]"
                            >
                              <Moon className="h-3.5 w-3.5" />
                              <span>Notes PDF · Dark</span>
                            </a>

                            <span className="hidden h-4 w-px bg-slate-900/10 sm:inline-block dark:bg-white/12" />

                            <a
                              href={lecture.mcqPdf.lightUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/25 bg-sky-500/[0.09] px-3 py-1.5 text-[11.5px] font-semibold text-sky-800 transition-colors hover:bg-sky-500/[0.16] dark:text-sky-200"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>MCQ PDF · Light</span>
                            </a>

                            <a
                              href={lecture.mcqPdf.darkUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/25 bg-violet-500/[0.09] px-3 py-1.5 text-[11.5px] font-semibold text-violet-800 transition-colors hover:bg-violet-500/[0.16] dark:text-violet-200"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>MCQ PDF · Dark</span>
                            </a>
                          </div>
                        </div>

                        {/* Right Primary Action */}
                        <div className="flex shrink-0 flex-col items-stretch justify-between gap-3 border-t border-slate-900/8 pt-4 sm:flex-row sm:items-center lg:flex-col lg:items-end lg:border-t-0 lg:pt-0 dark:border-white/8">
                          <span className="tabular-nums text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                            {lecture.chapters.length} Chapters Indexed
                          </span>
                          <Link
                            href={`/watch/${lecture.id}`}
                            className="crystal-cta inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[13.5px] font-semibold sm:w-auto"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>
                              {isWatched ? "Rewatch Lecture" : "Start Watching"}
                            </span>
                          </Link>
                        </div>
                      </div>
                    </LiquidCard>
                  </article>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
