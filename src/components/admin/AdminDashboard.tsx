"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileJson,
  FileText,
  HelpCircle,
  Layers,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Video,
} from "lucide-react";
import { BRAND_NAME } from "@/config/site";
import type {
  DbLectureRow,
  DbMcqRow,
  DbSubjectRow,
  QuizTier,
  SubjectId,
} from "@/types/curriculum";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { LectureEditorModal } from "@/components/admin/LectureEditorModal";
import {
  BulkMcqImportModal,
  McqEditorModal,
} from "@/components/admin/McqModals";

interface AdminDashboardProps {
  adminEmail: string;
  initialSubjects: DbSubjectRow[];
  initialLectures: DbLectureRow[];
  initialMcqs: DbMcqRow[];
}

const TIER_STYLES: Record<QuizTier, string> = {
  TRAP: "border-rose-500/30 bg-rose-500/12 text-rose-700 dark:text-rose-300",
  "HIGH-YIELD":
    "border-violet-500/30 bg-violet-500/12 text-violet-700 dark:text-violet-300",
  "HIGH LEVEL":
    "border-sky-500/30 bg-sky-500/12 text-sky-700 dark:text-sky-300",
  "WRITTEN KEY":
    "border-amber-500/30 bg-amber-500/12 text-amber-800 dark:text-amber-300",
  CORE: "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
};

async function triggerPublicRevalidation() {
  try {
    await fetch("/api/admin/revalidate", { method: "POST" });
  } catch {
    // Non-blocking: public pages are force-dynamic too
  }
}

