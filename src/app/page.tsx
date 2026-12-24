import React from "react";
import { HomeView } from "@/components/home/HomeView";
import { fetchPublicCurriculum } from "@/lib/curriculum-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { subjects, subjectMap, lectures } = await fetchPublicCurriculum();
  return (
    <HomeView
      subjects={subjects}
      subjectMap={subjectMap}
      lectures={lectures}
    />
  );
}
