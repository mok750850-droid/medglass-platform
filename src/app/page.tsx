import React from "react";
import { preload } from "react-dom";
import { HomeView } from "@/components/home/HomeView";
import { fetchPublicCurriculum } from "@/lib/curriculum-data";

export const revalidate = 300;

export default async function HomePage() {
  preload("/models/brain.glb", { as: "fetch", crossOrigin: "anonymous" });
  preload("/hdri/studio.hdr", { as: "fetch", crossOrigin: "anonymous" });

  const { subjects, subjectMap, lectures } = await fetchPublicCurriculum();
  return (
    <HomeView
      subjects={subjects}
      subjectMap={subjectMap}
      lectures={lectures}
    />
  );
}
