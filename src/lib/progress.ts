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
      return {
        version: parsed.version ?? 1,
        lectures: parsed.lectures,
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
