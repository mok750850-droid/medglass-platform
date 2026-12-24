"use client";

import React, { useState } from "react";
import { Loader2, Save, X } from "lucide-react";
import type {
  DbLectureRow,
  DbSubjectRow,
  SubjectId,
} from "@/types/curriculum";

interface LectureEditorModalProps {
  subjects: DbSubjectRow[];
  initialLecture: DbLectureRow | null;
  nextSortOrder: number;
  onClose: () => void;
  onSave: (payload: DbLectureRow, isNew: boolean) => Promise<void>;
}

const DEFAULT_THUMBS: Record<SubjectId, string> = {
  physiology: "/images/lectures/physiology-l01.jpg",
  anatomy: "/images/lectures/anatomy-l01.jpg",
  biochemistry: "/images/lectures/biochemistry-l01.jpg",
  histology: "/images/lectures/histology-l01.jpg",
};

function parseDurationToSeconds(label: string): number {
  const parts = label
    .trim()
    .split(":")
    .map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return 1800;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 1800;
}

function slugifyLectureId(
  moduleId: string,
  subjectId: SubjectId,
  lectureNumber: number,
  title: string
): string {
  const modShort = moduleId.replace("module-", "m");
  const subjShort = subjectId.slice(0, 4);
  const cleanTitle = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 18);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${modShort}-${subjShort}-l${lectureNumber}-${cleanTitle || rand}`;
}

export function LectureEditorModal({
  subjects,
  initialLecture,
  nextSortOrder,
  onClose,
  onSave,
}: LectureEditorModalProps) {
  const isNew = !initialLecture;

  const [subjectId, setSubjectId] = useState<SubjectId>(
    initialLecture?.subject_id ?? "physiology"
  );
  const [moduleId, setModuleId] = useState<string>(
    initialLecture?.module_id ?? "module-103"
  );
  const [lectureNumber, setLectureNumber] = useState<number>(
    initialLecture?.lecture_number ?? 1
  );
  const [lectureCode, setLectureCode] = useState<string>(
    initialLecture?.lecture_code ?? "L01"
  );
  const [title, setTitle] = useState<string>(initialLecture?.title ?? "");
  const [subtitle, setSubtitle] = useState<string>(
    initialLecture?.subtitle ?? ""
  );
  const [instructor, setInstructor] = useState<string>(
    initialLecture?.instructor ?? "Module 103 Faculty"
  );
  const [durationLabel, setDurationLabel] = useState<string>(
    initialLecture?.duration_label ?? "35:00"
  );
  const [videoUrl, setVideoUrl] = useState<string>(
    initialLecture?.video_url ?? "https://www.youtube.com/watch?v=v7Q9BrNEYpw"
  );
  const [thumbnailUrl, setThumbnailUrl] = useState<string>(
    initialLecture?.thumbnail_url ?? DEFAULT_THUMBS.physiology
  );
  const [notesLightUrl, setNotesLightUrl] = useState<string>(
    initialLecture?.notes_light_url ?? "/pdfs/m103-phys-l1-notes-light.pdf"
  );
  const [notesDarkUrl, setNotesDarkUrl] = useState<string>(
    initialLecture?.notes_dark_url ?? "/pdfs/m103-phys-l1-notes-dark.pdf"
  );
  const [notesPageCount, setNotesPageCount] = useState<string>(
    initialLecture?.notes_page_count ?? "12 pages"
  );
  const [mcqLightUrl, setMcqLightUrl] = useState<string>(
    initialLecture?.mcq_light_url ?? "/pdfs/m103-phys-l1-mcq-light.pdf"
  );
  const [mcqDarkUrl, setMcqDarkUrl] = useState<string>(
    initialLecture?.mcq_dark_url ?? "/pdfs/m103-phys-l1-mcq-dark.pdf"
  );
  const [mcqCountLabel, setMcqCountLabel] = useState<string>(
    initialLecture?.mcq_count_label ?? "40 Verified MCQs"
  );
  const [sortOrder, setSortOrder] = useState<number>(
    initialLecture?.sort_order ?? nextSortOrder
  );
  const [published, setPublished] = useState<boolean>(
    initialLecture?.published ?? true
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubjectChange = (nextSubj: SubjectId) => {
    setSubjectId(nextSubj);
    if (isNew && Object.values(DEFAULT_THUMBS).includes(thumbnailUrl)) {
      setThumbnailUrl(DEFAULT_THUMBS[nextSubj]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Lecture title is required.");
      return;
    }

    setSaving(true);
    try {
      const id =
        initialLecture?.id ??
        slugifyLectureId(moduleId, subjectId, lectureNumber, title);

      const payload: DbLectureRow = {
        id,
        module_id: moduleId,
        subject_id: subjectId,
        lecture_number: Number(lectureNumber) || 1,
        lecture_code:
          lectureCode.trim() || `L${String(lectureNumber).padStart(2, "0")}`,
        title: title.trim(),
        subtitle: subtitle.trim(),
        instructor: instructor.trim() || "Module 103 Faculty",
        duration_label: durationLabel.trim() || "30:00",
        duration_seconds: parseDurationToSeconds(durationLabel),
        video_url: videoUrl.trim(),
        thumbnail_url: thumbnailUrl.trim() || DEFAULT_THUMBS[subjectId],
        notes_light_url: notesLightUrl.trim(),
        notes_dark_url: notesDarkUrl.trim(),
        notes_page_count: notesPageCount.trim(),
        mcq_light_url: mcqLightUrl.trim(),
        mcq_dark_url: mcqDarkUrl.trim(),
        mcq_count_label: mcqCountLabel.trim(),
        high_yield_summary: initialLecture?.high_yield_summary ?? [
          "Core high-yield exam takeaways synced from MedGlass Admin Studio.",
        ],
        chapters: initialLecture?.chapters ?? [
          {
            id: `${id}-c1`,
            title: "Introduction & Core Principles",
            startSeconds: 0,
            timestampLabel: "00:00",
          },
        ],
        published,
        sort_order: Number(sortOrder) || nextSortOrder,
      };

      await onSave(payload, isNew);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save lecture."
      );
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
            <span className="text-[11px] font-bold tracking-wider text-violet-700 uppercase dark:text-violet-300">
              {isNew ? "New Lecture" : `Editing ${initialLecture.lecture_code}`}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 sm:text-3xl dark:text-white">
              {isNew ? "Create Lecture" : initialLecture.title}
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
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Subject
              </label>
              <select
                value={subjectId}
                onChange={(e) =>
                  handleSubjectChange(e.target.value as SubjectId)
                }
                className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-slate-900/90 dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Module
              </label>
              <select
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-slate-900/90 dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
              >
                <option value="module-103">Module 103</option>
                <option value="module-102">Module 102</option>
                <option value="module-101">Module 101</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Code
                </label>
                <input
                  type="text"
                  value={lectureCode}
                  onChange={(e) => setLectureCode(e.target.value)}
                  placeholder="L03"
                  className="tabular-nums min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Lec #
                </label>
                <input
                  type="number"
                  min={1}
                  value={lectureNumber}
                  onChange={(e) => {
                    const n = Number(e.target.value) || 1;
                    setLectureNumber(n);
                    if (isNew) {
                      setLectureCode(`L${String(n).padStart(2, "0")}`);
                    }
                  }}
                  className="tabular-nums min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Lecture Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Resting Membrane Potential & Action Potential"
              className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3.5 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Description / Subtitle
            </label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Concise high-yield summary of what this lecture covers..."
              className="w-full rounded-xl border border-slate-900/12 bg-white/85 px-3.5 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Duration (MM:SS)
              </label>
              <input
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                placeholder="42:18"
                className="tabular-nums min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Instructor
              </label>
              <input
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 1)}
                className="tabular-nums min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Video URL (YouTube URL or ID)
              </label>
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Thumbnail Image Path / URL
              </label>
              <input
                type="text"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="/images/lectures/physiology-l01.jpg"
                className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-900/8 bg-white/55 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="mb-2.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Study PDFs (Light &amp; Dark Versions)
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Notes PDF — Light URL
                </label>
                <input
                  type="text"
                  value={notesLightUrl}
                  onChange={(e) => setNotesLightUrl(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-900/12 bg-white/90 px-3 py-1.5 text-xs text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Notes PDF — Dark URL
                </label>
                <input
                  type="text"
                  value={notesDarkUrl}
                  onChange={(e) => setNotesDarkUrl(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-900/12 bg-white/90 px-3 py-1.5 text-xs text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  MCQ Bank PDF — Light URL
                </label>
                <input
                  type="text"
                  value={mcqLightUrl}
                  onChange={(e) => setMcqLightUrl(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-900/12 bg-white/90 px-3 py-1.5 text-xs text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  MCQ Bank PDF — Dark URL
                </label>
                <input
                  type="text"
                  value={mcqDarkUrl}
                  onChange={(e) => setMcqDarkUrl(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-900/12 bg-white/90 px-3 py-1.5 text-xs text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Notes Pages Label
                </label>
                <input
                  type="text"
                  value={notesPageCount}
                  onChange={(e) => setNotesPageCount(e.target.value)}
                  placeholder="14 pages"
                  className="min-h-[42px] w-full rounded-xl border border-slate-900/12 bg-white/90 px-3 py-1.5 text-xs text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  MCQ Pool Badge Label
                </label>
                <input
                  type="text"
                  value={mcqCountLabel}
                  onChange={(e) => setMcqCountLabel(e.target.value)}
                  placeholder="48 Verified MCQs"
                  className="min-h-[42px] w-full rounded-xl border border-slate-900/12 bg-white/90 px-3 py-1.5 text-xs text-slate-950 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#60A5FA] dark:focus:ring-[#60A5FA]/24"
                />
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-900/10 bg-white/70 px-4 py-3 dark:border-white/12 dark:bg-white/[0.04]">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Published on Student Portal
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Unpublished lectures remain hidden from public visitors via RLS.
              </p>
            </div>
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-5 w-5 accent-emerald-600"
            />
          </label>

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
              <span>{isNew ? "Create Lecture" : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
