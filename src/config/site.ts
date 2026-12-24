export const BRAND_NAME = "MedGlass";

export const SITE_CONFIG = {
  brandName: BRAND_NAME,
  tagline: "Clinical Clarity, Distilled.",
  description:
    "A focused medical video & study platform featuring structured lecture videos, verbatim Light & Dark PDFs, and 5-tier exam MCQs for Module 103.",
  activeModuleId: "module-103" as const,
  heroStats: [
    { label: "Module 103", sublabel: "Active Block" },
    { label: "4 Subjects", sublabel: "Core Disciplines" },
    { label: "380 Verified MCQs", sublabel: "5-Tier Tagged" },
    { label: "100% Free", sublabel: "Open Study Access" },
  ],
  channels: {
    youtubeUrl: "https://youtube.com",
    telegramUrl: "https://t.me",
  },
  // Architecture hooks for future Supabase Auth & Billing integration
  accessMode: "open-free" as "open-free" | "supabase-auth",
  storageNamespace: "medglass_progress_v1",
} as const;
