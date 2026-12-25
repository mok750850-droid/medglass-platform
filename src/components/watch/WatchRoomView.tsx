"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  ListVideo,
  Play,
} from "lucide-react";
import { getLecturesBySubject } from "@/data/curriculum";
import type { Lecture, SubjectMeta } from "@/types/curriculum";
import { SUBJECT_VISUALS } from "@/lib/subject-visuals";
import { SubjectIcon } from "@/components/icons/MedicalIcons";
import { useProgress } from "@/components/providers/ProgressProvider";
import { LiquidCard } from "@/components/ui/LiquidCard";
import {
  YouTubePlayer,
  type YouTubePlayerHandle,
} from "@/components/watch/YouTubePlayer";
import { StudyCompanionDock } from "@/components/watch/StudyCompanionDock";

interface WatchRoomViewProps {
  lecture: Lecture;
  subject: SubjectMeta;
  siblingLectures?: Lecture[];
}

export function WatchRoomView({
  lecture,
  subject,
  siblingLectures: incomingSiblings,
}: WatchRoomViewProps) {
  const playerRef = useRef<YouTubePlayerHandle>(null);
  const [activeChapterId, setActiveChapterId] = useState<string>(
    lecture.chapters[0]?.id ?? ""
  );

  const {
    getLectureProgress,
    toggleWatched,
    updatePlaybackPosition,
    hydrated,
  } = useProgress();

  const progress = hydrated ? getLectureProgress(lecture.id) : undefined;
  const isWatched = Boolean(progress?.watched);
  const visual = SUBJECT_VISUALS[subject.id];

  const siblingLectures = useMemo(
    () =>
      incomingSiblings ??
      getLecturesBySubject(lecture.subjectId, lecture.moduleId),
    [incomingSiblings, lecture.subjectId, lecture.moduleId]
  );

  const currentIndex = siblingLectures.findIndex((l) => l.id === lecture.id);
  const prevLecture =
    currentIndex > 0 ? siblingLectures[currentIndex - 1] : undefined;
  const nextLecture =
    currentIndex >= 0 && currentIndex < siblingLectures.length - 1
      ? siblingLectures[currentIndex + 1]
      : undefined;

  const handleChapterJump = (chapterId: string, startSeconds: number) => {
    setActiveChapterId(chapterId);
    playerRef.current?.seekTo(startSeconds);
    updatePlaybackPosition(lecture.id, startSeconds);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      {/* Top Breadcrumb Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:mb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href={`/module-103/${subject.id}`}
            className="liquid-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 font-semibold text-slate-700 hover:text-slate-950 sm:min-h-0 sm:px-3.5 sm:py-1.5 dark:text-slate-200 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {subject.name}</span>
          </Link>

          <span className="hidden text-slate-400 sm:inline">/</span>
          <span className="tabular-nums hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400">
            Module 103 · Lecture {String(lecture.lectureNumber).padStart(2, "0")}
          </span>
        </div>

        <button
          type="button"
          onClick={() => toggleWatched(lecture.id)}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:min-h-0 sm:py-1.5 ${
            isWatched
              ? "border-emerald-500/35 bg-emerald-500/14 text-emerald-700 dark:text-emerald-300"
              : "liquid-pill border-transparent text-slate-700 hover:text-slate-950 dark:text-slate-200"
          }`}
        >
          {isWatched ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Circle className="h-4 w-4" />
          )}
          <span>{isWatched ? "Marked as Watched" : "Mark Lecture Watched"}</span>
        </button>
      </div>

      {/* Main Two-Column Cinema + Companion Study Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols): Cinema Video Player + Lecture Meta + Clickable Video Chapter Timestamps */}
        <div className="space-y-5 lg:col-span-7">
          <YouTubePlayer
            ref={playerRef}
            youtubeId={lecture.youtubeId}
            title={lecture.title}
            accentHex={subject.accentHex}
          />

          {/* Lecture Header Glass Card */}
          <LiquidCard
            accentRgb={subject.accentRgb}
            className="rounded-[26px] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="tabular-nums inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase"
                style={{
                  backgroundColor: `rgba(${subject.accentRgb}, 0.14)`,
                  color: subject.accentHex,
                }}
              >
                <SubjectIcon iconKey={subject.iconKey} className="h-3.5 w-3.5" />
                {subject.name} · L{String(lecture.lectureNumber).padStart(2, "0")}
              </span>

              <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-white/75 px-2.5 py-1 text-[11.5px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                <Clock className="h-3 w-3" />
                {lecture.durationLabel}
              </span>

              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {lecture.instructor}
              </span>
            </div>

            <h1 className="mt-3.5 font-serif text-3xl leading-tight tracking-tight text-slate-950 sm:text-4xl dark:text-white">
              {lecture.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300/90">
              {lecture.subtitle}
            </p>
          </LiquidCard>

          {/* Clickable Video Chapter Timestamps */}
          <section aria-label="Video Chapter Timestamps">
            <LiquidCard
              accentRgb={subject.accentRgb}
              className="rounded-[26px] p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ListVideo
                    className="h-4.5 w-4.5"
                    style={{ color: subject.accentHex }}
                  />
                  <h2 className="font-serif text-2xl text-slate-950 dark:text-white">
                    Video Chapter Timestamps
                  </h2>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Tap any timestamp to seek
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {lecture.chapters.map((chapter, idx) => {
                  const isActive = activeChapterId === chapter.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() =>
                        handleChapterJump(chapter.id, chapter.startSeconds)
                      }
                      className={`group flex min-h-[52px] items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                        isActive
                          ? "border-slate-900/18 bg-white/95 shadow-sm dark:border-white/22 dark:bg-white/[0.1]"
                          : "border-slate-900/7 bg-white/65 hover:border-slate-900/16 hover:bg-white/90 dark:border-white/8 dark:bg-white/[0.035] dark:hover:border-white/16 dark:hover:bg-white/[0.07]"
                      }`}
                    >
                      <span
                        className={`tabular-nums mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-bold ${
                          isActive ? visual.activeChapterClassName : ""
                        }`}
                        style={
                          isActive
                            ? undefined
                            : {
                                backgroundColor: `rgba(${subject.accentRgb}, 0.14)`,
                                color: subject.accentHex,
                              }
                        }
                      >
                        <Play className="h-2.5 w-2.5 fill-current" />
                        {chapter.timestampLabel}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="tabular-nums text-[13px] leading-snug font-semibold text-slate-900 dark:text-slate-100">
                          <span className="mr-1 text-[11.5px] font-semibold text-slate-400">
                            {String(idx + 1).padStart(2, "0")}.
                          </span>
                          {chapter.title}
                        </p>
                        {chapter.note && (
                          <p className="mt-0.5 truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                            {chapter.note}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </LiquidCard>
          </section>

          {/* Previous / Next Lecture Navigation */}
          {(prevLecture || nextLecture) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {prevLecture ? (
                <Link
                  href={`/watch/${prevLecture.id}`}
                  className="liquid-glass flex items-center gap-3 rounded-2xl p-4 hover:-translate-y-0.5"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-slate-500" />
                  <div className="min-w-0">
                    <span className="tabular-nums text-[11px] font-semibold text-slate-400 uppercase">
                      Previous · L{prevLecture.lectureNumber}
                    </span>
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {prevLecture.title}
                    </p>
                  </div>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextLecture && (
                <Link
                  href={`/watch/${nextLecture.id}`}
                  className="liquid-glass flex items-center justify-between gap-3 rounded-2xl p-4 text-right hover:-translate-y-0.5"
                >
                  <div className="min-w-0 flex-1">
                    <span className="tabular-nums text-[11px] font-semibold text-slate-400 uppercase">
                      Up Next · L{nextLecture.lectureNumber}
                    </span>
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {nextLecture.title}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (5 cols): Sticky Tabbed Study Companion Dock */}
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <StudyCompanionDock lecture={lecture} subject={subject} />
        </div>
      </div>
    </div>
  );
}
