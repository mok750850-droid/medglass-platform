"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DEFAULT_LECTURE_PROGRESS,
  progressRepository,
} from "@/lib/progress";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import type { LectureProgress, UserProgressStore } from "@/types/curriculum";

interface RemoteProgressRow {
  user_id: string;
  lecture_id: string;
  watched: boolean;
  last_position_seconds: number;
  quiz_answers: Record<string, number> | null;
  updated_at: string;
}

interface ProgressContextValue {
  store: UserProgressStore;
  hydrated: boolean;
  syncStatus: "local" | "syncing" | "synced";
  watchedTotal: number;
  answeredMcqTotal: number;
  getLectureProgress: (lectureId: string) => LectureProgress;
  toggleWatched: (lectureId: string) => void;
  setWatched: (lectureId: string, watched: boolean) => void;
  updatePlaybackPosition: (lectureId: string, seconds: number) => void;
  recordQuizAnswer: (
    lectureId: string,
    questionId: string,
    selectedIndex: number
  ) => void;
  resetLectureQuiz: (lectureId: string) => void;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(
  undefined
);

function mergeLectureProgress(
  local: LectureProgress | undefined,
  remote: LectureProgress | undefined
): LectureProgress {
  if (!local && !remote) return DEFAULT_LECTURE_PROGRESS;
  if (!local) return remote!;
  if (!remote) return local;

  const localTime = Date.parse(local.updatedAt || "0") || 0;
  const remoteTime = Date.parse(remote.updatedAt || "0") || 0;
  const newer = remoteTime >= localTime ? remote : local;
  const older = remoteTime >= localTime ? local : remote;

  return {
    watched: local.watched || remote.watched,
    lastPositionSeconds: Math.max(
      local.lastPositionSeconds || 0,
      remote.lastPositionSeconds || 0
    ),
    updatedAt: newer.updatedAt || new Date().toISOString(),
    quizAnswers: {
      ...(older.quizAnswers ?? {}),
      ...(newer.quizAnswers ?? {}),
    },
  };
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [store, setStore] = useState<UserProgressStore>({
    version: 1,
    lectures: {},
  });
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"local" | "syncing" | "synced">(
    "local"
  );
  const activeUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    setStore(progressRepository.load());
    setHydrated(true);
  }, []);

  // Push single lecture progress row to Supabase for signed-in student
  const syncLectureToSupabase = useCallback(
    async (userId: string, lectureId: string, entry: LectureProgress) => {
      if (!isSupabaseConfigured()) return;
      try {
        setSyncStatus("syncing");
        const supabase = createSupabaseBrowserClient();
        await supabase.from("user_lecture_progress").upsert(
          {
            user_id: userId,
            lecture_id: lectureId,
            watched: entry.watched,
            last_position_seconds: entry.lastPositionSeconds,
            quiz_answers: entry.quizAnswers,
            updated_at: entry.updatedAt || new Date().toISOString(),
          },
          { onConflict: "user_id,lecture_id" }
        );
        setSyncStatus("synced");
      } catch {
        setSyncStatus("local");
      }
    },
    []
  );

  // When a student signs in, load & merge their Supabase progress with local browser progress
  useEffect(() => {
    const userId = user?.id ?? null;
    activeUserIdRef.current = userId;

    if (!userId || !isSupabaseConfigured()) {
      setSyncStatus("local");
      return;
    }

    let cancelled = false;

    async function hydrateAndMerge() {
      setSyncStatus("syncing");
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("user_lecture_progress")
          .select("*")
          .eq("user_id", userId);

        if (cancelled) return;
        if (error) {
          setSyncStatus("local");
          return;
        }

        const localStore = progressRepository.load();
        const remoteMap: Record<string, LectureProgress> = {};
        for (const row of (data ?? []) as RemoteProgressRow[]) {
          remoteMap[row.lecture_id] = {
            watched: Boolean(row.watched),
            lastPositionSeconds: Number(row.last_position_seconds) || 0,
            updatedAt: row.updated_at || new Date().toISOString(),
            quizAnswers:
              row.quiz_answers && typeof row.quiz_answers === "object"
                ? row.quiz_answers
                : {},
          };
        }

        const allIds = new Set([
          ...Object.keys(localStore.lectures),
          ...Object.keys(remoteMap),
        ]);
        const mergedLectures: Record<string, LectureProgress> = {};
        const rowsToUpsert: Array<{
          user_id: string;
          lecture_id: string;
          watched: boolean;
          last_position_seconds: number;
          quiz_answers: Record<string, number>;
          updated_at: string;
        }> = [];

        allIds.forEach((lecId) => {
          const merged = mergeLectureProgress(
            localStore.lectures[lecId],
            remoteMap[lecId]
          );
          mergedLectures[lecId] = merged;

          // If local had progress not yet in remote, push it up
          const localEntry = localStore.lectures[lecId];
          const remoteEntry = remoteMap[lecId];
          const needsUpload =
            Boolean(localEntry) &&
            (!remoteEntry ||
              localEntry.watched !== remoteEntry.watched ||
              Object.keys(localEntry.quizAnswers ?? {}).length >
                Object.keys(remoteEntry.quizAnswers ?? {}).length);

          if (needsUpload && userId) {
            rowsToUpsert.push({
              user_id: userId,
              lecture_id: lecId,
              watched: merged.watched,
              last_position_seconds: merged.lastPositionSeconds,
              quiz_answers: merged.quizAnswers,
              updated_at: merged.updatedAt,
            });
          }
        });

        const nextStore: UserProgressStore = {
          version: 1,
          lectures: mergedLectures,
        };
        progressRepository.save(nextStore);
        setStore(nextStore);

        if (rowsToUpsert.length > 0) {
          await supabase
            .from("user_lecture_progress")
            .upsert(rowsToUpsert, { onConflict: "user_id,lecture_id" });
        }
        if (!cancelled) {
          setSyncStatus("synced");
        }
      } catch {
        if (!cancelled) {
          setSyncStatus("local");
        }
      }
    }

    void hydrateAndMerge();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const mutateLecture = useCallback(
    (
      lectureId: string,
      updater: (existing: LectureProgress) => LectureProgress
    ) => {
      setStore((prev) => {
        const existing = prev.lectures[lectureId] ?? DEFAULT_LECTURE_PROGRESS;
        const updatedEntry = updater(existing);
        const next: UserProgressStore = {
          ...prev,
          lectures: {
            ...prev.lectures,
            [lectureId]: updatedEntry,
          },
        };
        progressRepository.save(next);
        if (activeUserIdRef.current) {
          void syncLectureToSupabase(
            activeUserIdRef.current,
            lectureId,
            updatedEntry
          );
        }
        return next;
      });
    },
    [syncLectureToSupabase]
  );

  const getLectureProgress = useCallback(
    (lectureId: string): LectureProgress => {
      return store.lectures[lectureId] ?? DEFAULT_LECTURE_PROGRESS;
    },
    [store]
  );

  const setWatched = useCallback(
    (lectureId: string, watched: boolean) => {
      mutateLecture(lectureId, (existing) => ({
        ...existing,
        watched,
        updatedAt: new Date().toISOString(),
      }));
    },
    [mutateLecture]
  );

  const toggleWatched = useCallback(
    (lectureId: string) => {
      mutateLecture(lectureId, (existing) => ({
        ...existing,
        watched: !existing.watched,
        updatedAt: new Date().toISOString(),
      }));
    },
    [mutateLecture]
  );

  const updatePlaybackPosition = useCallback(
    (lectureId: string, seconds: number) => {
      mutateLecture(lectureId, (existing) => ({
        ...existing,
        lastPositionSeconds: Math.max(0, Math.floor(seconds)),
        updatedAt: new Date().toISOString(),
      }));
    },
    [mutateLecture]
  );

  const recordQuizAnswer = useCallback(
    (lectureId: string, questionId: string, selectedIndex: number) => {
      mutateLecture(lectureId, (existing) => ({
        ...existing,
        quizAnswers: {
          ...existing.quizAnswers,
          [questionId]: selectedIndex,
        },
        updatedAt: new Date().toISOString(),
      }));
    },
    [mutateLecture]
  );

  const resetLectureQuiz = useCallback(
    (lectureId: string) => {
      mutateLecture(lectureId, (existing) => ({
        ...existing,
        quizAnswers: {},
        updatedAt: new Date().toISOString(),
      }));
    },
    [mutateLecture]
  );

  const { watchedTotal, answeredMcqTotal } = useMemo(() => {
    let watched = 0;
    let answered = 0;
    Object.values(store.lectures).forEach((entry) => {
      if (entry.watched) watched += 1;
      answered += Object.keys(entry.quizAnswers ?? {}).length;
    });
    return { watchedTotal: watched, answeredMcqTotal: answered };
  }, [store]);

  return (
    <ProgressContext.Provider
      value={{
        store,
        hydrated,
        syncStatus,
        watchedTotal,
        answeredMcqTotal,
        getLectureProgress,
        toggleWatched,
        setWatched,
        updatePlaybackPosition,
        recordQuizAnswer,
        resetLectureQuiz,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used inside ProgressProvider");
  }
  return ctx;
}
