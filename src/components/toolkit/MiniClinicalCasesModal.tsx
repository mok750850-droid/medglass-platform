"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Play,
  RotateCcw,
  Stethoscope,
  XCircle,
} from "lucide-react";
import {
  MODULE_103_CLINICAL_CASES,
  type ClinicalCase,
} from "@/data/clinical-cases";
import { ToolkitModalShell } from "@/components/toolkit/ToolkitModalShell";

interface MiniClinicalCasesModalProps {
  open: boolean;
  onClose: () => void;
}

export function MiniClinicalCasesModal({
  open,
  onClose,
}: MiniClinicalCasesModalProps) {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    MODULE_103_CLINICAL_CASES[0].id
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [answersByStep, setAnswersByStep] = useState<Record<string, number>>(
    {}
  );
  const [caseCompleted, setCaseCompleted] = useState(false);
  const [completedCases, setCompletedCases] = useState<Record<string, boolean>>(
    {}
  );

  useEffect(() => {
    if (open) {
      setStepIdx(0);
      setCaseCompleted(false);
    }
  }, [open]);

  const activeCase: ClinicalCase =
    MODULE_103_CLINICAL_CASES.find((c) => c.id === selectedCaseId) ??
    MODULE_103_CLINICAL_CASES[0];

  const activeStep = activeCase.steps[stepIdx];
  const selectedOption = activeStep ? answersByStep[activeStep.id] : undefined;
  const hasAnsweredStep = selectedOption !== undefined;
  const isStepCorrect =
    activeStep !== undefined && selectedOption === activeStep.correctIndex;

  const selectCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setStepIdx(0);
    setCaseCompleted(false);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (!activeStep || hasAnsweredStep) return;
    setAnswersByStep((prev) => ({
      ...prev,
      [activeStep.id]: optionIdx,
    }));
  };

  const handleNextStep = () => {
    if (stepIdx < activeCase.steps.length - 1) {
      setStepIdx((prev) => prev + 1);
    } else {
      setCaseCompleted(true);
      setCompletedCases((prev) => ({ ...prev, [activeCase.id]: true }));
    }
  };

  const handleResetCase = () => {
    setAnswersByStep((prev) => {
      const next = { ...prev };
      activeCase.steps.forEach((s) => {
        delete next[s.id];
      });
      return next;
    });
    setStepIdx(0);
    setCaseCompleted(false);
  };

  const caseCorrectCount = activeCase.steps.filter(
    (s) => answersByStep[s.id] === s.correctIndex
  ).length;

  const currentCaseIndex = MODULE_103_CLINICAL_CASES.findIndex(
    (c) => c.id === activeCase.id
  );
  const nextCase =
    MODULE_103_CLINICAL_CASES[
      (currentCaseIndex + 1) % MODULE_103_CLINICAL_CASES.length
    ];

  return (
    <ToolkitModalShell
      open={open}
      onClose={onClose}
      badge="Step-by-Step Clinical Simulator"
      title="Mini Clinical Cases"
      subtitle="4 realistic Module 103 patient vignettes bridging preclinical mechanisms to bedside reasoning"
      accentRgb={activeCase.accentRgb}
      accentHex={activeCase.lightAccentHex}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-5">
        {/* 4-Case Subject Selector Strip */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MODULE_103_CLINICAL_CASES.map((c) => {
            const isActive = c.id === activeCase.id;
            const isDone = Boolean(completedCases[c.id]);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCase(c.id)}
                className={`relative rounded-2xl border p-2.5 text-left transition-all ${
                  isActive
                    ? "bg-white/95 shadow-sm dark:bg-white/[0.12]"
                    : "border-slate-900/10 bg-white/60 hover:bg-white/85 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
                }`}
                style={
                  isActive
                    ? {
                        borderColor: c.lightAccentHex,
                        boxShadow: `0 8px 22px -10px rgba(${c.accentRgb}, 0.55)`,
                      }
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="text-[10px] font-bold tracking-wider uppercase"
                    style={{ color: c.lightAccentHex }}
                  >
                    {c.subjectLabel}
                  </span>
                  {isDone && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  )}
                </div>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug font-semibold text-slate-900 dark:text-white">
                  {c.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* Patient Vignette Card */}
        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{
            borderColor: `rgba(${activeCase.accentRgb}, 0.34)`,
            background: `linear-gradient(135deg, rgba(${activeCase.accentRgb}, 0.11) 0%, rgba(255,255,255,0.04) 100%)`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: activeCase.lightAccentHex }}
              >
                <Stethoscope className="h-4 w-4" />
              </span>
              <div>
                <span
                  className="text-[10.5px] font-bold tracking-wider uppercase"
                  style={{ color: activeCase.lightAccentHex }}
                >
                  {activeCase.caseCode}
                </span>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {activeCase.patientLine}
                </p>
              </div>
            </div>

            <Link
              href={`/watch/${activeCase.lectureId}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-full border border-slate-900/12 bg-white/85 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:text-slate-950 dark:border-white/14 dark:bg-white/[0.08] dark:text-slate-200 dark:hover:text-white"
            >
              <span>Linked: {activeCase.lectureTitle}</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <p className="mt-3 text-[13.5px] leading-relaxed text-slate-800 sm:text-[14px] dark:text-slate-100">
            {activeCase.vignette}
          </p>

          {/* Vitals / Key Clinical Findings */}
          <div className="mt-3.5 grid grid-cols-3 gap-2">
            {activeCase.vitals.map((v) => (
              <div
                key={v.label}
                className="rounded-xl border border-slate-900/8 bg-white/75 px-3 py-2 dark:border-white/10 dark:bg-slate-950/45"
              >
                <span className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  <Activity className="h-2.5 w-2.5" />
                  {v.label}
                </span>
                <p className="tabular-nums mt-0.5 text-xs font-bold text-slate-950 dark:text-white">
                  {v.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Stepper Indicator */}
        <div className="flex items-center gap-2">
          {activeCase.steps.map((step, idx) => {
            const answered = answersByStep[step.id] !== undefined;
            const correct = answersByStep[step.id] === step.correctIndex;
            const isCurrent = !caseCompleted && idx === stepIdx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setCaseCompleted(false);
                  setStepIdx(idx);
                }}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11.5px] font-semibold transition-colors ${
                  isCurrent
                    ? "border-violet-500/45 bg-violet-500/14 text-violet-900 dark:text-violet-200"
                    : answered
                      ? correct
                        ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300"
                        : "border-rose-500/35 bg-rose-500/12 text-rose-800 dark:text-rose-300"
                      : "border-slate-900/10 bg-white/60 text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400"
                }`}
              >
                <span className="tabular-nums">Step {idx + 1}</span>
                <span className="hidden truncate sm:inline">
                  · {step.stepTitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Case Completion Debrief OR Active Step */}
        {caseCompleted ? (
          <div className="space-y-4 rounded-2xl border border-emerald-500/28 bg-emerald-500/[0.08] p-5 dark:bg-emerald-500/[0.09]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
                  Case Debrief Complete
                </span>
                <h3 className="tabular-nums mt-1 font-serif text-3xl text-slate-950 dark:text-white">
                  {caseCorrectCount} / {activeCase.steps.length} Reasoning Steps
                  Mastered
                </h3>
              </div>
              <button
                type="button"
                onClick={handleResetCase}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/12 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 dark:border-white/14 dark:bg-white/10 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay Case</span>
              </button>
            </div>

            <div className="space-y-2">
              {activeCase.steps.map((s, idx) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-900/8 bg-white/80 p-3 dark:border-white/10 dark:bg-white/[0.05]"
                >
                  <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Step {idx + 1} · {s.stepTitle}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                    {s.takeaway}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <Link
                href={`/watch/${activeCase.lectureId}`}
                onClick={onClose}
                className="crystal-cta inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Watch {activeCase.lectureTitle}</span>
              </Link>

              <button
                type="button"
                onClick={() => selectCase(nextCase.id)}
                className="liquid-pill inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white"
              >
                <span>Next Case: {nextCase.subjectLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : activeStep ? (
          <div className="space-y-3.5">
            <div>
              <span
                className="text-[11px] font-bold tracking-wider uppercase"
                style={{ color: activeCase.lightAccentHex }}
              >
                Reasoning Step {stepIdx + 1} of {activeCase.steps.length} ·{" "}
                {activeStep.stepTitle}
              </span>
              <p className="mt-1.5 text-[15px] leading-relaxed font-semibold text-slate-950 dark:text-white">
                {activeStep.prompt}
              </p>
            </div>

            <div className="space-y-2">
              {activeStep.options.map((opt, optIdx) => {
                const letter = String.fromCharCode(65 + optIdx);
                const isSelected = selectedOption === optIdx;
                const isCorrect = optIdx === activeStep.correctIndex;

                let btnClass =
                  "border-slate-900/10 bg-white/75 text-slate-800 hover:border-violet-500/40 hover:bg-white dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:border-violet-400/40 dark:hover:bg-white/[0.1]";

                if (hasAnsweredStep) {
                  if (isCorrect) {
                    btnClass =
                      "border-emerald-500/50 bg-emerald-500/15 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/18 dark:text-emerald-100";
                  } else if (isSelected && !isCorrect) {
                    btnClass =
                      "border-rose-500/50 bg-rose-500/15 text-rose-950 dark:border-rose-400/50 dark:bg-rose-500/18 dark:text-rose-100";
                  } else {
                    btnClass =
                      "border-slate-900/6 bg-white/40 text-slate-500 opacity-65 dark:border-white/6 dark:bg-white/[0.025] dark:text-slate-400";
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={hasAnsweredStep}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`flex min-h-[48px] w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left text-[13.5px] leading-snug transition-colors ${btnClass}`}
                  >
                    <span
                      className={`mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                        hasAnsweredStep && isCorrect
                          ? "bg-emerald-500 text-white"
                          : hasAnsweredStep && isSelected && !isCorrect
                            ? "bg-rose-500 text-white"
                            : "bg-slate-900/8 text-slate-700 dark:bg-white/12 dark:text-slate-200"
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {hasAnsweredStep && isCorrect && (
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {hasAnsweredStep && isSelected && !isCorrect && (
                      <XCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {hasAnsweredStep && (
              <div className="rounded-2xl border border-violet-500/24 bg-violet-500/[0.08] p-4 dark:border-violet-400/22 dark:bg-violet-500/[0.09]">
                <span
                  className={`text-xs font-bold ${
                    isStepCorrect
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-rose-700 dark:text-rose-300"
                  }`}
                >
                  {isStepCorrect
                    ? "Sound clinical reasoning!"
                    : `Review mechanism — correct answer is ${String.fromCharCode(
                        65 + activeStep.correctIndex
                      )}.`}
                </span>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeStep.rationale}
                </p>
                <p className="mt-2 border-t border-violet-500/18 pt-2 text-xs font-semibold text-slate-950 dark:text-violet-100">
                  Key Takeaway: {activeStep.takeaway}
                </p>
              </div>
            )}

            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                disabled={!hasAnsweredStep}
                onClick={handleNextStep}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                  hasAnsweredStep
                    ? "crystal-cta"
                    : "cursor-not-allowed border border-slate-900/10 bg-slate-900/5 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500"
                }`}
              >
                <span>
                  {stepIdx === activeCase.steps.length - 1
                    ? "Complete Case Debrief"
                    : "Next Reasoning Step"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </ToolkitModalShell>
  );
}
