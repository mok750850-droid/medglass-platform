"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { getLectureById, isValidSubjectId, SUBJECTS } from "@/data/curriculum";

/**
 * Zero-lag pure CSS multi-stop radial-gradient ambient canvas + organic 540px
 * Poisson-scattered medical line-art SVG tile (.medical-doodle-pattern in globals.css).
 * Light Mode: Luminous sunlit pastel mesh (sky-blue, sea-mint, lavender-periwinkle) over #F4F8FF.
 * Dark Mode: Deep restrained obsidian #03060E (untouched).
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

  const darkPrimary = activeRgb ?? "99, 102, 241";
  const isSubjectContext = Boolean(activeRgb);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ contain: "strict" }}
    >
      {/* Light Mode: Luminous Sunlit Pastel Mesh Wash with Subtle Royal Indigo Brand Atmosphere over #F4F8FF */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundColor: "#F4F8FF",
          backgroundImage: [
            activeLightRgb
              ? `radial-gradient(64% 56% at 14% 8%, rgba(${activeLightRgb}, 0.24) 0%, rgba(125, 211, 252, 0.18) 36%, transparent 72%)`
              : `radial-gradient(64% 56% at 14% 8%, rgba(67, 56, 202, 0.13) 0%, rgba(99, 102, 241, 0.085) 36%, transparent 72%)`,
            `radial-gradient(56% 52% at 88% 16%, rgba(99, 102, 241, 0.12) 0%, rgba(125, 211, 252, 0.11) 42%, transparent 74%)`,
            `radial-gradient(62% 54% at 48% 92%, rgba(67, 56, 202, 0.09) 0%, rgba(129, 140, 248, 0.11) 42%, transparent 78%)`,
            `radial-gradient(48% 42% at 84% 78%, rgba(129, 140, 248, 0.11) 0%, rgba(125, 211, 252, 0.09) 46%, transparent 78%)`,
            `radial-gradient(70% 38% at 50% 0%, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.14) 54%, transparent 100%)`,
          ].join(", "),
        }}
      />

      {/* Dark Mode: Refined Deep Midnight Slate #090D18 + Restrained Royal Indigo / Subject Ambient Glow */}
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundColor: "#090D18",
          backgroundImage: [
            isSubjectContext
              ? `radial-gradient(58% 48% at 18% 6%, rgba(${darkPrimary}, 0.16) 0%, rgba(${darkPrimary}, 0.07) 38%, rgba(${darkPrimary}, 0.015) 68%, transparent 100%)`
              : `radial-gradient(58% 48% at 18% 6%, rgba(99, 102, 241, 0.15) 0%, rgba(129, 140, 248, 0.06) 40%, rgba(67, 56, 202, 0.015) 68%, transparent 100%)`,
            `radial-gradient(52% 46% at 88% 24%, rgba(129, 140, 248, 0.11) 0%, rgba(99, 102, 241, 0.045) 44%, transparent 76%)`,
            `radial-gradient(54% 44% at 46% 96%, rgba(99, 102, 241, 0.10) 0%, rgba(67, 56, 202, 0.035) 44%, transparent 78%)`,
            `radial-gradient(72% 44% at 50% 0%, rgba(165, 180, 252, 0.045) 0%, transparent 65%)`,
          ].join(", "),
        }}
      />

      {/* Organic 540x540 Poisson-Scattered Medical Line-Art Pattern Tile */}
      <div className="medical-doodle-pattern absolute inset-0" />
    </div>
  );
}
