import { SITE_CONFIG } from "@/config/site";
import type { LectureProgress, UserProgressStore } from "@/types/curriculum";

/**
 * Storage Abstraction
 * -------------------------------------------------------------------
 * Currently backed by localStorage (100% open/free, instant local state).
 * Ready for future Supabase Auth + Postgres sync by implementing the same
 * ProgressRepository interface and swapping the active adapter.
 */
export interface ProgressRepository {
  load(): UserProgressStore;
  save(store: UserProgressStore): void;
  clear(): void;
}

const EMPTY_STORE: UserProgressStore = {
  version: 1,
  lectures: {},
};

export const DEFAULT_LECTURE_PROGRESS: LectureProgress = {
  watched: false,
  lastPositionSeconds: 0,
  updatedAt: "",
  quizAnswers: {},
  bookmarkedQuestionIds: [],
  mistakeQuestionIds: [],
};

class LocalStorageProgressRepository implements ProgressRepository {
  private key: string;

  constructor(key: string) {
    this.key = key;
  }

  load(): UserProgressStore {
    if (typeof window === "undefined") return EMPTY_STORE;
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return EMPTY_STORE;
      const parsed = JSON.parse(raw) as Partial<UserProgressStore>;
      if (!parsed || typeof parsed !== "object" || !parsed.lectures) {
        return EMPTY_STORE;
      }
      const normalizedLectures: Record<string, LectureProgress> = {};
      for (const [id, entry] of Object.entries(parsed.lectures)) {
        if (!entry || typeof entry !== "object") continue;
        normalizedLectures[id] = {
          watched: Boolean(entry.watched),
          lastPositionSeconds: Number(entry.lastPositionSeconds) || 0,
          updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : "",
          quizAnswers:
            entry.quizAnswers && typeof entry.quizAnswers === "object"
              ? entry.quizAnswers
              : {},
          bookmarkedQuestionIds: Array.isArray(entry.bookmarkedQuestionIds)
            ? entry.bookmarkedQuestionIds.filter(
                (q): q is string => typeof q === "string"
              )
            : [],
          mistakeQuestionIds: Array.isArray(entry.mistakeQuestionIds)
            ? entry.mistakeQuestionIds.filter(
                (q): q is string => typeof q === "string"
              )
            : [],
        };
      }
      return {
        version: parsed.version ?? 1,
        lectures: normalizedLectures,
      };
    } catch {
      return EMPTY_STORE;
    }
  }

  save(store: UserProgressStore): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(this.key, JSON.stringify(store));
    } catch {
      // Ignore storage quota or private mode errors gracefully
    }
  }

  clear(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(this.key);
    } catch {
      // Ignore
    }
  }
}

export const progressRepository: ProgressRepository =
  new LocalStorageProgressRepository(SITE_CONFIG.storageNamespace);
