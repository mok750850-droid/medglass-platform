import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidSubjectId, SUBJECT_LIST } from "@/data/curriculum";
import { fetchPublicCurriculum } from "@/lib/curriculum-data";
import { SubjectHubView } from "@/components/subject/SubjectHubView";

export const revalidate = 300;

export function generateStaticParams() {
  return SUBJECT_LIST.map((subject) => ({ subject: subject.id }));
}

interface SubjectPageProps {
  params: Promise<{ subject: string }>;
}

export async function generateMetadata({
  params,
}: SubjectPageProps): Promise<Metadata> {
  const { subject } = await params;
  if (!isValidSubjectId(subject)) {
    return { title: "Subject Not Found" };
  }
  const { subjectMap } = await fetchPublicCurriculum();
  const meta = subjectMap[subject];
  return {
    title: `${meta.name} — Module 103`,
    description: meta.description,
  };
}

export default async function SubjectHubPage({ params }: SubjectPageProps) {
  const { subject } = await params;
  if (!isValidSubjectId(subject)) {
    notFound();
  }

  const { subjectMap, lectures } = await fetchPublicCurriculum();
  const subjectMeta = subjectMap[subject];
  const subjectLectures = lectures.filter((l) => l.subjectId === subject);

  return (
    <SubjectHubView
      subject={subjectMeta}
      lectures={subjectLectures}
    />
  );
}
