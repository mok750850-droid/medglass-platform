"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  ExternalLink,
  FileText,
  Moon,
  Search,
  Sun,
  Target,
} from "lucide-react";
import type { Lecture, SubjectId, SubjectMeta } from "@/types/curriculum";
import { ToolkitModalShell } from "@/components/toolkit/ToolkitModalShell";

interface AllPdfsVaultModalProps {
  open: boolean;
  onClose: () => void;
  lectures: Lecture[];
  subjects: SubjectMeta[];
  subjectMap: Record<SubjectId, SubjectMeta>;
}

type PdfKindFilter = "all" | "notes" | "mcq";

interface VaultEntry {
  key: string;
  kind: "notes" | "mcq";
  lecture: Lecture;
  subject: SubjectMeta;
  title: string;
  metaLabel: string;
  lightUrl: string;
  darkUrl: string;
}

export function AllPdfsVaultModal({
  open,
  onClose,
  lectures,
  subjects,
  subjectMap,
}: AllPdfsVaultModalProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "all">("all");
  const [kindFilter, setKindFilter] = useState<PdfKindFilter>("all");
  const [query, setQuery] = useState("");

  const allEntries = useMemo<VaultEntry[]>(() => {
    const items: VaultEntry[] = [];
    for (const lecture of lectures) {
      const subject = subjectMap[lecture.subjectId];
      if (!subject) continue;

      items.push({
        key: `${lecture.id}-notes`,
        kind: "notes",
        lecture,
        subject,
        title: lecture.notesPdf.title,
        metaLabel: `${lecture.notesPdf.pages} pages · ${lecture.notesPdf.fileSize}`,
        lightUrl: lecture.notesPdf.lightUrl,
        darkUrl: lecture.notesPdf.darkUrl,
      });

      items.push({
        key: `${lecture.id}-mcq`,
        kind: "mcq",
        lecture,
        subject,
        title: lecture.mcqPdf.title,
        metaLabel: `${
          lecture.mcqPdf.itemCountLabel ?? `${lecture.quickQuiz.length} MCQs`
        } · ${lecture.mcqPdf.pages} pages`,
        lightUrl: lecture.mcqPdf.lightUrl,
        darkUrl: lecture.mcqPdf.darkUrl,
      });
    }
    return items;
  }, [lectures, subjectMap]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (subjectFilter !== "all" && entry.subject.id !== subjectFilter) {
        return false;
      }
      if (kindFilter !== "all" && entry.kind !== kindFilter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.lecture.title.toLowerCase().includes(q) ||
        entry.subject.name.toLowerCase().includes(q)
      );
    });
  }, [allEntries, subjectFilter, kindFilter, query]);

  const totalPdfFiles = allEntries.length * 2; // Light + Dark for every pack

  return (
    <ToolkitModalShell
      open={open}
      onClose={onClose}
      badge="Module 103 Library"
      title="All PDFs Vault"
      subtitle={`Instant Light & Dark access to all ${totalPdfFiles} verbatim Notes PDFs and verified MCQ Banks`}
      accentRgb="16, 185, 129"
      accentHex="#059669"
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-4">
        {/* Search & Filter Controls */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Notes or MCQ PDFs (e.g., Cartilage, Dextrose, Femoral, Glycolysis)..."
              className="w-full rounded-2xl border border-slate-900/12 bg-white/80 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500/50 focus:outline-none dark:border-white/14 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Subject Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSubjectFilter("all")}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  subjectFilter === "all"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-slate-900/10 bg-white/75 text-slate-600 hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                All Subjects
              </button>
              {subjects.map((subj) => {
                const active = subjectFilter === subj.id;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => setSubjectFilter(subj.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "text-white shadow-sm"
                        : "border border-slate-900/10 bg-white/75 text-slate-600 hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:text-white"
                    }`}
                    style={
                      active
                        ? { backgroundColor: subj.lightAccentHex }
                        : undefined
                    }
                  >
                    {subj.shortName}
                  </button>
                );
              })}
            </div>

            {/* Type Filter Pills */}
            <div className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-slate-900/[0.04] p-1 dark:border-white/12 dark:bg-white/[0.05]">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "notes", label: "Notes" },
                  { id: "mcq", label: "MCQ Banks" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKindFilter(tab.id)}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                    kindFilter === tab.id
                      ? "bg-white text-slate-950 shadow-xs dark:bg-white/18 dark:text-white"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="tabular-nums flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>
            Showing {filtered.length} PDF packs ({filtered.length * 2} Light &amp;
            Dark editions)
          </span>
          {(subjectFilter !== "all" || kindFilter !== "all" || query) && (
            <button
              type="button"
              onClick={() => {
                setSubjectFilter("all");
                setKindFilter("all");
                setQuery("");
              }}
              className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* PDF Cards Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-900/8 bg-white/60 px-6 py-10 text-center text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
            No PDFs match your filter. Try another search term or clear filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filtered.map((entry) => {
              const isNotes = entry.kind === "notes";
              return (
                <div
                  key={entry.key}
                  className="flex flex-col justify-between rounded-2xl border border-slate-900/10 bg-white/75 p-4 transition-colors hover:border-slate-900/20 dark:border-white/12 dark:bg-white/[0.045] dark:hover:border-white/22"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase"
                          style={{
                            backgroundColor: `rgba(${entry.subject.lightAccentRgb}, 0.14)`,
                            color: entry.subject.lightAccentHex,
                          }}
                        >
                          {entry.subject.shortName} · L
                          {String(entry.lecture.lectureNumber).padStart(2, "0")}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            isNotes
                              ? "bg-amber-500/12 text-amber-800 dark:text-amber-300"
                              : "bg-sky-500/12 text-sky-800 dark:text-sky-300"
                          }`}
                        >
                          {isNotes ? (
                            <FileText className="h-2.5 w-2.5" />
                          ) : (
                            <Target className="h-2.5 w-2.5" />
                          )}
                          {isNotes ? "Notes" : "MCQ"}
                        </span>
                      </div>

                      <Link
                        href={`/watch/${entry.lecture.id}`}
                        onClick={onClose}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                        title="Open Lecture Watch Room"
                      >
                        <span>Watch</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>

                    <h3 className="mt-2 text-[14px] leading-snug font-semibold text-slate-950 dark:text-white">
                      {entry.title}
                    </h3>
                    <p className="tabular-nums mt-0.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                      {entry.metaLabel}
                    </p>
                  </div>

                  {/* One-Click Light & Dark PDF Buttons */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-1">
                      <a
                        href={entry.lightUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/12 px-2.5 py-2 text-[11.5px] font-semibold text-amber-900 transition-colors hover:bg-amber-500/20 dark:text-amber-200"
                      >
                        <Sun className="h-3.5 w-3.5" />
                        <span>Light</span>
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                      <a
                        href={entry.lightUrl}
                        download
                        title="Download Light PDF"
                        aria-label={`Download Light ${entry.title}`}
                        className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-slate-900/10 bg-white/80 text-slate-600 hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    <div className="flex items-center gap-1">
                      <a
                        href={entry.darkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-800/30 bg-slate-900/90 px-2.5 py-2 text-[11.5px] font-semibold text-white transition-colors hover:bg-slate-950 dark:border-white/16 dark:bg-white/12 dark:hover:bg-white/20"
                      >
                        <Moon className="h-3.5 w-3.5 text-emerald-300" />
                        <span>Dark</span>
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                      <a
                        href={entry.darkUrl}
                        download
                        title="Download Dark PDF"
                        aria-label={`Download Dark ${entry.title}`}
                        className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-slate-900/10 bg-white/80 text-slate-600 hover:text-slate-950 dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ToolkitModalShell>
  );
}
