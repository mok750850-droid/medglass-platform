import React from "react";
import { fetchPublicCurriculum } from "@/lib/curriculum-data";
import { Module103Shell } from "@/components/subject/Module103Shell";

export default async function Module103Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { subjects } = await fetchPublicCurriculum();
  return <Module103Shell subjects={subjects}>{children}</Module103Shell>;
}
