"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, FileJson, Loader2, Save, Upload, X } from "lucide-react";
import type {
  DbLectureRow,
  DbMcqRow,
  QuizTier,
} from "@/types/curriculum";

const QUIZ_TIERS: QuizTier[] = [
  "TRAP",
  "HIGH-YIELD",
  "HIGH LEVEL",
  "WRITTEN KEY",
  "CORE",
];

interface McqEditorModalProps {
  lectures: DbLectureRow[];
  defaultLectureId: string;
  initialMcq: DbMcqRow | null;
  nextSortOrder: number;
  onClose: () => void;
  onSave: (payload: Omit<DbMcqRow, "id"> & { id?: string }, isNew: boolean) => Promise<void>;
}

export function McqEditorModal({
  lectures,
  defaultLectureId,
  initialMcq,
  nextSortOrder,
  onClose,
  onSave,
}: McqEditorModalProps) {
  const isNew = !initialMcq;

  const [lectureId, setLectureId] = useState<string>(
    initialMcq?.lecture_id ?? defaultLectureId
  );
  const [tag, setTag] = useState<QuizTier>(initialMcq?.tag ?? "HIGH-YIELD");
  const [question, setQuestion] = useState<string>(initialMcq?.question ?? "");
  const [options, setOptions] = useState<[string, string, string, string]>(() => {
    const src = Array.isArray(initialMcq?.options) ? initialMcq.options : [];
    return [src[0] ?? "", src[1] ?? "", src[2] ?? "", src[3] ?? ""];
  });
  const [correctIndex, setCorrectIndex] = useState<number>(
    initialMcq?.correct_index ?? 0
  );
  const [explanation, setExplanation] = useState<string>(
    initialMcq?.explanation ?? ""
  );
  const [sortOrder, setSortOrder] = useState<number>(
    initialMcq?.sort_order ?? nextSortOrder
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOptionChange = (idx: number, val: string) => {
    setOptions((prev) => {
      const next = [...prev] as [string, string, string, string];
      next[idx] = val;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!lectureId) {
      setError("Please select a lecture.");
      return;
    }
    if (!question.trim()) {
      setError("Question stem is required.");
      return;
    }
    if (options.some((opt) => !opt.trim())) {
      setError("All 4 answer choices (A–D) are required.");
      return;
    }
    if (!explanation.trim()) {
      setError("Explanation is required for student feedback.");
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          id: initialMcq?.id,
          lecture_id: lectureId,
          tag,
          question: question.trim(),
          options: options.map((o) => o.trim()),
          correct_index: correctIndex,
          explanation: explanation.trim(),
          sort_order: Number(sortOrder) || nextSortOrder,
        },
        isNew
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save MCQ.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6 dark:bg-black/75"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass-strong glass-scroll max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] p-5 sm:p-7"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-900/10 pb-4 dark:border-white/10">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
              {isNew ? "New Verified MCQ" : "Edit MCQ"}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 sm:text-3xl dark:text-white">
              {isNew ? "Add Question to Bank" : "Update Question"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-900/10 bg-white/70 text-slate-600 hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-800 dark:text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Lecture
              </label>
              <select
                value={lectureId}
                onChange={(e) => setLectureId(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28 dark:border-white/14 dark:bg-slate-900/90 dark:text-white"
              >
                {lectures.map((lec) => (
                  <option key={lec.id} value={lec.id}>
                    [{lec.subject_id.toUpperCase()} {lec.lecture_code}]{" "}
                    {lec.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tier / Difficulty
              </label>
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value as QuizTier)}
                className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28 dark:border-white/14 dark:bg-slate-900/90 dark:text-white"
              >
                {QUIZ_TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Question Stem *
            </label>
            <textarea
              rows={3}
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Write the clinical or preclinical MCQ question stem..."
              className="w-full rounded-xl border border-slate-900/12 bg-white/85 px-3.5 py-2 text-sm text-slate-950 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28 dark:border-white/14 dark:bg-white/[0.06] dark:text-white"
            />
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Answer Choices (select the correct answer radio) *
            </label>
            {(["A", "B", "C", "D"] as const).map((letter, idx) => {
              const isCorrect = correctIndex === idx;
              return (
                <div
                  key={letter}
                  className={`flex items-center gap-2.5 rounded-2xl border p-2 transition-colors ${
                    isCorrect
                      ? "border-emerald-500/45 bg-emerald-500/10"
                      : "border-slate-900/10 bg-white/65 dark:border-white/10 dark:bg-white/[0.03]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(idx)}
                    aria-label={`Mark option ${letter} as correct`}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                      isCorrect
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-900/8 text-slate-600 hover:bg-slate-900/14 dark:bg-white/10 dark:text-slate-300"
                    }`}
                  >
                    {letter}
                  </button>
                  <input
                    type="text"
                    required
                    value={options[idx]}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Choice ${letter}...`}
                    className="min-h-[38px] w-full bg-transparent px-1 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none dark:text-white"
                  />
                </div>
              );
            })}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Clinical Rationale / Explanation *
            </label>
            <textarea
              rows={3}
              required
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explain why the correct answer is right and highlight any exam traps..."
              className="w-full rounded-xl border border-slate-900/12 bg-white/85 px-3.5 py-2 text-sm text-slate-950 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28 dark:border-white/14 dark:bg-white/[0.06] dark:text-white"
            />
          </div>

          <div className="w-32">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Sort Order
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 1)}
              className="tabular-nums min-h-[42px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-1.5 text-sm text-slate-950 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28 dark:border-white/14 dark:bg-white/[0.06] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-900/10 pt-4 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="liquid-chip min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="crystal-cta inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2 text-xs font-semibold disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{isNew ? "Add MCQ" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface BulkMcqImportModalProps {
  lectures: DbLectureRow[];
  defaultLectureId: string;
  onClose: () => void;
  onImport: (
    lectureId: string,
    rows: Array<Omit<DbMcqRow, "id">>
  ) => Promise<void>;
}

const SAMPLE_JSON = JSON.stringify(
  [
    {
      tag: "TRAP",
      question:
        "Which transport process saturates at Tmax without direct ATP hydrolysis?",
      options: [
        "Simple lipid diffusion",
        "Facilitated diffusion via GLUT carriers",
        "Primary active Na+/K+-ATPase",
        "Bulk osmosis through aquaporins",
      ],
      correct_index: 1,
      explanation:
        "Facilitated diffusion uses finite carrier binding sites (showing Tmax saturation) while moving down the concentration gradient without ATP.",
    },
    {
      tag: "HIGH-YIELD",
      question:
        "Which collagen type predominates in hyaline and elastic cartilage?",
      options: ["Type I", "Type II", "Type III", "Type IV"],
      correct_index: 1,
      explanation:
        "Hyaline and elastic cartilage contain predominantly Type II collagen; fibrocartilage uniquely combines dense Type I with Type II.",
    },
  ],
  null,
  2
);

export function BulkMcqImportModal({
  lectures,
  defaultLectureId,
  onClose,
  onImport,
}: BulkMcqImportModalProps) {
  const [lectureId, setLectureId] = useState<string>(defaultLectureId);
  const [rawJson, setRawJson] = useState<string>("");
  const [importing, setImporting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const parsed = useMemo(() => {
    if (!rawJson.trim()) {
      return { valid: [] as Array<Omit<DbMcqRow, "id">>, error: null as string | null };
    }
    try {
      const json = JSON.parse(rawJson);
      if (!Array.isArray(json)) {
        return {
          valid: [],
          error: "JSON must be an array of question objects: [ { ... } ]",
        };
      }
      const valid: Array<Omit<DbMcqRow, "id">> = [];
      for (let i = 0; i < json.length; i++) {
        const item = json[i] as Record<string, unknown>;
        const q = String(item.question ?? item.stem ?? "").trim();
        const opts = Array.isArray(item.options)
          ? item.options.map((o) => String(o).trim()).filter(Boolean)
          : Array.isArray(item.choices)
          ? item.choices.map((o) => String(o).trim()).filter(Boolean)
          : [];
        const rawTag = String(item.tag ?? item.tier ?? "CORE")
          .trim()
          .toUpperCase() as QuizTier;
        const tag: QuizTier = QUIZ_TIERS.includes(rawTag) ? rawTag : "CORE";
        const idx = Number(
          item.correct_index ?? item.correctIndex ?? 0
        );
        const explanation = String(item.explanation ?? "").trim();

        if (!q || opts.length < 4 || Number.isNaN(idx) || idx < 0 || idx > 3 || !explanation) {
          return {
            valid: [],
            error: `Item #${i + 1} is missing required fields (question, 4 options, correct_index 0–3, explanation).`,
          };
        }

        valid.push({
          lecture_id: lectureId,
          tag,
          question: q,
          options: opts.slice(0, 4),
          correct_index: idx,
          explanation,
          sort_order: i + 1,
        });
      }
      return { valid, error: null };
    } catch (err) {
      return {
        valid: [],
        error:
          err instanceof Error ? `Invalid JSON: ${err.message}` : "Invalid JSON",
      };
    }
  }, [rawJson, lectureId]);

  const handleImport = async () => {
    setSubmitError(null);
    if (!lectureId) {
      setSubmitError("Select a target lecture first.");
      return;
    }
    if (parsed.error || parsed.valid.length === 0) {
      setSubmitError(parsed.error ?? "Paste a valid JSON array of MCQs first.");
      return;
    }

    setImporting(true);
    try {
      await onImport(lectureId, parsed.valid);
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Bulk import failed."
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6 dark:bg-black/75"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass-strong glass-scroll max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] p-5 sm:p-7"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-900/10 pb-4 dark:border-white/10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-sky-700 uppercase dark:text-sky-300">
              <FileJson className="h-3.5 w-3.5" />
              Bulk JSON Importer
            </span>
            <h2 className="font-serif text-2xl text-slate-950 sm:text-3xl dark:text-white">
              Import MCQs for Lecture
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-900/10 bg-white/70 text-slate-600 hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Target Lecture
              </label>
              <select
                value={lectureId}
                onChange={(e) => setLectureId(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28 dark:border-white/14 dark:bg-slate-900/90 dark:text-white"
              >
                {lectures.map((lec) => (
                  <option key={lec.id} value={lec.id}>
                    [{lec.subject_id.toUpperCase()} {lec.lecture_code}]{" "}
                    {lec.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setRawJson(SAMPLE_JSON)}
              className="liquid-chip min-h-[44px] shrink-0 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Load Sample JSON
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              JSON Array (`tag`, `question`, `options` [4], `correct_index` 0–3,
              `explanation`)
            </label>
            <textarea
              rows={10}
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
              placeholder='[ { "tag": "TRAP", "question": "...", "options": ["A","B","C","D"], "correct_index": 0, "explanation": "..." } ]'
              className="w-full rounded-2xl border border-slate-900/12 bg-white/85 p-3.5 text-xs leading-relaxed text-slate-950 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28 dark:border-white/14 dark:bg-white/[0.05] dark:text-slate-100"
            />
          </div>

          {parsed.error && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-800 dark:text-rose-200">
              {parsed.error}
            </div>
          )}

          {!parsed.error && parsed.valid.length > 0 && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="tabular-nums">
                Validated {parsed.valid.length} ready-to-import{" "}
                {parsed.valid.length === 1 ? "MCQ" : "MCQs"}.
              </span>
            </div>
          )}

          {submitError && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-800 dark:text-rose-200">
              {submitError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-900/10 pt-4 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="liquid-chip min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={importing || parsed.valid.length === 0}
              onClick={handleImport}
              className="crystal-cta inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {importing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span className="tabular-nums">
                Import {parsed.valid.length > 0 ? parsed.valid.length : ""} MCQs
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
