"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  CheckCircle2,
  Cloud,
  HardDrive,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import type {
  Lecture,
  QuizQuestion,
  SubjectId,
  SubjectMeta,
} from "@/types/curriculum";
import { useAuth } from "@/components/providers/AuthProvider";
import { useProgress } from "@/components/providers/ProgressProvider";
import { ToolkitModalShell } from "@/components/toolkit/ToolkitModalShell";

export interface ReviewQueueItem {
  question: QuizQuestion;
  lectureId: string;
  lectureTitle: string;
  lectureNumber: number;
  subject: SubjectMeta;
  isMistake: boolean;
  isBookmarked: boolean;
}

type QueueFilter = "all" | "mistakes" | "bookmarked";

interface MistakesReviewModalProps {
  open: boolean;
  onClose: () => void;
  lectures: Lecture[];
  subjectMap: Record<SubjectId, SubjectMeta>;
  onLaunchQuickQuiz?: () => void;
}

export function buildReviewQueue(
  lectures: Lecture[],
  subjectMap: Record<SubjectId, SubjectMeta>,
  storeLectures: Record<
    string,
    {
      quizAnswers?: Record<string, number>;
      bookmarkedQuestionIds?: string[];
      mistakeQuestionIds?: string[];
    }
  >
): ReviewQueueItem[] {
  const queue: ReviewQueueItem[] = [];

  for (const lecture of lectures) {
    const entry = storeLectures[lecture.id];
    if (!entry) continue;
    const subject = subjectMap[lecture.subjectId];
    if (!subject) continue;

    const answers = entry.quizAnswers ?? {};
    const bookmarks = new Set(entry.bookmarkedQuestionIds ?? []);
    const mistakes = new Set(entry.mistakeQuestionIds ?? []);

    for (const q of lecture.quickQuiz) {
      const answeredWrong =
        answers[q.id] !== undefined && answers[q.id] !== q.correctIndex;
      const isMistake = mistakes.has(q.id) || answeredWrong;
      const isBookmarked = bookmarks.has(q.id);

      if (isMistake || isBookmarked) {
        queue.push({
          question: q,
          lectureId: lecture.id,
          lectureTitle: lecture.title,
          lectureNumber: lecture.lectureNumber,
          subject,
          isMistake,
          isBookmarked,
        });
      }
    }
  }

  return queue;
}

