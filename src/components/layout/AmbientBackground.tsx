"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { getLectureById, isValidSubjectId, SUBJECTS } from "@/data/curriculum";

/**
 * Zero-lag pure CSS multi-stop radial-gradient ambient canvas + organic 540px
 * Poisson-scattered medical line-art SVG tile (.medical-doodle-pattern in globals.css).
 * Light Mode & Dark Mode: Clearly visible 25%-opacity Brain-Prism aurora orbs
 * (Cyan #38BDF8, Sapphire #60A5FA, Orchid Violet #8B5CF6/#A78BFA, Prism Rose #F472B6)
 * distributed smoothly across the page behind the translucent glass cards.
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
      {/* Light Mode: Clean Pearl Canvas (#F4F8FF) + Rich 25%-Opacity Brain-Prism Aurora Orbs */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundColor: "#F4F8FF",
          backgroundImage: activeLightRgb
            ? [
                `radial-gradient(62% 54% at 14% 8%, rgba(${activeLightRgb}, 0.25) 0%, rgba(${activeLightRgb}, 0.10) 42%, transparent 74%)`,
                `radial-gradient(52% 46% at 88% 18%, rgba(${activeLightRgb}, 0.14) 0%, transparent 72%)`,
                `radial-gradient(56% 48% at 50% 94%, rgba(${activeLightRgb}, 0.12) 0%, transparent 74%)`,
                `radial-gradient(72% 40% at 50% 0%, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.14) 54%, transparent 100%)`,
              ].join(", ")
            : [
                `radial-gradient(58% 48% at 14% 8%, rgba(56, 189, 248, 0.25) 0%, rgba(56, 189, 248, 0.11) 38%, transparent 70%)`,
                `radial-gradient(56% 48% at 86% 14%, rgba(139, 92, 246, 0.25) 0%, rgba(139, 92, 246, 0.10) 38%, transparent 72%)`,
                `radial-gradient(54% 46% at 16% 54%, rgba(59, 130, 246, 0.22) 0%, rgba(59, 130, 246, 0.085) 40%, transparent 72%)`,
                `radial-gradient(50% 44% at 84% 58%, rgba(244, 114, 182, 0.22) 0%, rgba(167, 139, 250, 0.085) 40%, transparent 72%)`,
                `radial-gradient(60% 48% at 48% 94%, rgba(56, 189, 248, 0.24) 0%, rgba(167, 139, 250, 0.11) 42%, transparent 76%)`,
                `radial-gradient(72% 36% at 50% 0%, rgba(255, 255, 255, 0.52) 0%, rgba(255, 255, 255, 0.12) 52%, transparent 100%)`,
              ].join(", "),
        }}
      />

      {/* Dark Mode: Deep Obsidian Canvas (#090D18) + Clearly Visible 25%-Opacity Brain-Prism Aurora Orbs */}
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundColor: "#090D18",
          backgroundImage: activeRgb
            ? [
                `radial-gradient(56% 46% at 18% 6%, rgba(${activeRgb}, 0.24) 0%, rgba(${activeRgb}, 0.09) 40%, transparent 72%)`,
                `radial-gradient(48% 42% at 86% 24%, rgba(${activeRgb}, 0.13) 0%, transparent 72%)`,
                `radial-gradient(52% 44% at 48% 94%, rgba(${activeRgb}, 0.11) 0%, transparent 74%)`,
                `radial-gradient(72% 44% at 50% 0%, rgba(148, 163, 184, 0.045) 0%, transparent 65%)`,
              ].join(", ")
            : [
                `radial-gradient(56% 46% at 14% 8%, rgba(56, 189, 248, 0.25) 0%, rgba(56, 189, 248, 0.10) 38%, transparent 70%)`,
                `radial-gradient(54% 46% at 86% 16%, rgba(167, 139, 250, 0.25) 0%, rgba(167, 139, 250, 0.10) 38%, transparent 72%)`,
                `radial-gradient(52% 44% at 16% 56%, rgba(96, 165, 250, 0.22) 0%, rgba(96, 165, 250, 0.08) 40%, transparent 72%)`,
                `radial-gradient(48% 42% at 84% 60%, rgba(244, 114, 182, 0.20) 0%, rgba(167, 139, 250, 0.075) 40%, transparent 72%)`,
                `radial-gradient(58% 46% at 48% 94%, rgba(56, 189, 248, 0.24) 0%, rgba(139, 92, 246, 0.10) 42%, transparent 76%)`,
                `radial-gradient(70% 40% at 50% 0%, rgba(148, 163, 184, 0.04) 0%, transparent 65%)`,
              ].join(", "),
        }}
      />

      {/* Organic 540x540 Poisson-Scattered Medical Line-Art Pattern Tile */}
      <div className="medical-doodle-pattern absolute inset-0" />
    </div>
  );
}