export function AdminDashboard({
  adminEmail,
  initialSubjects,
  initialLectures,
  initialMcqs,
}: AdminDashboardProps) {
  const router = useRouter();
  const [subjects] = useState<DbSubjectRow[]>(initialSubjects);
  const [lectures, setLectures] = useState<DbLectureRow[]>(initialLectures);
  const [mcqs, setMcqs] = useState<DbMcqRow[]>(initialMcqs);

  const [activeTab, setActiveTab] = useState<"lectures" | "mcqs">("lectures");
  const [subjectFilter, setSubjectFilter] = useState<"all" | SubjectId>("all");
  const [lectureSearch, setLectureSearch] = useState("");

  const [selectedLectureId, setSelectedLectureId] = useState<string>(
    initialLectures[0]?.id ?? ""
  );
  const [tierFilter, setTierFilter] = useState<"ALL" | QuizTier>("ALL");
  const [mcqSearch, setMcqSearch] = useState("");

  const [editingLecture, setEditingLecture] = useState<DbLectureRow | null>(
    null
  );
  const [showLectureModal, setShowLectureModal] = useState(false);

  const [editingMcq, setEditingMcq] = useState<DbMcqRow | null>(null);
  const [showMcqModal, setShowMcqModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const [signingOut, setSigningOut] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3400);
  };

  const subjectMap = useMemo(() => {
    const map: Record<string, DbSubjectRow> = {};
    subjects.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [subjects]);

  const mcqCountByLecture = useMemo(() => {
    const counts: Record<string, number> = {};
    mcqs.forEach((m) => {
      counts[m.lecture_id] = (counts[m.lecture_id] ?? 0) + 1;
    });
    return counts;
  }, [mcqs]);

  const publishedCount = lectures.filter((l) => l.published).length;
  const draftCount = lectures.length - publishedCount;

  const filteredLectures = useMemo(() => {
    const q = lectureSearch.trim().toLowerCase();
    return lectures.filter((lec) => {
      if (subjectFilter !== "all" && lec.subject_id !== subjectFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lec.title.toLowerCase().includes(q) ||
        lec.subtitle.toLowerCase().includes(q) ||
        lec.lecture_code.toLowerCase().includes(q)
      );
    });
  }, [lectures, subjectFilter, lectureSearch]);

  const filteredMcqs = useMemo(() => {
    const q = mcqSearch.trim().toLowerCase();
    return mcqs.filter((m) => {
      if (selectedLectureId && m.lecture_id !== selectedLectureId) return false;
      if (tierFilter !== "ALL" && m.tag !== tierFilter) return false;
      if (!q) return true;
      return (
        m.question.toLowerCase().includes(q) ||
        m.explanation.toLowerCase().includes(q)
      );
    });
  }, [mcqs, selectedLectureId, tierFilter, mcqSearch]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setSigningOut(false);
    }
  };

  const handleSaveLecture = async (payload: DbLectureRow, isNew: boolean) => {
    const supabase = createSupabaseBrowserClient();
    if (isNew) {
      const { data, error } = await supabase
        .from("lectures")
        .insert(payload)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const created = data as DbLectureRow;
      setLectures((prev) =>
        [...prev, created].sort(
          (a, b) => a.sort_order - b.sort_order || a.lecture_number - b.lecture_number
        )
      );
      if (!selectedLectureId) setSelectedLectureId(created.id);
      await triggerPublicRevalidation();
      showToast(`Created lecture "${created.title}"`);
    } else {
      const { id, ...updateFields } = payload;
      const { data, error } = await supabase
        .from("lectures")
        .update(updateFields)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const updated = data as DbLectureRow;
      setLectures((prev) =>
        prev
          .map((l) => (l.id === updated.id ? updated : l))
          .sort(
            (a, b) => a.sort_order - b.sort_order || a.lecture_number - b.lecture_number
          )
      );
      await triggerPublicRevalidation();
      showToast(`Updated "${updated.title}"`);
    }
  };

  const handleTogglePublished = async (lecture: DbLectureRow) => {
    const nextVal = !lecture.published;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("lectures")
      .update({ published: nextVal })
      .eq("id", lecture.id);

    if (error) {
      showToast(error.message, "error");
      return;
    }

    setLectures((prev) =>
      prev.map((l) => (l.id === lecture.id ? { ...l, published: nextVal } : l))
    );
    await triggerPublicRevalidation();
    showToast(
      nextVal
        ? `Published "${lecture.title}" to public portal`
        : `Moved "${lecture.title}" to Draft`
    );
  };

  const handleDeleteLecture = async (lecture: DbLectureRow) => {
    const confirmed = window.confirm(
      `Delete "${lecture.title}" and all ${mcqCountByLecture[lecture.id] ?? 0} linked MCQs? This cannot be undone.`
    );
    if (!confirmed) return;

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("lectures")
      .delete()
      .eq("id", lecture.id);
    if (error) {
      showToast(error.message, "error");
      return;
    }

    setLectures((prev) => prev.filter((l) => l.id !== lecture.id));
    setMcqs((prev) => prev.filter((m) => m.lecture_id !== lecture.id));
    if (selectedLectureId === lecture.id) {
      const next = lectures.find((l) => l.id !== lecture.id);
      setSelectedLectureId(next?.id ?? "");
    }
    await triggerPublicRevalidation();
    showToast(`Deleted "${lecture.title}"`);
  };

  const handleSaveMcq = async (
    payload: Omit<DbMcqRow, "id"> & { id?: string },
    isNew: boolean
  ) => {
    const supabase = createSupabaseBrowserClient();
    if (isNew) {
      const { id: _unused, ...insertFields } = payload;
      void _unused;
      const { data, error } = await supabase
        .from("mcqs")
        .insert(insertFields)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const created = data as DbMcqRow;
      setMcqs((prev) =>
        [...prev, created].sort((a, b) => a.sort_order - b.sort_order)
      );
      await triggerPublicRevalidation();
      showToast("Added new MCQ to lecture bank");
    } else if (payload.id) {
      const { id, ...updateFields } = payload;
      const { data, error } = await supabase
        .from("mcqs")
        .update(updateFields)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const updated = data as DbMcqRow;
      setMcqs((prev) =>
        prev
          .map((m) => (m.id === updated.id ? updated : m))
          .sort((a, b) => a.sort_order - b.sort_order)
      );
      await triggerPublicRevalidation();
      showToast("Updated MCQ");
    }
  };

  const handleDeleteMcq = async (mcq: DbMcqRow) => {
    const confirmed = window.confirm("Delete this MCQ permanently?");
    if (!confirmed) return;

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("mcqs").delete().eq("id", mcq.id);
    if (error) {
      showToast(error.message, "error");
      return;
    }

    setMcqs((prev) => prev.filter((m) => m.id !== mcq.id));
    await triggerPublicRevalidation();
    showToast("Deleted MCQ");
  };

  const handleBulkImportMcqs = async (
    lectureId: string,
    rows: Array<Omit<DbMcqRow, "id">>
  ) => {
    const supabase = createSupabaseBrowserClient();
    const existingCount = mcqCountByLecture[lectureId] ?? 0;
    const prepared = rows.map((r, i) => ({
      ...r,
      lecture_id: lectureId,
      sort_order: existingCount + i + 1,
    }));

    const { data, error } = await supabase
      .from("mcqs")
      .insert(prepared)
      .select("*");
    if (error) throw new Error(error.message);

    const inserted = (data ?? []) as DbMcqRow[];
    setMcqs((prev) =>
      [...prev, ...inserted].sort((a, b) => a.sort_order - b.sort_order)
    );
    setSelectedLectureId(lectureId);
    await triggerPublicRevalidation();
    showToast(`Imported ${inserted.length} MCQs cleanly`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed right-4 bottom-5 z-50 flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold shadow-xl ${
            toast.type === "error"
              ? "border-rose-500/40 bg-rose-600 text-white"
              : "border-emerald-500/40 bg-slate-950 text-white dark:bg-white dark:text-slate-950"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      {/* ==================== TOP HEADER ==================== */}
      <LiquidCard
        accentRgb="167, 139, 250"
        accentRim
        className="relative overflow-hidden rounded-[30px] p-5 sm:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-85 dark:opacity-55"
          style={{
            background:
              "radial-gradient(60% 60% at 96% 4%, rgba(124, 58, 237, 0.16) 0%, rgba(2, 132, 199, 0.08) 46%, transparent 78%)",
          }}
        />
        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live Supabase Sync
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/75 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                {adminEmail}
              </span>
            </div>

            <h1 className="mt-3 font-serif text-3xl tracking-tight text-slate-950 sm:text-4xl dark:text-white">
              {BRAND_NAME} Admin Studio
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300/85">
              Publish lectures, update Light &amp; Dark PDFs, and curate
              verified 5-tier MCQs with instant live sync.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="liquid-pill inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-800 hover:text-slate-950 dark:text-slate-100 dark:hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Live Site</span>
            </Link>

            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-rose-500/25 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-500/18 disabled:opacity-60 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{signingOut ? "Signing Out..." : "Sign Out"}</span>
            </button>
          </div>
        </div>
      </LiquidCard>

      {/* ==================== 4 KPI SUMMARY CARDS ==================== */}
      <section className="mt-5 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <LiquidCard
          accentRgb="167, 139, 250"
          accentRim
          className="rounded-[24px] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-violet-700 uppercase dark:text-violet-300">
              Subjects
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/14 text-violet-700 dark:text-violet-300">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-3 font-serif text-3xl text-slate-950 sm:text-4xl dark:text-white">
            {subjects.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Phys · Anat · Bioc · Hist
          </p>
        </LiquidCard>

        <LiquidCard
          accentRgb="255, 77, 109"
          accentRim
          className="rounded-[24px] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-rose-700 uppercase dark:text-rose-300">
              Lectures
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/14 text-rose-700 dark:text-rose-300">
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-3 font-serif text-3xl text-slate-950 sm:text-4xl dark:text-white">
            {lectures.length}
          </p>
          <p className="tabular-nums mt-1 text-xs text-slate-500 dark:text-slate-400">
            {publishedCount} Published · {draftCount} Draft
          </p>
        </LiquidCard>

        <LiquidCard
          accentRgb="16, 185, 129"
          accentRim
          className="rounded-[24px] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
              Interactive MCQs
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/14 text-emerald-700 dark:text-emerald-300">
              <HelpCircle className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-3 font-serif text-3xl text-slate-950 sm:text-4xl dark:text-white">
            {mcqs.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            5-Tier Exam Tagged
          </p>
        </LiquidCard>

        <LiquidCard
          accentRgb="56, 189, 248"
          accentRim
          className="rounded-[24px] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-sky-700 uppercase dark:text-sky-300">
              Student Access
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/14 text-sky-700 dark:text-sky-300">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl text-slate-950 sm:text-4xl dark:text-white">
            Open
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Read-only RLS · Zero Login
          </p>
        </LiquidCard>
      </section>

      {/* ==================== MANAGER TABS ==================== */}
      <div className="mt-7 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <div
          role="tablist"
          className="liquid-pill inline-flex w-full items-center gap-1 rounded-full p-1.5 sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "lectures"}
            onClick={() => setActiveTab("lectures")}
            className={`min-h-[42px] flex-1 rounded-full px-5 py-2 text-xs font-semibold transition-colors sm:min-h-0 sm:flex-none ${
              activeTab === "lectures"
                ? "liquid-pill-active bg-slate-950 text-white dark:bg-white/15 dark:text-white"
                : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            Lectures Manager ({lectures.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "mcqs"}
            onClick={() => setActiveTab("mcqs")}
            className={`min-h-[42px] flex-1 rounded-full px-5 py-2 text-xs font-semibold transition-colors sm:min-h-0 sm:flex-none ${
              activeTab === "mcqs"
                ? "liquid-pill-active bg-slate-950 text-white dark:bg-white/15 dark:text-white"
                : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            MCQ Bank ({mcqs.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeTab === "lectures" ? (
            <button
              type="button"
              onClick={() => {
                setEditingLecture(null);
                setShowLectureModal(true);
              }}
              className="crystal-cta inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Add Lecture</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowBulkModal(true)}
                className="liquid-pill inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-800 sm:flex-none dark:text-slate-100"
              >
                <FileJson className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <span>Bulk JSON Import</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingMcq(null);
                  setShowMcqModal(true);
                }}
                className="crystal-cta inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:flex-none"
              >
                <Plus className="h-4 w-4" />
                <span>Add MCQ</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ==================== TAB 1: LECTURES MANAGER ==================== */}
      {activeTab === "lectures" && (
        <section className="mt-5 space-y-4">
          {/* Subject Filter Pills + Search */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="no-scrollbar flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              <button
                type="button"
                onClick={() => setSubjectFilter("all")}
                className={`min-h-[40px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  subjectFilter === "all"
                    ? "border-slate-900 bg-slate-900 text-white dark:border-white/25 dark:bg-white/15 dark:text-white"
                    : "border-slate-900/10 bg-white/70 text-slate-600 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                }`}
              >
                All ({lectures.length})
              </button>
              {subjects.map((subj) => {
                const isSelected = subjectFilter === subj.id;
                const count = lectures.filter(
                  (l) => l.subject_id === subj.id
                ).length;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => setSubjectFilter(subj.id)}
                    className={`min-h-[40px] shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-slate-900/20 bg-white text-slate-950 shadow-xs dark:border-white/25 dark:bg-white/15 dark:text-white"
                        : "border-slate-900/10 bg-white/65 text-slate-600 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: subj.accent_hex }}
                    />
                    <span>
                      {subj.short_name} ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={lectureSearch}
                onChange={(e) => setLectureSearch(e.target.value)}
                placeholder="Search lectures..."
                className="min-h-[42px] w-full rounded-full border border-slate-900/12 bg-white/75 py-2 pr-4 pl-10 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:border-white/12 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28"
              />
            </div>
          </div>

          {/* Lectures List */}
          <div className="space-y-3">
            {filteredLectures.length === 0 ? (
              <div className="liquid-card rounded-[26px] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No lectures match this filter.
              </div>
            ) : (
              filteredLectures.map((lecture) => {
                const subj = subjectMap[lecture.subject_id];
                const qCount = mcqCountByLecture[lecture.id] ?? 0;
                return (
                  <LiquidCard
                    key={lecture.id}
                    accentRgb={subj?.accent_rgb ?? "167, 139, 250"}
                    className="rounded-[24px] p-4 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="tabular-nums inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
                            style={{
                              backgroundColor: `rgba(${subj?.accent_rgb ?? "167, 139, 250"}, 0.14)`,
                              color: subj?.light_accent_hex ?? "#7C3AED",
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{
                                backgroundColor:
                                  subj?.accent_hex ?? "#A78BFA",
                              }}
                            />
                            {subj?.short_name ?? lecture.subject_id} ·{" "}
                            {lecture.lecture_code}
                          </span>

                          <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                            <Clock className="h-3 w-3" />
                            {lecture.duration_label}
                          </span>

                          <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-slate-900/8 bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
                            <HelpCircle className="h-3 w-3" />
                            {qCount} MCQs
                          </span>

                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase ${
                              lecture.published
                                ? "bg-emerald-500/14 text-emerald-700 dark:text-emerald-300"
                                : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                            }`}
                          >
                            {lecture.published ? "Published" : "Draft"}
                          </span>
                        </div>

                        <h3 className="mt-2 font-serif text-2xl leading-snug text-slate-950 dark:text-white">
                          {lecture.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300/85">
                          {lecture.subtitle}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Video className="h-3.5 w-3.5" />
                            {lecture.video_url ? "Video Linked" : "No Video"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <FileText className="h-3.5 w-3.5" />
                            {lecture.notes_light_url && lecture.notes_dark_url
                              ? "Light & Dark Notes"
                              : "Notes Partial"}
                          </span>
                          <span className="tabular-nums">
                            Order #{lecture.sort_order}
                          </span>
                        </div>
                      </div>

                      {/* Action Controls */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-slate-900/8 pt-3 lg:border-t-0 lg:pt-0 dark:border-white/8">
                        <button
                          type="button"
                          onClick={() => handleTogglePublished(lecture)}
                          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                            lecture.published
                              ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                              : "border-amber-500/30 bg-amber-500/12 text-amber-800 hover:bg-amber-500/20 dark:text-amber-200"
                          }`}
                        >
                          {lecture.published ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {lecture.published ? "Published" : "Draft"}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLectureId(lecture.id);
                            setActiveTab("mcqs");
                          }}
                          className="liquid-chip inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          <span>MCQs</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingLecture(lecture);
                            setShowLectureModal(true);
                          }}
                          className="liquid-chip inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>

                        {lecture.published && (
                          <Link
                            href={`/watch/${lecture.id}`}
                            target="_blank"
                            aria-label={`Open ${lecture.title}`}
                            className="liquid-chip inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteLecture(lecture)}
                          aria-label={`Delete ${lecture.title}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose-500/20 bg-rose-500/8 text-rose-600 transition-colors hover:bg-rose-500/18 dark:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </LiquidCard>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* ==================== TAB 2: MCQ BANK MANAGER ==================== */}
      {activeTab === "mcqs" && (
        <section className="mt-5 space-y-4">
          {/* Controls Bar */}
          <div className="liquid-card rounded-[24px] p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-6">
                <label className="mb-1 block text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Selected Lecture
                </label>
                <select
                  value={selectedLectureId}
                  onChange={(e) => setSelectedLectureId(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 px-3 py-2 text-sm text-slate-950 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:border-white/14 dark:bg-slate-900/90 dark:text-white dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28"
                >
                  <option value="">All Lectures ({mcqs.length} MCQs)</option>
                  {lectures.map((lec) => (
                    <option key={lec.id} value={lec.id}>
                      [{lec.subject_id.toUpperCase()} {lec.lecture_code}]{" "}
                      {lec.title} ({mcqCountByLecture[lec.id] ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-6">
                <label className="mb-1 block text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Search Questions
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={mcqSearch}
                    onChange={(e) => setMcqSearch(e.target.value)}
                    placeholder="Filter by stem or explanation..."
                    className="min-h-[44px] w-full rounded-xl border border-slate-900/12 bg-white/85 py-2 pr-4 pl-10 text-sm text-slate-950 focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/22 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:focus:border-[#818CF8] dark:focus:ring-[#6366F1]/28"
                  />
                </div>
              </div>
            </div>

            <div className="no-scrollbar mt-3 flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  "ALL",
                  "TRAP",
                  "HIGH-YIELD",
                  "HIGH LEVEL",
                  "WRITTEN KEY",
                  "CORE",
                ] as const
              ).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`min-h-[36px] shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wide uppercase transition-colors ${
                    tierFilter === tier
                      ? "border-slate-900 bg-slate-900 text-white dark:border-white/25 dark:bg-white/18 dark:text-white"
                      : "border-slate-900/10 bg-white/70 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          {/* MCQ List */}
          <div className="space-y-3">
            {filteredMcqs.length === 0 ? (
              <div className="liquid-card rounded-[26px] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No MCQs found for this selection. Use &ldquo;Add MCQ&rdquo; or
                &ldquo;Bulk JSON Import&rdquo; above.
              </div>
            ) : (
              filteredMcqs.map((mcq, index) => (
                <LiquidCard
                  key={mcq.id}
                  accentRgb="16, 185, 129"
                  className="rounded-[24px] p-4 sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tabular-nums text-[11px] font-bold text-slate-400">
                          Q{String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider uppercase ${TIER_STYLES[mcq.tag]}`}
                        >
                          ● {mcq.tag}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-relaxed font-semibold text-slate-950 dark:text-white">
                        {mcq.question}
                      </p>

                      <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {(mcq.options ?? []).map((opt, optIdx) => {
                          const isCorrect = optIdx === mcq.correct_index;
                          return (
                            <div
                              key={optIdx}
                              className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
                                isCorrect
                                  ? "border-emerald-500/35 bg-emerald-500/10 font-semibold text-emerald-900 dark:text-emerald-200"
                                  : "border-slate-900/8 bg-white/55 text-slate-600 dark:border-white/8 dark:bg-white/[0.03] dark:text-slate-300"
                              }`}
                            >
                              <span className="font-bold">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <span>{opt}</span>
                            </div>
                          );
                        })}
                      </div>

                      <p className="mt-3 rounded-xl bg-slate-900/[0.04] px-3 py-2 text-xs leading-relaxed text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">
                        <strong className="text-slate-800 dark:text-white">
                          Rationale:
                        </strong>{" "}
                        {mcq.explanation}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMcq(mcq);
                          setShowMcqModal(true);
                        }}
                        className="liquid-chip inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMcq(mcq)}
                        aria-label="Delete MCQ"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose-500/20 bg-rose-500/8 text-rose-600 transition-colors hover:bg-rose-500/18 dark:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </LiquidCard>
              ))
            )}
          </div>
        </section>
      )}

      {/* ==================== MODALS ==================== */}
      {showLectureModal && (
        <LectureEditorModal
          subjects={subjects}
          initialLecture={editingLecture}
          nextSortOrder={lectures.length + 1}
          onClose={() => {
            setShowLectureModal(false);
            setEditingLecture(null);
          }}
          onSave={handleSaveLecture}
        />
      )}

      {showMcqModal && (
        <McqEditorModal
          lectures={lectures}
          defaultLectureId={selectedLectureId || lectures[0]?.id || ""}
          initialMcq={editingMcq}
          nextSortOrder={
            (mcqCountByLecture[selectedLectureId || lectures[0]?.id || ""] ??
              0) + 1
          }
          onClose={() => {
            setShowMcqModal(false);
            setEditingMcq(null);
          }}
          onSave={handleSaveMcq}
        />
      )}

      {showBulkModal && (
        <BulkMcqImportModal
          lectures={lectures}
          defaultLectureId={selectedLectureId || lectures[0]?.id || ""}
          onClose={() => setShowBulkModal(false)}
          onImport={handleBulkImportMcqs}
        />
      )}
    </div>
  );
}
