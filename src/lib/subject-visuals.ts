import type { SubjectId } from "@/types/curriculum";

export interface SubjectVisualConfig {
  imageSrc: string;
  imageAlt: string;
  fallbackGradient: string;
  ctaClassName: string;
  emblemBorderClassName: string;
  activeChapterClassName: string;
  watchedNodeClassName: string;
  unwatchedNodeClassName: string;
  lightHex: string;
  lightRgb: string;
  darkHex: string;
  darkRgb: string;
}

/**
 * Shared artwork and glossy Liquid Glass subject-colored CTA tokens for
 * Subject Hub pages and their lecture/watch views.
 * - Physiology:   Purple/Violet (#7C3AED Light / #8B5CF6 Dark)
 * - Anatomy:      Crimson Red   (#DC2626 Light / #EF4444 Dark)
 * - Biochemistry: Emerald Green (#059669 Light / #10B981 Dark)
 * - Histology:    Sky/Cobalt    (#0284C7 Light / #0EA5E9 Dark)
 */
export const SUBJECT_VISUALS: Record<SubjectId, SubjectVisualConfig> = {
  physiology: {
    imageSrc: "/images/lectures/physiology-l01.jpg",
    imageAlt:
      "Frosted translucent glass anatomical heart intersected by a smooth ECG waveform in violet and lavender tones",
    fallbackGradient: "linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)",
    lightHex: "#7C3AED",
    lightRgb: "124, 58, 237",
    darkHex: "#8B5CF6",
    darkRgb: "139, 92, 246",
    ctaClassName: "subject-liquid-cta subject-liquid-cta-physiology",
    emblemBorderClassName:
      "border-[#7C3AED]/35 shadow-[0_14px_34px_-10px_rgba(124,58,237,0.38)] dark:border-[#8B5CF6]/45 dark:shadow-[0_16px_38px_-10px_rgba(139,92,246,0.44)]",
    activeChapterClassName:
      "subject-liquid-cta subject-liquid-cta-physiology",
    watchedNodeClassName:
      "subject-liquid-cta subject-liquid-cta-physiology",
    unwatchedNodeClassName:
      "border-[#7C3AED]/28 bg-white/70 text-[#6D28D9] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_20px_-8px_rgba(124,58,237,0.22)] dark:border-[#8B5CF6]/35 dark:bg-white/[0.06] dark:text-[#C4B5FD] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_22px_-8px_rgba(0,0,0,0.5)]",
  },
  anatomy: {
    imageSrc: "/images/lectures/anatomy-l01.jpg",
    imageAlt:
      "Frosted translucent glass upper torso showing sculpted muscles and ribcage in rose and crimson tones",
    fallbackGradient: "linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)",
    lightHex: "#DC2626",
    lightRgb: "220, 38, 38",
    darkHex: "#EF4444",
    darkRgb: "239, 68, 68",
    ctaClassName: "subject-liquid-cta subject-liquid-cta-anatomy",
    emblemBorderClassName:
      "border-[#DC2626]/35 shadow-[0_14px_34px_-10px_rgba(220,38,38,0.38)] dark:border-[#EF4444]/45 dark:shadow-[0_16px_38px_-10px_rgba(239,68,68,0.44)]",
    activeChapterClassName:
      "subject-liquid-cta subject-liquid-cta-anatomy",
    watchedNodeClassName:
      "subject-liquid-cta subject-liquid-cta-anatomy",
    unwatchedNodeClassName:
      "border-[#DC2626]/28 bg-white/70 text-[#B91C1C] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_20px_-8px_rgba(220,38,38,0.22)] dark:border-[#EF4444]/35 dark:bg-white/[0.06] dark:text-[#FCA5A5] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_22px_-8px_rgba(0,0,0,0.5)]",
  },
  biochemistry: {
    imageSrc: "/images/lectures/biochemistry-l01.jpg",
    imageAlt:
      "Frosted translucent glass hexagonal molecular rings and DNA double helix in emerald and mint tones",
    fallbackGradient: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)",
    lightHex: "#059669",
    lightRgb: "5, 150, 105",
    darkHex: "#10B981",
    darkRgb: "16, 185, 129",
    ctaClassName: "subject-liquid-cta subject-liquid-cta-biochemistry",
    emblemBorderClassName:
      "border-[#059669]/35 shadow-[0_14px_34px_-10px_rgba(5,150,105,0.38)] dark:border-[#10B981]/45 dark:shadow-[0_16px_38px_-10px_rgba(16,185,129,0.44)]",
    activeChapterClassName:
      "subject-liquid-cta subject-liquid-cta-biochemistry",
    watchedNodeClassName:
      "subject-liquid-cta subject-liquid-cta-biochemistry",
    unwatchedNodeClassName:
      "border-[#059669]/28 bg-white/70 text-[#047857] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_20px_-8px_rgba(5,150,105,0.22)] dark:border-[#10B981]/35 dark:bg-white/[0.06] dark:text-[#6EE7B7] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_22px_-8px_rgba(0,0,0,0.5)]",
  },
  histology: {
    imageSrc: "/images/lectures/histology-l01.jpg",
    imageAlt:
      "Frosted translucent glass laboratory microscope with prepared slide in soft blue and cobalt tones",
    fallbackGradient: "linear-gradient(135deg, #E0F2FE 0%, #DBEAFE 100%)",
    lightHex: "#0284C7",
    lightRgb: "2, 132, 199",
    darkHex: "#0EA5E9",
    darkRgb: "14, 165, 233",
    ctaClassName: "subject-liquid-cta subject-liquid-cta-histology",
    emblemBorderClassName:
      "border-[#0284C7]/35 shadow-[0_14px_34px_-10px_rgba(2,132,199,0.38)] dark:border-[#0EA5E9]/45 dark:shadow-[0_16px_38px_-10px_rgba(14,165,233,0.44)]",
    activeChapterClassName:
      "subject-liquid-cta subject-liquid-cta-histology",
    watchedNodeClassName:
      "subject-liquid-cta subject-liquid-cta-histology",
    unwatchedNodeClassName:
      "border-[#0284C7]/28 bg-white/70 text-[#0369A1] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_20px_-8px_rgba(2,132,199,0.22)] dark:border-[#0EA5E9]/35 dark:bg-white/[0.06] dark:text-[#7DD3FC] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_22px_-8px_rgba(0,0,0,0.5)]",
  },
};
