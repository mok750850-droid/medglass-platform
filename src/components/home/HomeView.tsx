"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Play,
  Sparkles,
  Target,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import {
  LECTURES as STATIC_LECTURES,
  SUBJECT_LIST as STATIC_SUBJECT_LIST,
  SUBJECTS as STATIC_SUBJECTS,
} from "@/data/curriculum";
import type { Lecture, SubjectId, SubjectMeta } from "@/types/curriculum";
import { SubjectIcon } from "@/components/icons/MedicalIcons";
import { useProgress } from "@/components/providers/ProgressProvider";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { HeroPearlGlassCenterpiece } from "@/components/home/HeroPearlGlassCenterpiece";
import { HeroInteractiveQuizWidget } from "@/components/home/HeroInteractiveQuizWidget";
import { LectureCoverThumbnail } from "@/components/home/LectureThumbnails";
import { SmartMcqShowcase } from "@/components/home/SmartMcqShowcase";
import { StudyToolkitBento } from "@/components/toolkit/StudyToolkitBento";

interface HomeViewProps {
  subjects?: SubjectMeta[];
  subjectMap?: Record<SubjectId, SubjectMeta>;
  lectures?: Lecture[];
}

export function HomeView({
  subjects = STATIC_SUBJECT_LIST,
  subjectMap = STATIC_SUBJECTS,
  lectures = STATIC_LECTURES,
}: HomeViewProps) {
  const { store, hydrated } = useProgress();
  const subjectsRailRef = useRef<HTMLDivElement>(null);
  const lecturesRailRef = useRef<HTMLDivElement>(null);
  const subjectsRafRef = useRef<number | null>(null);
  const lecturesRafRef = useRef<number | null>(null);
  const [activeSubjectSlide, setActiveSubjectSlide] = useState(0);
  const [activeLectureSlide, setActiveLectureSlide] = useState(0);

  useEffect(() => {
    return () => {
      if (subjectsRafRef.current !== null) cancelAnimationFrame(subjectsRafRef.current);
      if (lecturesRafRef.current !== null) cancelAnimationFrame(lecturesRafRef.current);
    };
  }, []);

  const syncRailIndex = useCallback(
    (
      rail: HTMLDivElement | null,
      rafRef: React.MutableRefObject<number | null>,
      setter: React.Dispatch<React.SetStateAction<number>>
    ) => {
      if (!rail) return;
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const children = Array.from(rail.children) as HTMLElement[];
        if (children.length === 0) return;
        const center = rail.scrollLeft + rail.clientWidth / 2;
        let closestIdx = 0;
        let closestDist = Number.POSITIVE_INFINITY;
        children.forEach((child, idx) => {
          const childCenter = child.offsetLeft + child.offsetWidth / 2;
          const dist = Math.abs(childCenter - center);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = idx;
          }
        });
        setter((prev) => (prev === closestIdx ? prev : closestIdx));
      });
    },
    []
  );

  const scrollRailTo = useCallback(
    (rail: HTMLDivElement | null, index: number) => {
      if (!rail) return;
      const target = rail.children[index] as HTMLElement | undefined;
      if (!target) return;
      const targetLeft =
        target.offsetLeft - (rail.clientWidth - target.offsetWidth) / 2;
      rail.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    },
    []
  );

  const module103Lectures = lectures.filter((l) => l.moduleId === "module-103");
  const totalModuleLectures = module103Lectures.length;
  const totalWatched = hydrated
    ? module103Lectures.filter((l) => store.lectures[l.id]?.watched).length
    : 0;

  const featuredLectures = subjects
    .map(
      (subj) =>
        module103Lectures.find(
          (l) => l.subjectId === subj.id && l.lectureNumber === 1
        ) ?? module103Lectures.find((l) => l.subjectId === subj.id)
    )
    .filter((l): l is Lecture => Boolean(l));

  const firstLectureHref = featuredLectures[0]
    ? `/watch/${featuredLectures[0].id}`
    : "/watch/m103-phys-l1";

  return (
    <>
      {/* ==================== 1. FULL-VIEWPORT (100svh) SCULPTED PEARL-GLASS 3D HERO ==================== */}
      <section className="relative -mt-24 flex min-h-[100svh] flex-col justify-between pt-[68px] pb-3.5 sm:pt-22 sm:pb-7 lg:pt-24 lg:pb-8">
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-2.5 sm:gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Interactive 3D Sculpted Frosted Pearl-Glass Medical Centerpiece */}
            <div className="order-first lg:order-last lg:col-span-6">
              <HeroPearlGlassCenterpiece />
            </div>

            {/* Left Column: Editorial Serif Headline, Pitch, CTAs, Live Stats Strip */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="lg:col-span-6"
            >
              <div className="liquid-pill mb-2.5 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full px-3 py-1 sm:mb-5 sm:px-4 sm:py-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]" />
                <span className="tabular-nums text-[10.5px] font-semibold tracking-wider text-slate-700 uppercase sm:text-[11.5px] dark:text-slate-200">
                  Module 103 · Open Study Platform
                </span>
                {hydrated && totalWatched > 0 && (
                  <span className="tabular-nums rounded-full bg-sky-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-sky-700 sm:text-[11px] dark:text-sky-300">
                    {totalWatched}/{totalModuleLectures} Watched
                  </span>
                )}
              </div>

              <h1 className="font-serif text-[34px] leading-[1.04] tracking-[-0.02em] text-slate-950 sm:text-6xl xl:text-[64px] dark:text-white">
                Preclinical medicine,{" "}
                <span className="hero-accent-gradient italic">
                  distilled to glass-clear mastery.
                </span>
              </h1>

              <p className="mt-2.5 max-w-xl text-[13.5px] leading-snug text-slate-700 sm:mt-4 sm:text-[16.5px] sm:leading-relaxed dark:text-slate-300/90">
                Stream chapter-indexed Module 103 lectures across Physiology,
                Anatomy, Biochemistry, and Histology — paired with verbatim
                department notes, Light &amp; Dark PDFs, and 5-tier exam MCQs.
              </p>

              {/* Sleek Black / Crystal Pill CTAs */}
              <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <a
                  href="#subjects-grid"
                  className="crystal-cta inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-[12.5px] font-semibold whitespace-nowrap sm:min-h-[48px] sm:w-auto sm:gap-2.5 sm:px-7 sm:py-3.5 sm:text-[14px]"
                >
                  <span>Explore Module 103</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                </a>

                <Link
                  href={firstLectureHref}
                  className="liquid-pill inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-[12.5px] font-semibold whitespace-nowrap text-slate-900 hover:-translate-y-0.5 sm:min-h-[48px] sm:w-auto sm:gap-2.5 sm:px-6 sm:py-3.5 sm:text-[14px] dark:text-slate-100"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-sky-600 sm:h-6 sm:w-6 dark:text-sky-400">
                    <Play className="h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" />
                  </span>
                  <span>Start Watching</span>
                </Link>
              </div>

              {/* Live Stats Liquid Glass Strip (2x2 mobile, 4-col desktop) */}
              <div className="liquid-glass mt-3.5 grid grid-cols-2 overflow-hidden rounded-[20px] sm:mt-7 sm:grid-cols-4 sm:rounded-[24px]">
                {SITE_CONFIG.heroStats.map((stat, idx) => (
                  <div
                    key={stat.label}
                    className={`flex flex-col items-start justify-center px-3 py-2.5 sm:px-4 sm:py-3.5 ${
                      idx % 2 === 1
                        ? "border-l border-slate-900/7 dark:border-white/8"
                        : ""
                    } ${
                      idx >= 2
                        ? "border-t border-slate-900/7 sm:border-t-0 dark:border-white/8"
                        : ""
                    } ${
                      idx > 0
                        ? "sm:border-l sm:border-slate-900/7 sm:dark:border-white/8"
                        : ""
                    }`}
                  >
                    <span className="tabular-nums text-[12px] font-semibold tracking-tight text-slate-900 sm:text-[13.5px] dark:text-white">
                      {stat.label}
                    </span>
                    <span className="mt-0.5 text-[10px] text-slate-500 sm:text-[11.5px] dark:text-slate-400">
                      {stat.sublabel}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Scroll-Down Liquid Glass Cue */}
        <div className="relative z-10 mt-2.5 flex justify-center px-4 sm:mt-3">
          <a
            href="#live-mcq-spotlight"
            className="liquid-pill group inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold text-slate-700 hover:-translate-y-0.5 hover:text-slate-950 sm:min-h-0 sm:px-5 sm:py-2 dark:text-slate-200 dark:hover:text-white"
          >
            <span>Scroll to explore</span>
            <motion.span
              animate={{ y: [0, 3.5, 0] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="inline-flex"
            >
              <ArrowDown className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            </motion.span>
          </a>
        </div>
      </section>

      {/* ==================== PLATFORM CONTENT BELOW THE 100svh HERO ==================== */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* ==================== 2. TRY A LIVE MODULE 103 QUESTION SPOTLIGHT ==================== */}
        <section
          id="live-mcq-spotlight"
          className="scroll-mt-24 pt-12 pb-10 sm:pt-16 sm:pb-14"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Spotlight Left Editorial Copy */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-600/22 bg-rose-500/12 px-3 py-1 text-[11px] font-bold tracking-widest text-rose-700 uppercase dark:border-white/10 dark:bg-white/[0.05] dark:text-rose-300">
                <Sparkles className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                Interactive Preview
              </span>

              <h2 className="mt-3 font-serif text-4xl leading-[1.08] tracking-tight text-slate-950 sm:text-[44px] dark:text-white">
                Try a Live Module 103 Question.
              </h2>

              <p className="mt-3.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300/90">
                Test yourself right here on real high-trap Physiology concepts
                from Lecture 01 — complete with instant feedback and a clickable{" "}
                <span className="font-semibold text-slate-950 dark:text-white">
                  ?
                </span>{" "}
                clinical rationale drawer.
              </p>

              <ul className="mt-5 space-y-2.5 text-[13.5px] text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    Every lecture ships with{" "}
                    <strong className="font-semibold text-slate-950 dark:text-white">
                      5-tier tagged MCQs
                    </strong>{" "}
                    built around real department traps.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                  <span>
                    Paired side-by-side with{" "}
                    <strong className="font-semibold text-slate-950 dark:text-white">
                      Light &amp; Dark verbatim PDFs
                    </strong>{" "}
                    in the Study Companion Dock.
                  </span>
                </li>
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Link
                  href="/watch/m103-phys-l1"
                  className="crystal-cta inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:min-h-0"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>Open Full Study Room</span>
                </Link>
                <a
                  href="#subjects-grid"
                  className="liquid-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-800 sm:min-h-0 dark:text-slate-100"
                >
                  <span>Browse All 4 Subjects</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Spotlight Right Interactive Playable MCQ Card */}
            <div className="lg:col-span-7">
              <HeroInteractiveQuizWidget />
            </div>
          </div>
        </section>

        {/* ==================== 3. 4-SUBJECT BENTO GRID ==================== */}
        <section id="subjects-grid" className="scroll-mt-24 bg-transparent py-8 sm:py-10">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="tabular-nums inline-flex items-center gap-1.5 rounded-full border border-sky-600/20 bg-sky-500/12 px-3 py-1 text-[11px] font-bold tracking-widest text-sky-700 uppercase dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-600 dark:bg-sky-400" />
                Module 103 Curriculum
              </span>
              <h2 className="mt-2.5 font-serif text-4xl tracking-tight text-slate-950 sm:text-[44px] dark:text-white">
                Four core disciplines, one glass workspace.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400">
              Select a subject hub to browse lectures, download Light &amp; Dark
              verbatim PDFs, or launch an interactive study room.
            </p>
          </div>

          {/* Mobile: Apple App Store-style horizontal snap carousel | Desktop (md+): 2-col Bento grid */}
          <div className="-mx-4 sm:-mx-6 md:mx-0">
            <div
              ref={subjectsRailRef}
              onScroll={() =>
                syncRailIndex(
                  subjectsRailRef.current,
                  subjectsRafRef,
                  setActiveSubjectSlide
                )
              }
              className="no-scrollbar touch-scroll flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:px-6 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0"
            >
              {subjects.map((subject) => {
                const subjectLectures = module103Lectures.filter(
                  (l) => l.subjectId === subject.id
                );
                const watchedCount = hydrated
                  ? subjectLectures.filter((l) => store.lectures[l.id]?.watched)
                      .length
                  : 0;
                const lectureOne = subjectLectures[0];
                const progressPct =
                  subjectLectures.length > 0
                    ? Math.round((watchedCount / subjectLectures.length) * 100)
                    : 0;

                return (
                  <div
                    key={subject.id}
                    className="w-[82vw] max-w-[330px] shrink-0 snap-center md:w-auto md:max-w-none"
                  >
                    <LiquidCard
                      accentRgb={subject.accentRgb}
                      accentRim
                      className="group flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-5 hover:-translate-y-1 sm:rounded-[30px] sm:p-7"
                    >
                      {/* Light Mode: Rich signature subject wash behind the glass */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-90 transition-opacity duration-300 group-hover:opacity-100 dark:hidden"
                        style={{
                          background: `radial-gradient(70% 62% at 96% 4%, rgba(${subject.lightAccentRgb}, 0.22) 0%, rgba(${subject.lightAccentRgb}, 0.08) 46%, transparent 78%), radial-gradient(52% 48% at 6% 96%, rgba(${subject.lightAccentRgb}, 0.12) 0%, transparent 72%)`,
                        }}
                      />
                      {/* Dark Mode: Restrained corner tint */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 hidden opacity-65 transition-opacity duration-300 group-hover:opacity-100 dark:block"
                        style={{
                          background: `radial-gradient(56% 48% at 96% 4%, rgba(${subject.accentRgb}, 0.16) 0%, rgba(${subject.accentRgb}, 0.04) 48%, transparent 78%)`,
                        }}
                      />

                      <div>
                        {/* Card Top Row */}
                        <div className="flex items-start justify-between gap-3 sm:gap-4">
                          {/* Light Mode Vibrant Tinted Icon Medallion */}
                          <div
                            className="flex h-12 w-12 items-center justify-center rounded-2xl border shadow-xs transition-transform duration-200 group-hover:scale-105 sm:h-13 sm:w-13 dark:hidden"
                            style={{
                              backgroundColor: `rgba(${subject.lightAccentRgb}, 0.15)`,
                              borderColor: `rgba(${subject.lightAccentRgb}, 0.34)`,
                              color: subject.lightAccentHex,
                            }}
                          >
                            <SubjectIcon
                              iconKey={subject.iconKey}
                              className="h-6 w-6 sm:h-6.5 sm:w-6.5"
                            />
                          </div>
                          {/* Dark Mode Icon Medallion */}
                          <div
                            className="hidden h-12 w-12 items-center justify-center rounded-2xl border transition-transform duration-200 group-hover:scale-105 sm:h-13 sm:w-13 dark:flex"
                            style={{
                              backgroundColor: `rgba(${subject.accentRgb}, 0.13)`,
                              borderColor: `rgba(${subject.accentRgb}, 0.28)`,
                              color: subject.accentHex,
                            }}
                          >
                            <SubjectIcon
                              iconKey={subject.iconKey}
                              className="h-6 w-6 sm:h-6.5 sm:w-6.5"
                            />
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className="tabular-nums rounded-full border border-slate-900/10 bg-white/82 px-2.5 py-1 text-[11px] font-semibold text-slate-700 sm:px-3 sm:text-[11.5px] dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                              {subjectLectures.length} Lectures
                            </span>
                            <span
                              className="tabular-nums rounded-full border px-2.5 py-1 text-[11px] font-bold sm:px-3 sm:text-[11.5px] dark:hidden"
                              style={{
                                backgroundColor: `rgba(${subject.lightAccentRgb}, 0.13)`,
                                borderColor: `rgba(${subject.lightAccentRgb}, 0.26)`,
                                color: subject.lightAccentHex,
                              }}
                            >
                              {subject.mcqPoolCount} MCQs
                            </span>
                            <span
                              className="tabular-nums hidden rounded-full px-2.5 py-1 text-[11px] font-semibold sm:px-3 sm:text-[11.5px] dark:inline-flex"
                              style={{
                                backgroundColor: `rgba(${subject.accentRgb}, 0.12)`,
                                color: subject.accentHex,
                              }}
                            >
                              {subject.mcqPoolCount} MCQs
                            </span>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <div className="mt-5 sm:mt-6">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-serif text-[28px] tracking-tight text-slate-950 sm:text-[34px] dark:text-white">
                              {subject.name}
                            </h3>
                            <span className="text-[11px] font-semibold text-slate-500 sm:text-[11.5px] dark:text-slate-400">
                              {subject.examWeight}
                            </span>
                          </div>
                          <p
                            className="mt-1 text-[13.5px] font-semibold sm:text-sm dark:hidden"
                            style={{ color: subject.lightAccentHex }}
                          >
                            {subject.subtitle}
                          </p>
                          <p
                            className="mt-1 hidden text-[13.5px] font-medium sm:text-sm dark:block"
                            style={{ color: subject.accentHex }}
                          >
                            {subject.subtitle}
                          </p>
                          <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-slate-800 sm:mt-2.5 sm:line-clamp-none sm:text-[14px] dark:text-slate-300/85">
                            {subject.description}
                          </p>
                        </div>

                        {/* Featured Lecture 1 Quick Pill */}
                        {lectureOne && (
                          <Link
                            href={`/watch/${lectureOne.id}`}
                            className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-900/10 bg-white/74 px-3.5 py-2.5 transition-colors hover:border-slate-900/18 hover:bg-white/95 sm:mt-5 sm:px-4 sm:py-3 dark:border-white/8 dark:bg-white/[0.045] dark:hover:border-white/16 dark:hover:bg-white/[0.08]"
                          >
                            <div className="min-w-0">
                              <span className="tabular-nums text-[10.5px] font-semibold tracking-wider text-slate-500 uppercase sm:text-[11px] dark:text-slate-400">
                                Lecture 01 · {lectureOne.durationLabel}
                              </span>
                              <p className="truncate text-[13px] font-semibold text-slate-900 sm:text-[13.5px] dark:text-slate-100">
                                {lectureOne.title}
                              </p>
                            </div>
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full dark:hidden"
                              style={{
                                backgroundColor: `rgba(${subject.lightAccentRgb}, 0.16)`,
                                color: subject.lightAccentHex,
                              }}
                            >
                              <Play className="h-3.5 w-3.5 fill-current" />
                            </span>
                            <span
                              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full dark:flex"
                              style={{
                                backgroundColor: `rgba(${subject.accentRgb}, 0.15)`,
                                color: subject.accentHex,
                              }}
                            >
                              <Play className="h-3.5 w-3.5 fill-current" />
                            </span>
                          </Link>
                        )}
                      </div>

                      {/* Card Footer: Progress & Open Hub CTA */}
                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-900/8 pt-3.5 sm:mt-6 sm:gap-4 sm:pt-4 dark:border-white/8">
                        <div className="flex flex-1 items-center gap-2.5 sm:gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${progressPct}%`,
                                backgroundColor: subject.lightAccentHex,
                              }}
                            />
                          </div>
                          <span className="tabular-nums shrink-0 text-[11px] font-semibold text-slate-600 sm:text-[11.5px] dark:text-slate-400">
                            {watchedCount}/{subjectLectures.length} done
                          </span>
                        </div>

                        <Link
                          href={`/module-103/${subject.id}`}
                          className="liquid-chip inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-900 hover:scale-[1.02] sm:min-h-0 sm:px-4 dark:text-white"
                        >
                          <span>Open Hub</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </LiquidCard>
                  </div>
                );
              })}
            </div>

            {/* Mobile Carousel Pagination Dots */}
            <div
              aria-label="Subject carousel pagination"
              className="mt-1 flex items-center justify-center gap-2 md:hidden"
            >
              {subjects.map((subject, idx) => {
                const isCurrent = activeSubjectSlide === idx;
                return (
                  <button
                    key={subject.id}
                    type="button"
                    aria-label={`View ${subject.name}`}
                    aria-current={isCurrent ? "true" : undefined}
                    onClick={() => scrollRailTo(subjectsRailRef.current, idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isCurrent
                        ? "w-6"
                        : "w-1.5 bg-slate-900/20 dark:bg-white/25"
                    }`}
                    style={
                      isCurrent
                        ? { backgroundColor: subject.accentHex }
                        : undefined
                    }
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== 4. LATEST LECTURES — MODULE 103 ==================== */}
        <section className="mt-16 bg-transparent sm:mt-22">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/22 bg-emerald-500/12 px-3 py-1 text-[11px] font-bold tracking-widest text-emerald-700 uppercase dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                Start Right Here
              </span>
              <h2 className="mt-2.5 font-serif text-4xl tracking-tight text-slate-950 sm:text-[44px] dark:text-white">
                Latest Lectures — Module 103
              </h2>
            </div>
            <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400">
              Lecture 01 across all four core subjects — each ready with
              chapters, verbatim Light &amp; Dark Notes PDFs, and verified MCQ
              banks.
            </p>
          </div>

          {/* Mobile: Apple App Store-style horizontal snap carousel | Desktop (md+): 2-col grid */}
          <div className="-mx-4 sm:-mx-6 md:mx-0">
            <div
              ref={lecturesRailRef}
              onScroll={() =>
                syncRailIndex(
                  lecturesRailRef.current,
                  lecturesRafRef,
                  setActiveLectureSlide
                )
              }
              className="no-scrollbar touch-scroll flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:px-6 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0"
            >
              {featuredLectures.map((lecture) => {
                const subject = subjectMap[lecture.subjectId];
                return (
                  <article
                    key={lecture.id}
                    className="w-[82vw] max-w-[330px] shrink-0 snap-center md:w-auto md:max-w-none"
                  >
                    <LiquidCard
                      accentRgb={subject.accentRgb}
                      accentRim
                      className="group flex h-full flex-col justify-between overflow-hidden rounded-[26px] p-3.5 hover:-translate-y-1 sm:rounded-[28px] sm:p-5"
                    >
                      <div>
                        <Link
                          href={`/watch/${lecture.id}`}
                          className="block"
                        >
                          <LectureCoverThumbnail
                            subjectId={lecture.subjectId}
                            lectureNumber={lecture.lectureNumber}
                            durationLabel={lecture.durationLabel}
                            mcqCountLabel={
                              lecture.mcqPdf.itemCountLabel ??
                              `${lecture.quickQuiz.length} MCQs`
                            }
                            thumbnailUrl={lecture.thumbnailUrl}
                          />
                        </Link>

                        <div className="mt-3.5 px-1 sm:mt-4">
                          <h3 className="font-serif text-[23px] leading-snug tracking-tight text-slate-950 sm:text-[27px] dark:text-white">
                            <Link
                              href={`/watch/${lecture.id}`}
                              className="transition-opacity hover:opacity-80"
                            >
                              {lecture.title}
                            </Link>
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-slate-600 sm:text-[13.5px] dark:text-slate-300/85">
                            {lecture.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Quick Action Links */}
                      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-900/7 pt-3.5 sm:mt-5 sm:flex sm:flex-wrap sm:items-center sm:pt-4 dark:border-white/8">
                        <Link
                          href={`/watch/${lecture.id}`}
                          className="crystal-cta col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold sm:col-span-1 sm:min-h-0 sm:flex-none"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span>Watch Lecture</span>
                        </Link>

                        <a
                          href={lecture.notesPdf.lightUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="liquid-chip inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-slate-800 hover:-translate-y-0.5 sm:min-h-0 sm:px-3.5 dark:text-slate-100"
                        >
                          <FileText className="h-3.5 w-3.5 text-sky-500" />
                          <span>Notes PDF</span>
                        </a>

                        <a
                          href={lecture.mcqPdf.lightUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="liquid-chip inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-slate-800 hover:-translate-y-0.5 sm:min-h-0 sm:px-3.5 dark:text-slate-100"
                        >
                          <Target className="h-3.5 w-3.5 text-emerald-500" />
                          <span>MCQ Bank</span>
                        </a>
                      </div>
                    </LiquidCard>
                  </article>
                );
              })}
            </div>

            {/* Mobile Carousel Pagination Dots */}
            <div
              aria-label="Latest lectures carousel pagination"
              className="mt-1 flex items-center justify-center gap-2 md:hidden"
            >
              {featuredLectures.map((lecture, idx) => {
                const subject = subjectMap[lecture.subjectId];
                const isCurrent = activeLectureSlide === idx;
                return (
                  <button
                    key={lecture.id}
                    type="button"
                    aria-label={`View ${lecture.title}`}
                    aria-current={isCurrent ? "true" : undefined}
                    onClick={() => scrollRailTo(lecturesRailRef.current, idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isCurrent
                        ? "w-6"
                        : "w-1.5 bg-slate-900/20 dark:bg-white/25"
                    }`}
                    style={
                      isCurrent
                        ? { backgroundColor: subject.accentHex }
                        : undefined
                    }
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== 5. INTERACTIVE 5-TIER SMART MCQ SYSTEM ==================== */}
        <SmartMcqShowcase />

        {/* ==================== 6. INTERACTIVE STUDY TOOLKIT BENTO ==================== */}
        <StudyToolkitBento
          lectures={lectures}
          subjects={subjects}
          subjectMap={subjectMap}
        />
      </div>
    </>
  );
}
