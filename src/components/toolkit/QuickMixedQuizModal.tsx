"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Clock,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import type {
  Lecture,
  QuizQuestion,
  SubjectId,
  SubjectMeta,
} from "@/types/curriculum";
import { useProgress } from "@/components/providers/ProgressProvider";
import { ToolkitModalShell } from "@/components/toolkit/ToolkitModalShell";

interface SprintQuestionItem {
  question: QuizQuestion;
  lectureId: string;
  lectureTitle: string;
  lectureNumber: number;
  subject: SubjectMeta;
}

interface QuickMixedQuizModalProps {
  open: boolean;
  onClose: () => void;
  lectures: Lecture[];
  subjectMap: Record<SubjectId, SubjectMeta>;
  onOpenMistakesReview?: () => void;
}

const SPRINT_DURATION_SECONDS = 300; // 5:00 timed sprint for 10 questions
const SPRINT_QUESTION_COUNT = 10;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildBalancedSprint(
  lectures: Lecture[],
  subjectMap: Record<SubjectId, SubjectMeta>
): SprintQuestionItem[] {
  const bySubject: Record<SubjectId, SprintQuestionItem[]> = {
    physiology: [],
    anatomy: [],
    biochemistry: [],
    histology: [],
  };

  for (const lecture of lectures) {
    const subject = subjectMap[lecture.subjectId];
    if (!subject) continue;
    for (const question of lecture.quickQuiz) {
      bySubject[lecture.subjectId].push({
        question,
        lectureId: lecture.id,
        lectureTitle: lecture.title,
        lectureNumber: lecture.lectureNumber,
        subject,
      });
    }
  }

  // Pick evenly across all 4 subjects (round-robin from shuffled pools)
  const subjectOrder = shuffleArray<SubjectId>([
    "physiology",
    "anatomy",
    "biochemistry",
    "histology",
  ]);
  const shuffledPools: Record<SubjectId, SprintQuestionItem[]> = {
    physiology: shuffleArray(bySubject.physiology),
    anatomy: shuffleArray(bySubject.anatomy),
    biochemistry: shuffleArray(bySubject.biochemistry),
    histology: shuffleArray(bySubject.histology),
  };

  const picked: SprintQuestionItem[] = [];
  let cursor = 0;
  let guard = 0;
  while (picked.length < SPRINT_QUESTION_COUNT && guard < 100) {
    guard += 1;
    const sid = subjectOrder[cursor % subjectOrder.length];
    cursor += 1;
    const nextItem = shuffledPools[sid].shift();
    if (nextItem) {
      picked.push(nextItem);
    } else if (
      Object.values(shuffledPools).every((pool) => pool.length === 0)
    ) {
      break;
    }
  }

  return shuffleArray(picked);
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function QuickMixedQuizModal({
  open,
  onClose,
  lectures,
  subjectMap,
  onOpenMistakesReview,
}: QuickMixedQuizModalProps) {
  const { recordQuizAnswer, toggleBookmark, isBookmarked } = useProgress();

  const [questions, setQuestions] = useState<SprintQuestionItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(
    SPRINT_DURATION_SECONDS
  );
  const [finished, setFinished] = useState(false);

  const startFreshSprint = useCallback(() => {
    setQuestions(buildBalancedSprint(lectures, subjectMap));
    setCurrentIdx(0);
    setAnswers({});
    setRemainingSeconds(SPRINT_DURATION_SECONDS);
    setFinished(false);
  }, [lectures, subjectMap]);

  useEffect(() => {
    if (open) {
      startFreshSprint();
    }
  }, [open, startFreshSprint]);

  // Live countdown timer while sprint is active
  useEffect(() => {
    if (!open || finished || questions.length === 0) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [open, finished, questions.length]);

  const currentItem = questions[currentIdx];
  const selectedIdx = currentItem
    ? answers[currentItem.question.id]
    : undefined;
  const hasAnswered = selectedIdx !== undefined;
  const isCorrect =
    currentItem !== undefined && selectedIdx === currentItem.question.correctIndex;

  const handleSelectOption = (optionIdx: number) => {
    if (!currentItem || hasAnswered) return;
    const correct = optionIdx === currentItem.question.correctIndex;
    setAnswers((prev) => ({
      ...prev,
      [currentItem.question.id]: optionIdx,
    }));
    recordQuizAnswer(
      currentItem.lectureId,
      currentItem.question.id,
      optionIdx,
      correct
    );
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  const summary = useMemo(() => {
    let correct = 0;
    let answered = 0;
    const missed: SprintQuestionItem[] = [];
    const bySubject: Record<
      SubjectId,
      { total: number; correct: number; meta: SubjectMeta }
    > = {
      physiology: { total: 0, correct: 0, meta: subjectMap.physiology },
      anatomy: { total: 0, correct: 0, meta: subjectMap.anatomy },
      biochemistry: { total: 0, correct: 0, meta: subjectMap.biochemistry },
      histology: { total: 0, correct: 0, meta: subjectMap.histology },
    };

    for (const item of questions) {
      const sel = answers[item.question.id];
      const bucket = bySubject[item.subject.id];
      if (bucket) bucket.total += 1;

      if (sel !== undefined) {
        answered += 1;
        if (sel === item.question.correctIndex) {
          correct += 1;
          if (bucket) bucket.correct += 1;
        } else {
          missed.push(item);
        }
      } else {
        missed.push(item);
      }
    }

    const elapsedSeconds = SPRINT_DURATION_SECONDS - remainingSeconds;
    const pct =
      questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

    return { correct, answered, missed, bySubject, elapsedSeconds, pct };
  }, [questions, answers, remainingSeconds, subjectMap]);

  const timerPillClass =
    remainingSeconds <= 20
      ? "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300"
      : remainingSeconds <= 60
        ? "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300"
        : "border-sky-500/30 bg-sky-500/12 text-sky-800 dark:text-sky-200";

  return (
    <ToolkitModalShell
      open={open}
      onClose={onClose}
      badge="Timed Mixed Sprint"
      title="Quick Mixed Quiz"
      subtitle="10 balanced Module 103 MCQs across Physiology, Anatomy, Biochemistry & Histology"
      accentRgb="56, 189, 248"
      accentHex="#0284C7"
      headerExtra={
        !finished && questions.length > 0 ? (
          <div
            className={`tabular-nums inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${timerPillClass}`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{formatTime(remainingSeconds)}</span>
          </div>
        ) : null
      }
    >
      {questions.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-600 dark:text-slate-300">
          No quiz questions loaded yet.
        </div>
      ) : finished ? (
        /* ==================== SCORE SUMMARY ==================== */
        <div className="space-y-5">
          <div className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-sky-500/12 via-white/75 to-indigo-500/10 p-5 text-center dark:from-sky-500/14 dark:via-white/[0.04] dark:to-indigo-500/12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/18 text-sky-600 dark:text-sky-300">
              <Trophy className="h-6 w-6" />
            </div>
            <p className="mt-3 text-xs font-bold tracking-wider text-sky-700 uppercase dark:text-sky-300">
              Sprint Complete
            </p>
            <h3 className="tabular-nums mt-1 font-serif text-4xl text-slate-950 dark:text-white">
              {summary.correct} / {questions.length}{" "}
              <span className="text-2xl text-slate-500 dark:text-slate-400">
                ({summary.pct}%)
              </span>
            </h3>
            <p className="tabular-nums mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              Completed in {formatTime(summary.elapsedSeconds)} ·{" "}
              {summary.answered} answered · Wrong answers automatically logged to
              Mistakes Review
            </p>
          </div>

          {/* 4-Subject Breakdown */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(
              ["physiology", "anatomy", "biochemistry", "histology"] as SubjectId[]
            ).map((sid) => {
              const bucket = summary.bySubject[sid];
              if (!bucket || bucket.total === 0) return null;
              const pct = Math.round((bucket.correct / bucket.total) * 100);
              return (
                <div
                  key={sid}
                  className="rounded-2xl border border-slate-900/8 bg-white/70 p-3 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <span
                    className="text-[11px] font-bold tracking-wide uppercase"
                    style={{ color: bucket.meta.lightAccentHex }}
                  >
                    {bucket.meta.shortName}
                  </span>
                  <p className="tabular-nums mt-1 text-lg font-bold text-slate-950 dark:text-white">
                    {bucket.correct}/{bucket.total}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: bucket.meta.lightAccentHex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Missed Questions List */}
          {summary.missed.length > 0 && (
            <div className="rounded-2xl border border-rose-500/22 bg-rose-500/[0.06] p-4 dark:bg-rose-500/[0.08]">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold tracking-wider text-rose-700 uppercase dark:text-rose-300">
                  Missed / Unanswered ({summary.missed.length})
                </h4>
                {onOpenMistakesReview && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenMistakesReview();
                    }}
                    className="text-xs font-semibold text-rose-700 underline underline-offset-2 hover:text-rose-900 dark:text-rose-300"
                  >
                    Retry in Mistakes Queue →
                  </button>
                )}
              </div>
              <div className="mt-3 space-y-2">
                {summary.missed.map((item) => (
                  <div
                    key={item.question.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-900/8 bg-white/75 p-3 dark:border-white/10 dark:bg-white/[0.04]"
                  >
                    <div className="min-w-0">
                      <span
                        className="text-[10.5px] font-bold uppercase"
                        style={{ color: item.subject.lightAccentHex }}
                      >
                        {item.subject.shortName} · L
                        {String(item.lectureNumber).padStart(2, "0")}
                      </span>
                      <p className="mt-0.5 line-clamp-2 text-xs font-medium text-slate-900 dark:text-slate-100">
                        {item.question.stem}
                      </p>
                      <p className="mt-1 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-400">
                        Key:{" "}
                        {String.fromCharCode(65 + item.question.correctIndex)}.{" "}
                        {item.question.options[item.question.correctIndex]}
                      </p>
                    </div>
                    <Link
                      href={`/watch/${item.lectureId}`}
                      onClick={onClose}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-900/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-slate-950 dark:border-white/12 dark:bg-white/10 dark:text-slate-200"
                    >
                      <span>Lecture</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={startFreshSprint}
              className="crystal-cta inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New 10-Question Sprint</span>
            </button>
          </div>
        </div>
      ) : currentItem ? (
        /* ==================== ACTIVE QUESTION VIEW ==================== */
        <div className="space-y-4">
          {/* Progress Bar + Counter */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-semibold">
              <span className="tabular-nums text-slate-600 dark:text-slate-300">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="tabular-nums text-emerald-700 dark:text-emerald-400">
                {summary.correct} correct so far
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-300"
                style={{
                  width: `${Math.round(
                    ((currentIdx + (hasAnswered ? 1 : 0)) / questions.length) *
                      100
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* Question Metadata + Bookmark */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider uppercase"
                style={{
                  backgroundColor: `rgba(${currentItem.subject.lightAccentRgb}, 0.14)`,
                  color: currentItem.subject.lightAccentHex,
                }}
              >
                {currentItem.subject.name} · L
                {String(currentItem.lectureNumber).padStart(2, "0")}
              </span>
              <span className="rounded-full border border-slate-900/10 bg-white/80 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider text-slate-700 uppercase dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-200">
                {currentItem.question.tier}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                toggleBookmark(currentItem.lectureId, currentItem.question.id)
              }
              aria-pressed={isBookmarked(
                currentItem.lectureId,
                currentItem.question.id
              )}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                isBookmarked(currentItem.lectureId, currentItem.question.id)
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  : "border-slate-900/12 bg-white/80 text-slate-600 hover:text-slate-950 dark:border-white/14 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${
                  isBookmarked(currentItem.lectureId, currentItem.question.id)
                    ? "fill-current"
                    : ""
                }`}
              />
              <span>
                {isBookmarked(currentItem.lectureId, currentItem.question.id)
                  ? "Saved"
                  : "Save"}
              </span>
            </button>
          </div>

          {/* Stem */}
          <p className="tabular-nums text-[15px] leading-relaxed font-semibold text-slate-950 sm:text-base dark:text-white">
            {currentItem.question.stem}
          </p>

          {/* Options */}
          <div className="space-y-2.5">
            {currentItem.question.options.map((opt, optIdx) => {
              const letter = String.fromCharCode(65 + optIdx);
              const isThisSelected = selectedIdx === optIdx;
              const isThisCorrect = optIdx === currentItem.question.correctIndex;

              let optClass =
                "border-slate-900/10 bg-white/75 text-slate-800 hover:border-sky-500/40 hover:bg-white dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:border-sky-400/40 dark:hover:bg-white/[0.1]";

              if (hasAnswered) {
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
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`flex min-h-[48px] w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left text-[13.5px] leading-snug transition-colors ${optClass}`}
                >
                  <span
                    className={`mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                      hasAnswered && isThisCorrect
                        ? "bg-emerald-500 text-white"
                        : hasAnswered && isThisSelected && !isThisCorrect
                          ? "bg-rose-500 text-white"
                          : "bg-slate-900/8 text-slate-700 dark:bg-white/12 dark:text-slate-200"
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {hasAnswered && isThisCorrect && (
                    <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                  {hasAnswered && isThisSelected && !isThisCorrect && (
                    <XCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback + Rationale */}
          {hasAnswered && (
            <div className="rounded-2xl border border-sky-500/24 bg-sky-500/[0.08] p-4 dark:border-sky-400/22 dark:bg-sky-500/[0.09]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold ${
                    isCorrect
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-rose-700 dark:text-rose-300"
                  }`}
                >
                  {isCorrect
                    ? "Correct — locked in!"
                    : `Incorrect — added to Mistakes Review (Key: ${String.fromCharCode(
                        65 + currentItem.question.correctIndex
                      )})`}
                </span>
                <Link
                  href={`/watch/${currentItem.lectureId}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-sky-700 hover:underline dark:text-sky-300"
                >
                  <span>{currentItem.lectureTitle}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                {currentItem.question.explanation}
              </p>
              {currentItem.question.clinicalPearl && (
                <p className="mt-2 border-t border-sky-500/15 pt-2 text-xs font-semibold text-slate-900 dark:text-sky-100">
                  Clinical Pearl: {currentItem.question.clinicalPearl}
                </p>
              )}
            </div>
          )}

          {/* Footer Controls */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setFinished(true)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              Finish Early
            </button>

            <button
              type="button"
              disabled={!hasAnswered}
              onClick={handleNext}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                hasAnswered
                  ? "crystal-cta"
                  : "cursor-not-allowed border border-slate-900/10 bg-slate-900/5 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500"
              }`}
            >
              <span>
                {currentIdx === questions.length - 1
                  ? "View Score Summary"
                  : "Next Question"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </ToolkitModalShell>
  );
}
