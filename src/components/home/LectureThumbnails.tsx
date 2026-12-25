import React from "react";
import Image from "next/image";
import type { SubjectId } from "@/types/curriculum";

interface ThumbnailProps {
  subjectId: SubjectId;
  lectureNumber: number;
  durationLabel: string;
  mcqCountLabel: string;
  thumbnailUrl?: string;
}

interface SubjectBannerProps {
  subjectId: SubjectId;
  lectureCount: number;
  mcqPoolCount: number;
  thumbnailUrl?: string;
}

const THUMBNAIL_CONFIG: Record<
  SubjectId,
  {
    imageSrc: string;
    imageAlt: string;
    fallbackGradient: string;
    lightAccentHex: string;
    accentHex: string;
    label: string;
  }
> = {
  physiology: {
    imageSrc: "/images/lectures/physiology-l01.jpg",
    imageAlt:
      "Frosted translucent glass anatomical heart intersected by a smooth ECG waveform in violet and lavender tones",
    fallbackGradient: "linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)",
    lightAccentHex: "#7C3AED",
    accentHex: "#A78BFA",
    label: "PHYSIOLOGY",
  },
  anatomy: {
    imageSrc: "/images/lectures/anatomy-l01.jpg",
    imageAlt:
      "Frosted translucent glass upper torso showing sculpted muscles and ribcage in rose and crimson tones",
    fallbackGradient: "linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)",
    lightAccentHex: "#E11D48",
    accentHex: "#FF4D6D",
    label: "ANATOMY",
  },
  biochemistry: {
    imageSrc: "/images/lectures/biochemistry-l01.jpg",
    imageAlt:
      "Frosted translucent glass hexagonal molecular rings and DNA double helix in emerald and mint tones",
    fallbackGradient: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)",
    lightAccentHex: "#059669",
    accentHex: "#10B981",
    label: "BIOCHEMISTRY",
  },
  histology: {
    imageSrc: "/images/lectures/histology-l01.jpg",
    imageAlt:
      "Frosted translucent glass laboratory microscope with prepared slide in soft blue and cobalt tones",
    fallbackGradient: "linear-gradient(135deg, #E0F2FE 0%, #DBEAFE 100%)",
    lightAccentHex: "#0284C7",
    accentHex: "#38BDF8",
    label: "HISTOLOGY",
  },
};

/**
 * 16:9 frosted-glass Subject Showcase banner for the primary Homepage
 * "Module 103 Subjects" grid (Physiology, Anatomy, Biochemistry, Histology).
 */
export function SubjectCoverBanner({
  subjectId,
  lectureCount,
  mcqPoolCount,
  thumbnailUrl,
}: SubjectBannerProps) {
  const theme = THUMBNAIL_CONFIG[subjectId];
  const resolvedSrc = thumbnailUrl?.trim() || theme.imageSrc;
  const isExternal = /^https?:\/\//i.test(resolvedSrc);

  return (
    <div
      className="relative aspect-[16/9] w-full overflow-hidden rounded-[20px] border border-slate-900/10 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.45)] dark:border-white/12 dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
      style={{ background: theme.fallbackGradient }}
    >
      {isExternal ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={resolvedSrc}
          alt={theme.imageAlt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.045] dark:brightness-[0.86] dark:contrast-[1.06] dark:saturate-[1.08]"
        />
      ) : (
        <Image
          src={resolvedSrc}
          alt={theme.imageAlt}
          fill
          loading="lazy"
          decoding="async"
          quality={90}
          sizes="(max-width: 768px) 85vw, 50vw"
          className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.045] dark:brightness-[0.86] dark:contrast-[1.06] dark:saturate-[1.08]"
        />
      )}

      {/* Subtle Edge Scrims for Crisp Overlay Pill Legibility & Gentle Dark Mode Integration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/6 via-transparent to-slate-950/14 dark:from-slate-950/36 dark:via-slate-950/12 dark:to-slate-950/52"
      />

      {/* Top Left Subject Pill */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/92 px-2.5 py-1 shadow-[0_4px_14px_rgba(15,23,42,0.12)] dark:border-white/18 dark:bg-slate-950/84 dark:shadow-[0_4px_16px_rgba(0,0,0,0.48)]">
        <span
          className="h-1.5 w-1.5 rounded-full dark:hidden"
          style={{ backgroundColor: theme.lightAccentHex }}
        />
        <span
          className="hidden h-1.5 w-1.5 rounded-full dark:inline-block"
          style={{ backgroundColor: theme.accentHex }}
        />
        <span className="tabular-nums text-[10.5px] font-bold tracking-wider text-slate-900 dark:text-slate-100">
          {theme.label} · MODULE 103
        </span>
      </div>

      {/* Bottom Badges: Lecture Count + Verified MCQ Count */}
      <div className="absolute right-3 bottom-3 left-3 z-10 flex items-center justify-between gap-2">
        <span className="tabular-nums rounded-full border border-slate-900/10 bg-white/92 px-2.5 py-0.5 text-[11px] font-semibold text-slate-900 shadow-[0_4px_14px_rgba(15,23,42,0.12)] dark:border-white/18 dark:bg-slate-950/86 dark:text-slate-100 dark:shadow-[0_4px_16px_rgba(0,0,0,0.48)]">
          {lectureCount} {lectureCount === 1 ? "Lecture" : "Lectures"}
        </span>
        <span
          className="tabular-nums rounded-full border bg-white/94 px-2.5 py-0.5 text-[11px] font-bold shadow-[0_4px_14px_rgba(15,23,42,0.12)] dark:hidden"
          style={{
            borderColor: `${theme.lightAccentHex}40`,
            color: theme.lightAccentHex,
          }}
        >
          {mcqPoolCount} Verified MCQs
        </span>
        <span
          className="tabular-nums hidden rounded-full border bg-slate-950/86 px-2.5 py-0.5 text-[11px] font-semibold shadow-[0_4px_16px_rgba(0,0,0,0.48)] dark:inline-flex"
          style={{
            borderColor: `${theme.accentHex}45`,
            color: theme.accentHex,
          }}
        >
          {mcqPoolCount} Verified MCQs
        </span>
      </div>
    </div>
  );
}

