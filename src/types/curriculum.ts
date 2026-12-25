export type SubjectId = "physiology" | "anatomy" | "biochemistry" | "histology";

export type ModuleId = "module-101" | "module-102" | "module-103";

export type QuizTier =
  | "TRAP"
  | "HIGH-YIELD"
  | "HIGH LEVEL"
  | "WRITTEN KEY"
  | "CORE";

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  accentHex: string;
  accentRgb: string;
  lightAccentHex: string;
  lightAccentRgb: string;
  subtitle: string;
  description: string;
  examWeight: string;
  mcqPoolCount: number;
  iconKey: "ecg" | "bone" | "molecule" | "microscope";
}

export interface ModuleMeta {
  id: ModuleId;
  code: string;
  label: string;
  title: string;
  description: string;
  status: "active" | "coming-soon";
}

export interface VideoChapter {
  id: string;
  title: string;
  startSeconds: number;
  timestampLabel: string;
  note?: string;
}

export interface PdfAsset {
  title: string;
  pages: number;
  fileSize: string;
  lightUrl: string;
  darkUrl: string;
  updatedAt: string;
  itemCountLabel?: string;
}

export interface QuizQuestion {
  id: string;
  tier: QuizTier;
  stem: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  clinicalPearl?: string;
}

export interface Lecture {
  id: string;
  moduleId: ModuleId;
  subjectId: SubjectId;
  lectureNumber: number;
  lectureCode?: string;
  title: string;
  subtitle: string;
  instructor: string;
  durationLabel: string;
  durationSeconds: number;
  youtubeId: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  published?: boolean;
  sortOrder?: number;
  highYieldSummary: string[];
  chapters: VideoChapter[];
  notesPdf: PdfAsset;
  mcqPdf: PdfAsset;
  quickQuiz: QuizQuestion[];
}

export interface DbSubjectRow {
  id: SubjectId;
  name: string;
  short_name: string;
  accent_hex: string;
  accent_rgb: string;
  light_accent_hex: string;
  light_accent_rgb: string;
  subtitle: string;
  description: string;
  exam_weight: string;
  mcq_pool_count: number;
  icon_key: "ecg" | "bone" | "molecule" | "microscope";
  sort_order: number;
}

export interface DbLectureRow {
  id: string;
  module_id: string;
  subject_id: SubjectId;
  lecture_number: number;
  lecture_code: string;
  title: string;
  subtitle: string;
  instructor: string;
  duration_label: string;
  duration_seconds: number;
  video_url: string;
  thumbnail_url: string;
  notes_light_url: string;
  notes_dark_url: string;
  notes_page_count: string;
  mcq_light_url: string;
  mcq_dark_url: string;
  mcq_count_label: string;
  high_yield_summary: string[];
  chapters: VideoChapter[];
  published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface DbMcqRow {
  id: string;
  lecture_id: string;
  tag: QuizTier;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface LectureProgress {
  watched: boolean;
  lastPositionSeconds: number;
  updatedAt: string;
  quizAnswers: Record<string, number>;
  bookmarkedQuestionIds?: string[];
  mistakeQuestionIds?: string[];
}

export interface UserProgressStore {
  version: number;
  lectures: Record<string, LectureProgress>;
}
