import React from "react";
import Link from "next/link";
import { ArrowUpRight, Send, Youtube } from "lucide-react";
import { BRAND_NAME, SITE_CONFIG } from "@/config/site";
import { SUBJECT_LIST } from "@/data/curriculum";
import { BrandMark } from "@/components/icons/MedicalIcons";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 bg-transparent px-4 pb-10 sm:px-6">
      {/* Outer footer owns the backdrop-filter; inner channel pills use zero-blur .liquid-chip */}
      <div className="liquid-glass mx-auto max-w-6xl rounded-[26px] px-5 py-7 sm:rounded-[30px] sm:px-9 sm:py-9">
        <div className="grid grid-cols-2 gap-x-5 gap-y-7 sm:gap-8 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="col-span-2 space-y-3 lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/5 text-slate-900 dark:bg-white/10 dark:text-white">
                <BrandMark className="h-5 w-5" />
              </span>
              <span className="font-serif text-2xl text-slate-950 dark:text-white">
                {BRAND_NAME}
              </span>
            </Link>
            <p className="tabular-nums max-w-sm text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
              100% open preclinical medical study platform for Module 103 —
              structured lecture streams, verbatim Light &amp; Dark PDFs, and
              380 verified 5-tier exam MCQs with local browser progress.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Open Free Access · Zero Login Required
            </div>
          </div>

          {/* Module 103 Column */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="tabular-nums text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Module 103
            </h3>
            <ul className="mt-3 space-y-2.5 text-[13px] sm:text-sm">
              <li>
                <Link
                  href="/#subjects-grid"
                  className="tabular-nums inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-slate-950 sm:gap-2 dark:text-slate-300 dark:hover:text-white"
                >
                  <span>Overview</span>
                  <span className="rounded-full bg-sky-500/14 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-sky-700 dark:text-sky-300">
                    LIVE
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/watch/m103-phys-l1"
                  className="inline-flex items-center text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                >
                  Start Watching
                </Link>
              </li>
              <li>
                <Link
                  href="/#live-mcq-spotlight"
                  className="inline-flex items-center text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                >
                  Live MCQ Drill
                </Link>
              </li>
              <li>
                <Link
                  href="/#study-toolkit"
                  className="inline-flex items-center text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                >
                  Study Toolkit
                </Link>
              </li>
            </ul>
          </div>

          {/* 4 Subjects Column */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="tabular-nums text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Module 103 Subjects
            </h3>
            <ul className="mt-3 space-y-2.5 text-[13px] sm:text-sm">
              {SUBJECT_LIST.map((subject) => (
                <li key={subject.id}>
                  <Link
                    href={`/module-103/${subject.id}`}
                    className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                  >
                    <span className="inline-flex items-center gap-1.5 sm:gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: subject.accentHex }}
                      />
                      <span>{subject.name}</span>
                    </span>
                    <span className="tabular-nums hidden text-[11.5px] font-medium text-slate-400 sm:inline">
                      ({subject.mcqPoolCount} MCQs)
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Channels Column */}
          <div className="col-span-2 lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Channels
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2 lg:flex lg:flex-col">
              <a
                href={SITE_CONFIG.channels.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-chip inline-flex min-h-[44px] items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:-translate-y-0.5 sm:min-h-0 sm:py-2 dark:text-slate-100"
              >
                <span className="inline-flex items-center gap-2">
                  <Youtube className="h-4 w-4 text-rose-500" />
                  <span>YouTube</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
              </a>

              <a
                href={SITE_CONFIG.channels.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-chip inline-flex min-h-[44px] items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:-translate-y-0.5 sm:min-h-0 sm:py-2 dark:text-slate-100"
              >
                <span className="inline-flex items-center gap-2">
                  <Send className="h-3.5 w-3.5 text-sky-500" />
                  <span>Telegram</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright Bottom Strip */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-slate-900/8 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-white/10 dark:text-slate-400">
          <p className="tabular-nums">
            © {year} {BRAND_NAME}. Built for preclinical medical students.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-medium">
            <span>Progress saved locally · Light &amp; Dark Liquid Glass UI</span>
            <span aria-hidden="true" className="opacity-35">
              ·
            </span>
            <Link
              href="/admin"
              className="text-slate-400 transition-colors hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
