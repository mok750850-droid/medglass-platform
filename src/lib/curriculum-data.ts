import { unstable_cache } from "next/cache";
import {
  LECTURES as STATIC_LECTURES,
  SUBJECT_LIST as STATIC_SUBJECT_LIST,
  SUBJECTS as STATIC_SUBJECTS,
} from "@/data/curriculum";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  createSupabasePublicClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import type {
  DbLectureRow,
  DbMcqRow,
  DbSubjectRow,
  Lecture,
  ModuleId,
  QuizQuestion,
  QuizTier,
  SubjectId,
  SubjectMeta,
  VideoChapter,
} from "@/types/curriculum";

export function extractYouTubeId(raw: string | undefined | null): string {
  const input = (raw ?? "").trim();
  if (!input) return "v7Q9BrNEYpw";
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

  try {
    const url = new URL(input);
    if (url.hostname.includes("youtu.be")) {
      const seg = url.pathname.replace(/^\/+/, "").split("/")[0];
      if (seg) return seg;
    }
    const v = url.searchParams.get("v");
    if (v) return v;
    const parts = url.pathname.split("/").filter(Boolean);
    const embedIdx = parts.findIndex((p) => p === "embed" || p === "shorts");
    if (embedIdx >= 0 && parts[embedIdx + 1]) {
      return parts[embedIdx + 1];
    }
  } catch {
    // Fall back to returning the trimmed input if it is a custom ID
  }
  return input;
}

function parsePagesNumber(pageCountStr: string | undefined): number {
  const match = (pageCountStr ?? "").match(/\d+/);
  return match ? Number(match[0]) : 12;
}

function mapSubjectRow(row: DbSubjectRow): SubjectMeta {
  const palette = STATIC_SUBJECTS[row.id];
  return {
    id: row.id,
    name: row.name,
    shortName: row.short_name,
    accentHex: palette?.accentHex ?? row.accent_hex,
    accentRgb: palette?.accentRgb ?? row.accent_rgb,
    lightAccentHex: palette?.lightAccentHex ?? row.light_accent_hex,
    lightAccentRgb: palette?.lightAccentRgb ?? row.light_accent_rgb,
    subtitle: row.subtitle,
    description: row.description,
    examWeight: row.exam_weight,
    mcqPoolCount: row.mcq_pool_count,
    iconKey: row.icon_key,
  };
}

function mapMcqRow(row: DbMcqRow): QuizQuestion {
  const rawOptions = Array.isArray(row.options) ? row.options : [];
  const padded: [string, string, string, string] = [
    String(rawOptions[0] ?? "Option A"),
    String(rawOptions[1] ?? "Option B"),
    String(rawOptions[2] ?? "Option C"),
    String(rawOptions[3] ?? "Option D"),
  ];
  const clampedIdx = Math.min(3, Math.max(0, Number(row.correct_index) || 0)) as
    | 0
    | 1
    | 2
    | 3;
  const validTiers: QuizTier[] = [
    "TRAP",
    "HIGH-YIELD",
    "HIGH LEVEL",
    "WRITTEN KEY",
    "CORE",
  ];
  const tier: QuizTier = validTiers.includes(row.tag) ? row.tag : "CORE";

  return {
    id: row.id,
    tier,
    stem: row.question,
    options: padded,
    correctIndex: clampedIdx,
    explanation: row.explanation,
  };
}

function mapLectureRow(
  row: DbLectureRow,
  mcqsForLecture: DbMcqRow[]
): Lecture {
  const validModules: ModuleId[] = ["module-101", "module-102", "module-103"];
  const moduleId: ModuleId = validModules.includes(row.module_id as ModuleId)
    ? (row.module_id as ModuleId)
    : "module-103";

  const chapters: VideoChapter[] = Array.isArray(row.chapters)
    ? row.chapters
    : [];
  const summary: string[] = Array.isArray(row.high_yield_summary)
    ? row.high_yield_summary
    : [];
  const quickQuiz = mcqsForLecture.map(mapMcqRow);

  return {
    id: row.id,
    moduleId,
    subjectId: row.subject_id,
    lectureNumber: row.lecture_number,
    lectureCode:
      row.lecture_code || `L${String(row.lecture_number).padStart(2, "0")}`,
    title: row.title,
    subtitle: row.subtitle,
    instructor: row.instructor || "Module 103 Faculty",
    durationLabel: row.duration_label || "30:00",
    durationSeconds: row.duration_seconds || 1800,
    youtubeId: extractYouTubeId(row.video_url),
    videoUrl: row.video_url,
    thumbnailUrl: row.thumbnail_url || undefined,
    published: row.published,
    sortOrder: row.sort_order,
    highYieldSummary: summary,
    chapters,
    notesPdf: {
      title: `${row.title} — Verbatim Notes`,
      pages: parsePagesNumber(row.notes_page_count),
      fileSize: "PDF",
      lightUrl: row.notes_light_url || "#",
      darkUrl: row.notes_dark_url || row.notes_light_url || "#",
      updatedAt: "Module 103",
    },
    mcqPdf: {
      title: `${row.title} — Verified MCQ Bank`,
      pages: 10,
      fileSize: "PDF",
      lightUrl: row.mcq_light_url || "#",
      darkUrl: row.mcq_dark_url || row.mcq_light_url || "#",
      updatedAt: "Module 103",
      itemCountLabel:
        row.mcq_count_label ||
        `${Math.max(quickQuiz.length, 1)} Verified MCQs`,
    },
    quickQuiz,
  };
}