export function MistakesReviewModal({
  open,
  onClose,
  lectures,
  subjectMap,
  onLaunchQuickQuiz,
}: MistakesReviewModalProps) {
  const { user } = useAuth();
  const {
    store,
    syncStatus,
    toggleBookmark,
    resolveMistake,
    recordQuizAnswer,
  } = useProgress();

  const [filter, setFilter] = useState<QueueFilter>("all");
  const [cursor, setCursor] = useState(0);
  const [retryAnswers, setRetryAnswers] = useState<Record<string, number>>({});
  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>({});

  // Reset local retry session state when opened
  useEffect(() => {
    if (open) {
      setRetryAnswers({});
      setMasteredIds({});
      setCursor(0);
    }
  }, [open]);

  const allItems = useMemo(
    () => buildReviewQueue(lectures, subjectMap, store.lectures),
    [lectures, subjectMap, store.lectures]
  );

  const mistakeCount = useMemo(
    () => allItems.filter((item) => item.isMistake).length,
    [allItems]
  );
  const bookmarkCount = useMemo(
    () => allItems.filter((item) => item.isBookmarked).length,
    [allItems]
  );

  const filteredItems = useMemo(() => {
    if (filter === "mistakes") return allItems.filter((i) => i.isMistake);
    if (filter === "bookmarked") return allItems.filter((i) => i.isBookmarked);
    return allItems;
  }, [allItems, filter]);

  // Keep cursor clamped if items are removed mid-session
  const safeIdx =
    filteredItems.length > 0 ? Math.min(cursor, filteredItems.length - 1) : 0;
  const activeItem = filteredItems[safeIdx];

  const selectedIdx = activeItem
    ? retryAnswers[activeItem.question.id]
    : undefined;
  const hasRetried = selectedIdx !== undefined;
  const isRetryCorrect =
    activeItem !== undefined && selectedIdx === activeItem.question.correctIndex;

  const handleRetryAnswer = (optionIdx: number) => {
    if (!activeItem || hasRetried) return;
    const correct = optionIdx === activeItem.question.correctIndex;
    setRetryAnswers((prev) => ({
      ...prev,
      [activeItem.question.id]: optionIdx,
    }));
    if (!correct) {
      recordQuizAnswer(
        activeItem.lectureId,
        activeItem.question.id,
        optionIdx,
        false
      );
    }
  };

  const handleMarkMastered = () => {
    if (!activeItem) return;
    resolveMistake(
      activeItem.lectureId,
      activeItem.question.id,
      activeItem.question.correctIndex
    );
    setMasteredIds((prev) => ({ ...prev, [activeItem.question.id]: true }));
  };

  return (
    <ToolkitModalShell
      open={open}
      onClose={onClose}
      badge="Focused Retry Session"
      title="Mistakes & Saved Review"
      subtitle="Retry missed questions and review bookmarked high-trap concepts across Module 103"
      accentRgb="255, 77, 109"
      accentHex="#E11D48"
      headerExtra={
        <div className="hidden items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600 sm:inline-flex dark:border-white/14 dark:bg-white/[0.06] dark:text-slate-300">
          {user ? (
            <>
              <Cloud className="h-3.5 w-3.5 text-emerald-500" />
              <span>
                {syncStatus === "syncing" ? "Syncing..." : "Cloud Synced"}
              </span>
            </>
          ) : (
            <>
              <HardDrive className="h-3.5 w-3.5 text-amber-500" />
              <span>Local Device</span>
            </>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        {/* Filter Tabs + Sync Hint */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-slate-900/[0.04] p-1 dark:border-white/12 dark:bg-white/[0.05]">
            {(
              [
                { id: "all", label: `All Queue (${allItems.length})` },
                { id: "mistakes", label: `Mistakes (${mistakeCount})` },
                { id: "bookmarked", label: `Saved (${bookmarkCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setCursor(0);
                }}
                className={`tabular-nums rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? "bg-rose-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {!user && (
            <Link
              href="/login"
              onClick={onClose}
              className="text-[11.5px] font-semibold text-rose-700 hover:underline dark:text-rose-300"
            >
              Sign in to sync across devices →
            </Link>
          )}
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-900/8 bg-white/70 px-6 py-12 text-center dark:border-white/10 dark:bg-white/[0.04]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/14 text-rose-600 dark:text-rose-300">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="mt-3.5 font-serif text-2xl text-slate-950 dark:text-white">
              {allItems.length === 0
                ? "Your review queue is spotless!"
                : `No items in ${filter === "mistakes" ? "Mistakes" : "Saved"}`}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-[13px] dark:text-slate-300">
              {allItems.length === 0
                ? "Any question you miss in Quick Mixed Quiz or inside a Lecture Watch Room — or bookmark with the ribbon icon — automatically appears here for targeted spaced retry."
                : "Switch tabs above or bookmark high-yield questions during study sessions."}
            </p>
            {onLaunchQuickQuiz && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchQuickQuiz();
                }}
                className="crystal-cta mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Launch Quick Mixed Quiz</span>
              </button>
            )}
          </div>
        ) : activeItem ? (
          /* Active Focused Retry Card */
          <div className="space-y-4">
            {/* Queue Position Strip */}
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="tabular-nums text-slate-600 dark:text-slate-300">
                Item {safeIdx + 1} of {filteredItems.length}
              </span>
              <div className="flex items-center gap-1.5">
                {activeItem.isMistake && (
                  <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10.5px] font-bold text-rose-700 dark:text-rose-300">
                    Missed Previously
                  </span>
                )}
                {activeItem.isBookmarked && (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-800 dark:text-amber-300">
                    Bookmarked
                  </span>
                )}
              </div>
            </div>

            {/* Subject / Lecture / Bookmark Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider uppercase"
                  style={{
                    backgroundColor: `rgba(${activeItem.subject.lightAccentRgb}, 0.14)`,
                    color: activeItem.subject.lightAccentHex,
                  }}
                >
                  {activeItem.subject.name} · L
                  {String(activeItem.lectureNumber).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-slate-900/10 bg-white/80 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-700 uppercase dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-200">
                  {activeItem.question.tier}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark(activeItem.lectureId, activeItem.question.id)
                  }
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                    activeItem.isBookmarked
                      ? "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-200"
                      : "border-slate-900/12 bg-white/80 text-slate-600 hover:text-slate-950 dark:border-white/14 dark:bg-white/[0.06] dark:text-slate-300"
                  }`}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${
                      activeItem.isBookmarked ? "fill-current" : ""
                    }`}
                  />
                  <span>{activeItem.isBookmarked ? "Saved" : "Save"}</span>
                </button>

                {activeItem.isMistake && (
                  <button
                    type="button"
                    onClick={handleMarkMastered}
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/14 px-3 py-1 text-[11.5px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-500/24 dark:text-emerald-200"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Mark Mastered</span>
                  </button>
                )}
              </div>
            </div>

            {/* Stem */}
            <p className="tabular-nums text-[15px] leading-relaxed font-semibold text-slate-950 sm:text-base dark:text-white">
              {activeItem.question.stem}
            </p>

            {/* Retry Options */}
            <div className="space-y-2.5">
              {activeItem.question.options.map((opt, optIdx) => {
                const letter = String.fromCharCode(65 + optIdx);
                const isThisSelected = selectedIdx === optIdx;
                const isThisCorrect = optIdx === activeItem.question.correctIndex;

                let optClass =
                  "border-slate-900/10 bg-white/75 text-slate-800 hover:border-rose-500/40 hover:bg-white dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:border-rose-400/40 dark:hover:bg-white/[0.1]";

                if (hasRetried) {
                  if (isThisCorrect) {
                    optClass =
                      "border-emerald-500/50 bg-emerald-500/15 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/18 dark:text-emerald-100";
                  } else if (isThisSelected && !isThisCorrect) {
                    optClass =
                      "border-rose-500/50 bg-rose-500/15 text-rose-950 dark:border-rose-400/50 dark:bg-rose-500/18 dark:text-rose-100";
                  } else {
                    optClass =
                      "border-slate-900/6 bg-white/40 text-slate-500 opacity-65 dark:border-white/6 dark:bg-white/[0.025] dark:text-slate-400";
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={hasRetried}
                    onClick={() => handleRetryAnswer(optIdx)}
                    className={`flex min-h-[48px] w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left text-[13.5px] leading-snug transition-colors ${optClass}`}
                  >
                    <span
                      className={`mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                        hasRetried && isThisCorrect
                          ? "bg-emerald-500 text-white"
                          : hasRetried && isThisSelected && !isThisCorrect
                            ? "bg-rose-500 text-white"
                            : "bg-slate-900/8 text-slate-700 dark:bg-white/12 dark:text-slate-200"
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {hasRetried && isThisCorrect && (
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {hasRetried && isThisSelected && !isThisCorrect && (
                      <XCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback & Explanation */}
            {hasRetried && (
              <div className="rounded-2xl border border-sky-500/24 bg-sky-500/[0.08] p-4 dark:border-sky-400/22 dark:bg-sky-500/[0.09]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      isRetryCorrect
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-rose-700 dark:text-rose-300"
                    }`}
                  >
                    {isRetryCorrect
                      ? "Nailed it on retry!"
                      : `Still tricky — correct answer is ${String.fromCharCode(
                          65 + activeItem.question.correctIndex
                        )}.`}
                  </span>

                  <div className="flex items-center gap-2">
                    {isRetryCorrect &&
                      activeItem.isMistake &&
                      !masteredIds[activeItem.question.id] && (
                        <button
                          type="button"
                          onClick={handleMarkMastered}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3 w-3" />
                          <span>Clear from Mistakes</span>
                        </button>
                      )}
                    <button
                      type="button"
                      onClick={() =>
                        setRetryAnswers((prev) => {
                          const next = { ...prev };
                          delete next[activeItem.question.id];
                          return next;
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Retry Again</span>
                    </button>
                  </div>
                </div>

                <p className="mt-2 text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeItem.question.explanation}
                </p>
                {activeItem.question.clinicalPearl && (
                  <p className="mt-2 border-t border-sky-500/15 pt-2 text-xs font-semibold text-slate-900 dark:text-sky-100">
                    Clinical Pearl: {activeItem.question.clinicalPearl}
                  </p>
                )}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/8 pt-3.5 dark:border-white/10">
              <Link
                href={`/watch/${activeItem.lectureId}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300"
              >
                <span>Open {activeItem.lectureTitle}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeIdx === 0}
                  onClick={() => setCursor((prev) => Math.max(0, prev - 1))}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-slate-900/12 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/14 dark:bg-white/[0.06] dark:text-slate-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={safeIdx >= filteredItems.length - 1}
                  onClick={() =>
                    setCursor((prev) =>
                      Math.min(filteredItems.length - 1, prev + 1)
                    )
                  }
                  className="crystal-cta inline-flex min-h-[38px] items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </ToolkitModalShell>
  );
}
