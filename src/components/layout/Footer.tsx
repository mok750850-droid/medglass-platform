import React from "react";
import Link from "next/link";
import { ArrowUpRight, Send, Youtube } from "lucide-react";
import { BRAND_NAME, SITE_CONFIG } from "@/config/site";
import { MODULES, SUBJECT_LIST } from "@/data/curriculum";
import { BrandMark } from "@/components/icons/MedicalIcons";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="cv-auto mt-24 px-4 pb-10 sm:px-6">
      {/* Outer footer owns the backdrop-filter; inner channel pills use zero-blur .liquid-chip */}
      <div className="liquid-glass mx-auto max-w-6xl rounded-[30px] px-6 py-9 sm:px-9">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-3 lg:col-span-5">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0D9488]/12 text-[#0D9488] ring-1 ring-[#0D9488]/22 transition-colors group-hover:bg-[#0D9488]/18 dark:bg-[#2DD4BF]/14 dark:text-[#2DD4BF] dark:ring-[#2DD4BF]/28 dark:group-hover:bg-[#2DD4BF]/20">
                <BrandMark className="h-5 w-5" />
              </span>
              <span className="font-serif text-2xl text-slate-950 transition-colors group-hover:text-[#0F766E] dark:text-white dark:group-hover:text-[#5EEAD4]">
                {BRAND_NAME}
              </span>
            </Link>
            <p className="tabular-nums max-w-sm text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300/85">
              100% open preclinical medical study platform for Module 103 —
              structured lecture streams, verbatim Light &amp; Dark PDFs, and
              380 verified 5-tier exam MCQs with local browser progress.
            </p>
            <div className="brand-eyebrow inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488] dark:bg-[#2DD4BF]" />
              Open Free Access · Zero Login Required
            </div>
          </div>

          {/* Modules Column */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Modules
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {MODULES.map((mod) => (
                <li key={mod.id}>
                  <Link
                    href="/module-103/physiology"
                    className="tabular-nums inline-flex items-center gap-2 text-slate-600 transition-colors hover:text-[#0F766E] dark:text-slate-300 dark:hover:text-[#5EEAD4]"
                  >
                    <span>{mod.label}</span>
                    {mod.status === "active" ? (
                      <span className="brand-eyebrow rounded-full px-1.5 py-0.5 text-[10px] font-semibold tracking-wide">
                        LIVE
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-slate-400">
                        Soon
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4 Subjects Column */}
          <div className="lg:col-span-3">
            <h3 className="tabular-nums text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Module 103 Subjects
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {SUBJECT_LIST.map((subject) => (
                <li key={subject.id}>
                  <Link
                    href={`/module-103/${subject.id}`}
                    className="inline-flex items-center gap-2 text-slate-600 transition-colors hover:text-[#0F766E] dark:text-slate-300 dark:hover:text-[#5EEAD4]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: subject.accentHex }}
                    />
                    <span>{subject.name}</span>
                    <span className="tabular-nums text-[11.5px] font-medium text-slate-400">
                      ({subject.mcqPoolCount} MCQs)
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Channels Column */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Channels
            </h3>
            <div className="mt-3 flex flex-col gap-2">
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
              className="text-slate-400 transition-colors hover:text-[#0F766E] dark:text-slate-500 dark:hover:text-[#5EEAD4]"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