const loadCachedPublicCurriculum = unstable_cache(
  async (): Promise<{
    subjects: SubjectMeta[];
    subjectMap: Record<SubjectId, SubjectMeta>;
    lectures: Lecture[];
    source: "supabase" | "fallback";
  }> => {
    try {
      const supabase = createSupabasePublicClient();
      const [subjectsRes, lecturesRes, mcqsRes] = await Promise.all([
        supabase
          .from("subjects")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("lectures")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true })
          .order("lecture_number", { ascending: true }),
        supabase
          .from("mcqs")
          .select("*")
          .order("sort_order", { ascending: true }),
      ]);

      if (
        subjectsRes.error ||
        lecturesRes.error ||
        mcqsRes.error ||
        !subjectsRes.data?.length
      ) {
        return {
          subjects: STATIC_SUBJECT_LIST,
          subjectMap: STATIC_SUBJECTS,
          lectures: STATIC_LECTURES,
          source: "fallback",
        };
      }

      const subjects = (subjectsRes.data as DbSubjectRow[]).map(mapSubjectRow);
      const subjectMap = { ...STATIC_SUBJECTS };
      subjects.forEach((s) => {
        subjectMap[s.id] = s;
      });

      const mcqsByLecture = new Map<string, DbMcqRow[]>();
      for (const row of (mcqsRes.data ?? []) as DbMcqRow[]) {
        const list = mcqsByLecture.get(row.lecture_id) ?? [];
        list.push(row);
        mcqsByLecture.set(row.lecture_id, list);
      }

      const lectures = ((lecturesRes.data ?? []) as DbLectureRow[]).map((row) =>
        mapLectureRow(row, mcqsByLecture.get(row.id) ?? [])
      );

      return {
        subjects,
        subjectMap,
        lectures,
        source: "supabase",
      };
    } catch {
      return {
        subjects: STATIC_SUBJECT_LIST,
        subjectMap: STATIC_SUBJECTS,
        lectures: STATIC_LECTURES,
        source: "fallback",
      };
    }
  },
  ["medglass-public-curriculum-v1"],
  { revalidate: 300, tags: ["curriculum"] }
);

export async function fetchPublicCurriculum(): Promise<{
  subjects: SubjectMeta[];
  subjectMap: Record<SubjectId, SubjectMeta>;
  lectures: Lecture[];
  source: "supabase" | "fallback";
}> {
  if (!isSupabaseConfigured()) {
    return {
      subjects: STATIC_SUBJECT_LIST,
      subjectMap: STATIC_SUBJECTS,
      lectures: STATIC_LECTURES,
      source: "fallback",
    };
  }
  return loadCachedPublicCurriculum();
}

export async function fetchAdminDashboardData(): Promise<{
  subjects: DbSubjectRow[];
  lectures: DbLectureRow[];
  mcqs: DbMcqRow[];
}> {
  const supabase = await createSupabaseServerClient();
  const [subjectsRes, lecturesRes, mcqsRes] = await Promise.all([
    supabase
      .from("subjects")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("lectures")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("lecture_number", { ascending: true }),
    supabase
      .from("mcqs")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  return {
    subjects: (subjectsRes.data ?? []) as DbSubjectRow[],
    lectures: (lecturesRes.data ?? []) as DbLectureRow[],
    mcqs: (mcqsRes.data ?? []) as DbMcqRow[],
  };
}
