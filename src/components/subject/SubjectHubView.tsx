"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  HelpCircle,
  ListVideo,
  Moon,
  Play,
  Sparkles,
  Sun,
} from "lucide-react";
import { getLecturesBySubject, MODULES } from "@/data/curriculum";
import type { Lecture, ModuleId, SubjectMeta } from "@/types/curriculum";
import { SUBJECT_VISUALS } from "@/lib/subject-visuals";
import { useProgress } from "@/components/providers/ProgressProvider";
import { LiquidCard } from "@/components/ui/LiquidCard";

interface SubjectHubViewProps {
  subject: SubjectMeta;
  lectures?: Lecture[];
}

export function SubjectHubView({
  subject,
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
  const visual = SUBJECT_VISUALS[subject.id];

  return (
    <div>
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
              <div className="flex items-center gap-4 sm:gap-5">
                {/* Framed Frosted-Glass Subject Artwork Emblem */}
                <div
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border md:h-24 md:w-24 ${visual.emblemBorderClassName}`}
                  style={{ background: visual.fallbackGradient }}
                >
                  <Image
                    src={visual.imageSrc}
                    alt={visual.imageAlt}
                    fill
                    priority
                    quality={85}
                    sizes="(max-width: 768px) 80px, 96px"
                    className="object-cover object-center dark:brightness-[0.86] dark:contrast-[1.06] dark:saturate-[1.08]"
                  />
                  {/* Subtle glass specular sheen for seamless Light/Dark adaptation */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-slate-950/10 dark:from-white/10 dark:via-transparent dark:to-slate-950/35"
                  />
                </div>

                <div className="min-w-0">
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

                  <h1 className="mt-2.5 font-serif text-4xl leading-none tracking-tight text-slate-950 sm:text-5xl md:text-[54px] dark:text-white">
                    {subject.name}
                  </h1>
                </div>
              </div>

              <p
                className="mt-4 text-base font-medium"
                style={{ color: subject.accentHex }}
              >
                {subject.subtitle}
              </p>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300/90">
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
                className={`mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold ${visual.ctaClassName}`}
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
              className="grid grid-cols-1 gap-6 md:grid-cols-2"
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
                  <article key={lecture.id} className="h-full">
                    <LiquidCard
                      accentRgb={subject.accentRgb}
                      accentRim
                      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-5 hover:-translate-y-1 sm:p-6"
                    >
                      {/* Top Content: Metadata + Title + Description + Chapters Note */}
                      <div>
                        {/* Top Metadata Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="tabular-nums rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-wider uppercase"
                              style={{
                                backgroundColor: `rgba(${subject.accentRgb}, 0.14)`,
                                color: subject.accentHex,
                              }}
                            >
                              Lecture{" "}
                              {String(lecture.lectureNumber).padStart(2, "0")}
                            </span>

                            <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-white/75 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                              <Clock className="h-3 w-3" />
                              {lecture.durationLabel}
                            </span>

                            <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-white/75 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                              <HelpCircle className="h-3 w-3" />
                              {answeredCount > 0
                                ? `${correctCount}/${lecture.quickQuiz.length} Correct`
                                : `${lecture.quickQuiz.length} Quick MCQs`}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleWatched(lecture.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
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
                            <span>{isWatched ? "Watched" : "Mark Watched"}</span>
                          </button>
                        </div>

                        {/* Crisp Serif Title, Concise Description & Chapters Indexed Note */}
                        <h2 className="mt-4 font-serif text-[26px] leading-snug tracking-tight text-slate-950 sm:text-[28px] dark:text-white">
                          <Link
                            href={`/watch/${lecture.id}`}
                            className="transition-opacity hover:opacity-80"
                          >
                            {lecture.title}
                          </Link>
                        </h2>

                        <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
                          {lecture.subtitle}
                        </p>

                        <p className="tabular-nums mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                          <ListVideo
                            className="h-3.5 w-3.5"
                            style={{ color: subject.accentHex }}
                          />
                          <span>
                            {lecture.chapters.length} Chapters Indexed
                          </span>
                        </p>
                      </div>

                      {/* Bottom Grouped Study Resource Pills + Anchored Full-Width Subject CTA */}
                      <div className="mt-5">
                        {/* Neatly Grouped 2x2 Study Resource Pills */}
                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={lecture.notesPdf.lightUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.09] px-2.5 py-2 text-[11.5px] font-semibold text-amber-800 transition-colors hover:bg-amber-500/[0.16] dark:text-amber-200"
                          >
                            <Sun className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">Notes PDF · Light</span>
                          </a>

                          <a
                            href={lecture.notesPdf.darkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-900/12 bg-slate-900/[0.06] px-2.5 py-2 text-[11.5px] font-semibold text-slate-700 transition-colors hover:bg-slate-900/[0.12] dark:border-white/14 dark:bg-white/[0.07] dark:text-slate-200 dark:hover:bg-white/[0.13]"
                          >
                            <Moon className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">Notes PDF · Dark</span>
                          </a>

                          <a
                            href={lecture.mcqPdf.lightUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-500/25 bg-sky-500/[0.09] px-2.5 py-2 text-[11.5px] font-semibold text-sky-800 transition-colors hover:bg-sky-500/[0.16] dark:text-sky-200"
                          >
                            <FileText className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">MCQ PDF · Light</span>
                          </a>

                          <a
                            href={lecture.mcqPdf.darkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-500/25 bg-violet-500/[0.09] px-2.5 py-2 text-[11.5px] font-semibold text-violet-800 transition-colors hover:bg-violet-500/[0.16] dark:text-violet-200"
                          >
                            <FileText className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">MCQ PDF · Dark</span>
                          </a>
                        </div>

                        {/* Anchored Full-Width Subject-Colored Primary CTA */}
                        <div className="mt-4 border-t border-slate-900/8 pt-4 dark:border-white/8">
                          <Link
                            href={`/watch/${lecture.id}`}
                            className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[13.5px] font-semibold ${visual.ctaClassName}`}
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
