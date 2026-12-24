"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { getLectureById, isValidSubjectId, SUBJECTS } from "@/data/curriculum";

/**
 * Zero-lag pure CSS multi-stop radial-gradient ambient canvas + organic 540px
 * Poisson-scattered medical line-art SVG tile (.medical-doodle-pattern in globals.css).
 * Light Mode: Calm, neutral Pearl foundation (#F4F8FF) across the page (subject pages keep
 * their own signature radial tint; Home Hero gets its own dedicated Hero-only aurora glow).
 * Dark Mode: Calm, neutral Obsidian Midnight Slate (#090D18) across the page.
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
      {/* Light Mode: Calm Neutral Pearl Canvas (#F4F8FF), Subject-Tinted Only on Subject/Watch Routes */}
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
                `radial-gradient(78% 42% at 50% 0%, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.24) 52%, transparent 100%)`,
                `radial-gradient(64% 52% at 18% 92%, rgba(226, 232, 240, 0.42) 0%, transparent 72%)`,
                `radial-gradient(56% 48% at 86% 84%, rgba(241, 245, 249, 0.48) 0%, transparent 74%)`,
              ].join(", "),
        }}
      />

      {/* Dark Mode: Calm Neutral Midnight Obsidian (#090D18), Subject-Tinted Only on Subject/Watch Routes */}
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
                `radial-gradient(74% 44% at 50% 0%, rgba(148, 163, 184, 0.06) 0%, rgba(148, 163, 184, 0.015) 48%, transparent 72%)`,
                `radial-gradient(56% 46% at 50% 100%, rgba(30, 41, 59, 0.18) 0%, transparent 72%)`,
              ].join(", "),
        }}
      />

      {/* Organic 540x540 Poisson-Scattered Medical Line-Art Pattern Tile */}
      <div className="medical-doodle-pattern absolute inset-0" />
    </div>
  );
}
