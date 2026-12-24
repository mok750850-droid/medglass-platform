import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchPublicCurriculum } from "@/lib/curriculum-data";
import { WatchRoomView } from "@/components/watch/WatchRoomView";

export const dynamic = "force-dynamic";

interface WatchPageProps {
  params: Promise<{ lectureId: string }>;
}

export async function generateMetadata({
  params,
}: WatchPageProps): Promise<Metadata> {
  const { lectureId } = await params;
  const { lectures, subjectMap } = await fetchPublicCurriculum();
  const lecture = lectures.find((l) => l.id === lectureId);
  if (!lecture) {
    return { title: "Lecture Not Found" };
  }
  const subject = subjectMap[lecture.subjectId];
  return {
    title: `${subject.name} L${lecture.lectureNumber}: ${lecture.title}`,
    description: lecture.subtitle,
  };
}

export default async function WatchLecturePage({ params }: WatchPageProps) {
  const { lectureId } = await params;
  const { lectures, subjectMap } = await fetchPublicCurriculum();
  const lecture = lectures.find((l) => l.id === lectureId);
  if (!lecture) {
    notFound();
  }

  const subject = subjectMap[lecture.subjectId];
  const siblingLectures = lectures.filter(
    (l) => l.subjectId === lecture.subjectId && l.moduleId === lecture.moduleId
  );

  return (
    <WatchRoomView
      lecture={lecture}
      subject={subject}
      siblingLectures={siblingLectures}
    />
  );
}
