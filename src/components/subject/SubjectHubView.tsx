"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Clock,
  FileText,
  HelpCircle,
  ListVideo,
  Moon,
  Play,
  Sparkles,
  Sun,
  Target,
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
    () => incomingLectures ?? getLecturesBySubject(subject.id),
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
          className={`subject-hero-card subject-hero-card-${subject.id} relative overflow-hidden rounded-[32px] p-6 sm:p-9`}
        >
          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-4 sm:gap-5">
                {/* Razor-Sharp High-DPI Frosted-Glass Artwork Showcase Frame */}
                <div
                  className={`relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border sm:h-28 sm:w-28 ${visual.emblemBorderClassName}`}
                  style={{ background: visual.fallbackGradient }}
                >
                  <Image
                    src={visual.imageSrc}
                    alt={visual.imageAlt}
                    width={384}
                    height={384}
                    quality={100}
                    unoptimized
                    priority
                    className="h-full w-full object-cover object-center dark:brightness-[0.9] dark:contrast-[1.06] dark:saturate-[1.08]"
                  />
                  {/* Subtle top glass specular bevel */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/60 dark:ring-white/22"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, transparent 38%, rgba(15,23,42,0.08) 100%)",
                    }}
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="tabular-nums rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider uppercase dark:hidden"
                      style={{
                        backgroundColor: `rgba(${subject.lightAccentRgb}, 0.13)`,
                        borderColor: `rgba(${subject.lightAccentRgb}, 0.24)`,
                        color: subject.lightAccentHex,
                      }}
                    >
                      Module 103
                    </span>
                    <span
                      className="tabular-nums hidden rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider uppercase dark:inline-flex"
                      style={{
                        backgroundColor: `rgba(${subject.accentRgb}, 0.18)`,
                        borderColor: `rgba(${subject.accentRgb}, 0.30)`,
                        color: subject.accentHex,
                      }}
                    >
                      Module 103
                    </span>
                    <span className="rounded-full border border-slate-900/10 bg-white/85 px-3 py-1 text-[11.5px] font-semibold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-white/12 dark:bg-slate-950/45 dark:text-slate-200 dark:shadow-none">
                      {subject.examWeight}
                    </span>
                  </div>

                  <h1 className="mt-2.5 font-serif text-4xl leading-none tracking-tight text-slate-950 sm:text-5xl md:text-[54px] dark:text-white">
                    {subject.name}
                  </h1>
                </div>
              </div>

              <p
                className="mt-4 text-base font-semibold dark:hidden"
                style={{ color: subject.lightAccentHex }}
              >
                {subject.subtitle}
              </p>
              <p
                className="mt-4 hidden text-base font-medium dark:block"
                style={{ color: subject.accentHex }}
              >
                {subject.subtitle}
              </p>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200/90">
                {subject.description}
              </p>
            </div>

            {/* Progress Summary Pill Card (zero nested backdrop-filter) */}
            <div className="w-full shrink-0 rounded-2xl border border-slate-900/10 bg-white/82 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] lg:w-72 dark:border-white/12 dark:bg-slate-950/45 dark:shadow-none">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Local Study Progress
                </span>
                <span
                  className="tabular-nums text-xs font-bold dark:hidden"
                  style={{ color: subject.lightAccentHex }}
                >
                  {watchedCount}/{module103Lectures.length} Watched
                </span>
                <span
                  className="tabular-nums hidden text-xs font-bold dark:inline"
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
              <div className="tabular-nums mt-3 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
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

      {/* ==================== CONNECTED VERTICAL CURRICULUM TRACK ==================== */}
      <section className="mt-7">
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
              className="relative"
            >
              {lectures.map((lecture, idx) => {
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
                const isLast = idx === lectures.length - 1;
                const lectureIndexLabel = String(lecture.lectureNumber).padStart(
                  2,
                  "0"
                );

                return (
                  <article
                    key={lecture.id}
                    className={`relative flex items-stretch gap-3.5 sm:gap-5 ${
                      isLast ? "" : "pb-5 sm:pb-6"
                    }`}
                  >
                    {/* LEFT RAIL: Editorial Glass Index Node + Vertical Illuminating Progress Track */}
                    <div className="relative flex w-11 shrink-0 flex-col items-center pt-1 sm:w-14">
                      <Link
                        href={`/watch/${lecture.id}`}
                        aria-label={`Open Lecture ${lectureIndexLabel}: ${lecture.title}`}
                        className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-2xl border font-serif text-xl leading-none tracking-tight transition-all duration-300 hover:scale-[1.04] sm:h-14 sm:w-14 sm:text-[26px] ${
                          isWatched
                            ? visual.watchedNodeClassName
                            : visual.unwatchedNodeClassName
                        }`}
                      >
                        <span className="tabular-nums">{lectureIndexLabel}</span>
                        {isWatched && (
                          <span
                            aria-hidden="true"
                            className="absolute -right-1 -bottom-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-white/80 bg-emerald-500 text-white shadow-sm dark:border-slate-950"
                          >
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                      </Link>

                      {/* Vertical Connecting Track Line */}
                      <div
                        aria-hidden="true"
                        className={`mt-2 w-[2px] flex-1 rounded-full transition-all duration-500 ${
                          isLast
                            ? "max-h-16 bg-gradient-to-b from-slate-900/12 to-transparent dark:from-white/14"
                            : "bg-slate-900/10 dark:bg-white/12"
                        }`}
                        style={
                          isWatched
                            ? {
                                background: isLast
                                  ? `linear-gradient(180deg, ${visual.lightHex} 0%, transparent 100%)`
                                  : `linear-gradient(180deg, ${visual.lightHex} 0%, ${visual.darkHex} 100%)`,
                                boxShadow: `0 0 12px rgba(${visual.lightRgb}, 0.52)`,
                              }
                            : undefined
                        }
                      />
                    </div>

                    {/* RIGHT PANEL: Asymmetric Liquid Glass Lecture Card */}
                    <LiquidCard
                      accentRgb={subject.accentRgb}
                      accentRim
                      className="group relative flex-1 overflow-hidden rounded-[26px] p-5 transition-transform duration-200 hover:-translate-y-0.5 sm:p-6"
                    >
                      {/* Clean Header Row: Metadata + Serif Title + Sleek Circular Mark Watched Toggle */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          {/* Compact Inline Metadata Strip */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                            <span
                              className="tabular-nums text-[11px] font-bold tracking-wider uppercase"
                              style={{ color: subject.accentHex }}
                            >
                              Lecture {lectureIndexLabel}
                            </span>

                            <span
                              aria-hidden="true"
                              className="h-1 w-1 rounded-full bg-slate-400/50"
                            />

                            <span className="tabular-nums inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                              <Clock className="h-3.5 w-3.5 opacity-75" />
                              {lecture.durationLabel}
                            </span>

                            <span className="tabular-nums inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                              <ListVideo className="h-3.5 w-3.5 opacity-75" />
                              {lecture.chapters.length} Chapters
                            </span>

                            <span className="tabular-nums inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                              <HelpCircle className="h-3.5 w-3.5 opacity-75" />
                              {answeredCount > 0
                                ? `Quiz: ${correctCount}/${lecture.quickQuiz.length}`
                                : `${lecture.quickQuiz.length} Quick MCQs`}
                            </span>
                          </div>

                          {/* Crisp Editorial Serif Title */}
                          <h2 className="mt-2 font-serif text-[25px] leading-snug tracking-tight text-slate-950 sm:text-[30px] dark:text-white">
                            <Link
                              href={`/watch/${lecture.id}`}
                              className="transition-opacity hover:opacity-80"
                            >
                              {lecture.title}
                            </Link>
                          </h2>
                        </div>

                        {/* Sleek Circular Mark Watched Toggle */}
                        <button
                          type="button"
                          onClick={() => toggleWatched(lecture.id)}
                          aria-pressed={isWatched}
                          aria-label={
                            isWatched
                              ? `Unmark ${lecture.title} as watched`
                              : `Mark ${lecture.title} as watched`
                          }
                          title={isWatched ? "Marked as Watched" : "Mark as Watched"}
                          className={`group/watch flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                            isWatched
                              ? "border-emerald-500/45 bg-emerald-500/18 text-emerald-700 shadow-[0_6px_18px_-6px_rgba(16,185,129,0.45)] hover:bg-emerald-500/24 dark:border-emerald-400/45 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : "border-slate-900/12 bg-white/70 text-slate-400 hover:border-slate-900/25 hover:bg-white/95 hover:text-slate-800 dark:border-white/14 dark:bg-white/[0.05] dark:text-slate-400 dark:hover:border-white/28 dark:hover:bg-white/[0.1] dark:hover:text-white"
                          }`}
                        >
                          <Check
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isWatched
                                ? "scale-105 stroke-[2.6]"
                                : "scale-95 stroke-[2] opacity-65 group-hover/watch:opacity-100"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Concise 2-Line Summary */}
                      <p className="mt-2 line-clamp-2 max-w-3xl text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
                        {lecture.subtitle}
                      </p>

                      {/* Bottom Action Bar: 2 Compact Grouped Micro-Docks + Jewel Liquid Glass CTA */}
                      <div className="mt-5 flex flex-col gap-3 border-t border-slate-900/8 pt-4 lg:flex-row lg:items-center lg:justify-between dark:border-white/8">
                        {/* TWO Compact Grouped Glass Micro-Docks */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          {/* Micro-Dock 1: Notes PDF [Light | Dark] */}
                          <div className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/65 py-1 pr-1.5 pl-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:border-white/12 dark:bg-white/[0.05] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
                              <FileText className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
                              <span>Notes PDF</span>
                            </span>
                            <div className="inline-flex items-center gap-0.5 rounded-full bg-slate-900/[0.055] p-0.5 dark:bg-white/[0.07]">
                              <a
                                href={lecture.notesPdf.lightUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition-colors hover:bg-white/90 hover:shadow-xs dark:text-amber-200 dark:hover:bg-white/14"
                              >
                                <Sun className="h-3 w-3" />
                                <span>Light</span>
                              </a>
                              <a
                                href={lecture.notesPdf.darkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-900/10 dark:text-slate-200 dark:hover:bg-white/14"
                              >
                                <Moon className="h-3 w-3" />
                                <span>Dark</span>
                              </a>
                            </div>
                          </div>

                          {/* Micro-Dock 2: MCQ PDF [Light | Dark] */}
                          <div className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/65 py-1 pr-1.5 pl-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:border-white/12 dark:bg-white/[0.05] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-700 dark:text-slate-200">
                              <Target className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
                              <span>MCQ PDF</span>
                            </span>
                            <div className="inline-flex items-center gap-0.5 rounded-full bg-slate-900/[0.055] p-0.5 dark:bg-white/[0.07]">
                              <a
                                href={lecture.mcqPdf.lightUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-sky-800 transition-colors hover:bg-white/90 hover:shadow-xs dark:text-sky-200 dark:hover:bg-white/14"
                              >
                                <Sun className="h-3 w-3" />
                                <span>Light</span>
                              </a>
                              <a
                                href={lecture.mcqPdf.darkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-violet-800 transition-colors hover:bg-slate-900/10 dark:text-violet-200 dark:hover:bg-white/14"
                              >
                                <Moon className="h-3 w-3" />
                                <span>Dark</span>
                              </a>
                            </div>
                          </div>
                        </div>

                        {/* Full Subject-Colored Translucent Apple Liquid Glass "Start Watching" Pill */}
                        <Link
                          href={`/watch/${lecture.id}`}
                          className={`subject-watch-capsule subject-liquid-cta-${subject.id} group/cta inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold tracking-tight text-white lg:w-auto`}
                        >
                          <Play className="h-3.5 w-3.5 shrink-0 fill-current text-white transition-transform duration-200 group-hover/cta:scale-110" />
                          <span>
                            {isWatched ? "Rewatch Lecture" : "Start Watching"}
                          </span>
                        </Link>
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
