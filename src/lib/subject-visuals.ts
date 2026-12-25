import type { SubjectId } from "@/types/curriculum";

export interface SubjectVisualConfig {
  imageSrc: string;
  imageAlt: string;
  fallbackGradient: string;
  ctaClassName: string;
  emblemBorderClassName: string;
  activeChapterClassName: string;
  lightHex: string;
  darkHex: string;
}

/**
 * Shared artwork and subject-colored primary CTA styles for Subject Hub pages
 * and their lecture/watch views.
 * - Physiology:   #7C3AED Light / #8B5CF6 Dark
 * - Anatomy:      #DC2626 Light / #EF4444 Dark
 * - Biochemistry: #059669 Light / #10B981 Dark
 * - Histology:    #0284C7 Light / #0EA5E9 Dark
 */
export const SUBJECT_VISUALS: Record<SubjectId, SubjectVisualConfig> = {
  physiology: {
    imageSrc: "/images/lectures/physiology-l01.jpg",
    imageAlt:
      "Frosted translucent glass anatomical heart intersected by a smooth ECG waveform in violet and lavender tones",
    fallbackGradient: "linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)",
    lightHex: "#7C3AED",
    darkHex: "#8B5CF6",
    ctaClassName:
      "bg-[#7C3AED] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_12px_26px_-8px_rgba(124,58,237,0.52)] hover:-translate-y-0.5 hover:bg-[#6D28D9] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_16px_30px_-8px_rgba(124,58,237,0.62)] dark:bg-[#8B5CF6] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_14px_28px_-8px_rgba(139,92,246,0.55)] dark:hover:bg-[#7C3AED] transition-all duration-200",
    emblemBorderClassName:
      "border-[#7C3AED]/30 shadow-[0_10px_26px_-10px_rgba(124,58,237,0.38),inset_0_1px_0_rgba(255,255,255,0.65)] dark:border-[#8B5CF6]/40 dark:shadow-[0_12px_30px_-10px_rgba(139,92,246,0.42),inset_0_1px_0_rgba(255,255,255,0.22)]",
    activeChapterClassName:
      "bg-[#7C3AED] text-white dark:bg-[#8B5CF6] dark:text-white",
  },
  anatomy: {
    imageSrc: "/images/lectures/anatomy-l01.jpg",
    imageAlt:
      "Frosted translucent glass upper torso showing sculpted muscles and ribcage in rose and crimson tones",
    fallbackGradient: "linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)",
    lightHex: "#DC2626",
    darkHex: "#EF4444",
    ctaClassName:
      "bg-[#DC2626] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_12px_26px_-8px_rgba(220,38,38,0.52)] hover:-translate-y-0.5 hover:bg-[#B91C1C] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_16px_30px_-8px_rgba(220,38,38,0.62)] dark:bg-[#EF4444] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_14px_28px_-8px_rgba(239,68,68,0.55)] dark:hover:bg-[#DC2626] transition-all duration-200",
    emblemBorderClassName:
      "border-[#DC2626]/30 shadow-[0_10px_26px_-10px_rgba(220,38,38,0.38),inset_0_1px_0_rgba(255,255,255,0.65)] dark:border-[#EF4444]/40 dark:shadow-[0_12px_30px_-10px_rgba(239,68,68,0.42),inset_0_1px_0_rgba(255,255,255,0.22)]",
    activeChapterClassName:
      "bg-[#DC2626] text-white dark:bg-[#EF4444] dark:text-white",
  },
  biochemistry: {
    imageSrc: "/images/lectures/biochemistry-l01.jpg",
    imageAlt:
      "Frosted translucent glass hexagonal molecular rings and DNA double helix in emerald and mint tones",
    fallbackGradient: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)",
    lightHex: "#059669",
    darkHex: "#10B981",
    ctaClassName:
      "bg-[#059669] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_12px_26px_-8px_rgba(5,150,105,0.52)] hover:-translate-y-0.5 hover:bg-[#047857] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_16px_30px_-8px_rgba(5,150,105,0.62)] dark:bg-[#10B981] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_14px_28px_-8px_rgba(16,185,129,0.55)] dark:hover:bg-[#059669] transition-all duration-200",
    emblemBorderClassName:
      "border-[#059669]/30 shadow-[0_10px_26px_-10px_rgba(5,150,105,0.38),inset_0_1px_0_rgba(255,255,255,0.65)] dark:border-[#10B981]/40 dark:shadow-[0_12px_30px_-10px_rgba(16,185,129,0.42),inset_0_1px_0_rgba(255,255,255,0.22)]",
    activeChapterClassName:
      "bg-[#059669] text-white dark:bg-[#10B981] dark:text-white",
  },
  histology: {
    imageSrc: "/images/lectures/histology-l01.jpg",
    imageAlt:
      "Frosted translucent glass laboratory microscope with prepared slide in soft blue and cobalt tones",
    fallbackGradient: "linear-gradient(135deg, #E0F2FE 0%, #DBEAFE 100%)",
    lightHex: "#0284C7",
    darkHex: "#0EA5E9",
    ctaClassName:
      "bg-[#0284C7] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_12px_26px_-8px_rgba(2,132,199,0.52)] hover:-translate-y-0.5 hover:bg-[#0369A1] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_16px_30px_-8px_rgba(2,132,199,0.62)] dark:bg-[#0EA5E9] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_14px_28px_-8px_rgba(14,165,233,0.55)] dark:hover:bg-[#0284C7] transition-all duration-200",
    emblemBorderClassName:
      "border-[#0284C7]/30 shadow-[0_10px_26px_-10px_rgba(2,132,199,0.38),inset_0_1px_0_rgba(255,255,255,0.65)] dark:border-[#0EA5E9]/40 dark:shadow-[0_12px_30px_-10px_rgba(14,165,233,0.42),inset_0_1px_0_rgba(255,255,255,0.22)]",
    activeChapterClassName:
      "bg-[#0284C7] text-white dark:bg-[#0EA5E9] dark:text-white",
  },
};
