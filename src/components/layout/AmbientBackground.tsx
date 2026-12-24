"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { getLectureById, isValidSubjectId, SUBJECTS } from "@/data/curriculum";

/**
 * Zero-lag pure CSS multi-stop radial-gradient ambient canvas + organic 540px
 * Poisson-scattered medical line-art SVG tile (.medical-doodle-pattern in globals.css).
 * Light Mode: Clean Pearl canvas (#F4F8FF) with ultra-soft airy Brain-Prism pastel washes (~6-9%).
 * Dark Mode: Calm Obsidian canvas (#090D18) with whisper-subtle Brain-Prism tints (~3-4.5% max, zero disco).
 * Subject & Watch routes retain their own distinct subject-tinted wash.
 */
export function AmbientBackground() {
  const pathname = usePathname();

  let activeRgb: string | null = null;
  let activeLightRgb: string | null = null;
  if (pathname?.startsWith("/module-103/")) {
    const slug = pathname.split("/")[2];
    if (slug && isValidSubjectId(slug)) {
      activeRgb = SUBJECTS[slug].accentRgb;
      activeLightRgb = SUBJECTS[slug].lightAccentRgb;
    }
  } else if (pathname?.startsWith("/watch/")) {
    const lectureId = pathname.split("/")[2];
    const lecture = lectureId ? getLectureById(lectureId) : undefined;
    if (lecture) {
      activeRgb = SUBJECTS[lecture.subjectId].accentRgb;
      activeLightRgb = SUBJECTS[lecture.subjectId].lightAccentRgb;
    }
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ contain: "strict" }}
    >
      {/* Light Mode: Clean Pearl Canvas + Ultra-Soft Airy Brain-Prism Pastel Washes (~6-9% opacity) */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundColor: "#F4F8FF",
          backgroundImage: activeLightRgb
            ? [
                `radial-gradient(62% 54% at 14% 8%, rgba(${activeLightRgb}, 0.22) 0%, rgba(${activeLightRgb}, 0.08) 42%, transparent 74%)`,
                `radial-gradient(52% 46% at 88% 18%, rgba(${activeLightRgb}, 0.10) 0%, transparent 72%)`,
                `radial-gradient(72% 40% at 50% 0%, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0.18) 54%, transparent 100%)`,
              ].join(", ")
            : [
                `radial-gradient(60% 50% at 14% 12%, rgba(56, 189, 248, 0.085) 0%, rgba(56, 189, 248, 0.028) 44%, transparent 74%)`,
                `radial-gradient(56% 48% at 88% 18%, rgba(167, 139, 250, 0.08) 0%, rgba(167, 139, 250, 0.026) 44%, transparent 74%)`,
                `radial-gradient(58% 48% at 24% 86%, rgba(96, 165, 250, 0.068) 0%, rgba(96, 165, 250, 0.02) 45%, transparent 76%)`,
                `radial-gradient(50% 44% at 84% 82%, rgba(244, 114, 182, 0.055) 0%, rgba(167, 139, 250, 0.022) 46%, transparent 76%)`,
                `radial-gradient(74% 38% at 50% 0%, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.2) 52%, transparent 100%)`,
              ].join(", "),
        }}
      />

      {/* Dark Mode: Deep Calm Midnight Obsidian (#090D18) + Whisper-Subtle Brain-Prism Tint (<=4.5% max) */}
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundColor: "#090D18",
          backgroundImage: activeRgb
            ? [
                `radial-gradient(56% 46% at 18% 6%, rgba(${activeRgb}, 0.16) 0%, rgba(${activeRgb}, 0.06) 40%, transparent 72%)`,
                `radial-gradient(48% 42% at 86% 24%, rgba(${activeRgb}, 0.075) 0%, transparent 72%)`,
                `radial-gradient(72% 44% at 50% 0%, rgba(148, 163, 184, 0.045) 0%, transparent 65%)`,
              ].join(", ")
            : [
                `radial-gradient(56% 46% at 16% 10%, rgba(96, 165, 250, 0.044) 0%, rgba(96, 165, 250, 0.014) 44%, transparent 74%)`,
                `radial-gradient(52% 44% at 86% 22%, rgba(167, 139, 250, 0.042) 0%, rgba(167, 139, 250, 0.014) 44%, transparent 74%)`,
                `radial-gradient(54% 44% at 50% 94%, rgba(56, 189, 248, 0.032) 0%, rgba(167, 139, 250, 0.012) 44%, transparent 76%)`,
                `radial-gradient(70% 40% at 50% 0%, rgba(148, 163, 184, 0.038) 0%, transparent 65%)`,
              ].join(", "),
        }}
      />

      {/* Organic 540x540 Poisson-Scattered Medical Line-Art Pattern Tile */}
      <div className="medical-doodle-pattern absolute inset-0" />
    </div>
  );
}