/**
 * 16:9 frosted-glass lecture cover thumbnails for Module 103 featured lectures
 * (Physiology, Anatomy, Biochemistry, Histology).
 */
export function LectureCoverThumbnail({
  subjectId,
  lectureNumber,
  durationLabel,
  mcqCountLabel,
  thumbnailUrl,
}: ThumbnailProps) {
  const theme = THUMBNAIL_CONFIG[subjectId];
  const resolvedSrc = thumbnailUrl?.trim() || theme.imageSrc;
  const isExternal = /^https?:\/\//i.test(resolvedSrc);

  return (
    <div
      className="relative aspect-[16/9] w-full overflow-hidden rounded-[20px] border border-slate-900/10 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.45)] dark:border-white/12 dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
      style={{ background: theme.fallbackGradient }}
    >
      {isExternal ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={resolvedSrc}
          alt={theme.imageAlt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.045] dark:brightness-[0.84] dark:contrast-[1.06] dark:saturate-[1.08]"
        />
      ) : (
        <Image
          src={resolvedSrc}
          alt={theme.imageAlt}
          fill
          loading="lazy"
          decoding="async"
          quality={80}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.045] dark:brightness-[0.84] dark:contrast-[1.06] dark:saturate-[1.08]"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/6 via-transparent to-slate-950/12 dark:from-slate-950/38 dark:via-slate-950/14 dark:to-slate-950/52"
      />

      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/92 px-2.5 py-1 shadow-[0_4px_14px_rgba(15,23,42,0.12)] dark:border-white/18 dark:bg-slate-950/84 dark:shadow-[0_4px_16px_rgba(0,0,0,0.48)]">
        <span
          className="h-1.5 w-1.5 rounded-full dark:hidden"
          style={{ backgroundColor: theme.lightAccentHex }}
        />
        <span
          className="hidden h-1.5 w-1.5 rounded-full dark:inline-block"
          style={{ backgroundColor: theme.accentHex }}
        />
        <span className="tabular-nums text-[10.5px] font-bold tracking-wider text-slate-900 dark:text-slate-100">
          {theme.label} · L{String(lectureNumber).padStart(2, "0")}
        </span>
      </div>

      <div className="absolute right-3 bottom-3 left-3 z-10 flex items-center justify-between gap-2">
        <span className="tabular-nums rounded-full border border-slate-900/10 bg-white/92 px-2.5 py-0.5 text-[11px] font-semibold text-slate-900 shadow-[0_4px_14px_rgba(15,23,42,0.12)] dark:border-white/18 dark:bg-slate-950/86 dark:text-slate-100 dark:shadow-[0_4px_16px_rgba(0,0,0,0.48)]">
          {durationLabel}
        </span>
        <span
          className="tabular-nums rounded-full border bg-white/94 px-2.5 py-0.5 text-[11px] font-bold shadow-[0_4px_14px_rgba(15,23,42,0.12)] dark:hidden"
          style={{
            borderColor: `${theme.lightAccentHex}40`,
            color: theme.lightAccentHex,
          }}
        >
          {mcqCountLabel}
        </span>
        <span
          className="tabular-nums hidden rounded-full border bg-slate-950/86 px-2.5 py-0.5 text-[11px] font-semibold shadow-[0_4px_16px_rgba(0,0,0,0.48)] dark:inline-flex"
          style={{
            borderColor: `${theme.accentHex}45`,
            color: theme.accentHex,
          }}
        >
          {mcqCountLabel}
        </span>
      </div>
    </div>
  );
}
