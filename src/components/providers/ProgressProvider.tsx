"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  DEFAULT_LECTURE_PROGRESS,
  progressRepository,
} from "@/lib/progress";
import type { LectureProgress, UserProgressStore } from "@/types/curriculum";

interface ProgressContextValue {
  store: UserProgressStore;
  hydrated: boolean;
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

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<UserProgressStore>({
    version: 1,
    lectures: {},
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setStore(progressRepository.load());
    setHydrated(true);
  }, []);

  const mutate = useCallback(
    (updater: (prev: UserProgressStore) => UserProgressStore) => {
      setStore((prev) => {
        const next = updater(prev);
        progressRepository.save(next);
        return next;
      });
    },
    []
  );

  const getLectureProgress = useCallback(
    (lectureId: string): LectureProgress => {
      return store.lectures[lectureId] ?? DEFAULT_LECTURE_PROGRESS;
    },
    [store]
  );

  const setWatched = useCallback(
    (lectureId: string, watched: boolean) => {
      mutate((prev) => {
        const existing = prev.lectures[lectureId] ?? DEFAULT_LECTURE_PROGRESS;
        return {
          ...prev,
          lectures: {
            ...prev.lectures,
            [lectureId]: {
              ...existing,
              watched,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [mutate]
  );

  const toggleWatched = useCallback(
    (lectureId: string) => {
      mutate((prev) => {
        const existing = prev.lectures[lectureId] ?? DEFAULT_LECTURE_PROGRESS;
        return {
          ...prev,
          lectures: {
            ...prev.lectures,
            [lectureId]: {
              ...existing,
              watched: !existing.watched,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [mutate]
  );

  const updatePlaybackPosition = useCallback(
    (lectureId: string, seconds: number) => {
      mutate((prev) => {
        const existing = prev.lectures[lectureId] ?? DEFAULT_LECTURE_PROGRESS;
        return {
          ...prev,
          lectures: {
            ...prev.lectures,
            [lectureId]: {
              ...existing,
              lastPositionSeconds: Math.max(0, Math.floor(seconds)),
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [mutate]
  );

  const recordQuizAnswer = useCallback(
    (lectureId: string, questionId: string, selectedIndex: number) => {
      mutate((prev) => {
        const existing = prev.lectures[lectureId] ?? DEFAULT_LECTURE_PROGRESS;
        return {
          ...prev,
          lectures: {
            ...prev.lectures,
            [lectureId]: {
              ...existing,
              quizAnswers: {
                ...existing.quizAnswers,
                [questionId]: selectedIndex,
              },
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [mutate]
  );

  const resetLectureQuiz = useCallback(
    (lectureId: string) => {
      mutate((prev) => {
        const existing = prev.lectures[lectureId] ?? DEFAULT_LECTURE_PROGRESS;
        return {
          ...prev,
          lectures: {
            ...prev.lectures,
            [lectureId]: {
              ...existing,
              quizAnswers: {},
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [mutate]
  );

  return (
    <ProgressContext.Provider
      value={{
        store,
        hydrated,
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
