import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { fetchAdminDashboardData } from "@/lib/curriculum-data";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio",
  description: "Manage MedGlass lectures, PDFs, and verified MCQs.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const { subjects, lectures, mcqs } = await fetchAdminDashboardData();

  return (
    <AdminDashboard
      adminEmail={admin.email}
      initialSubjects={subjects}
      initialLectures={lectures}
      initialMcqs={mcqs}
    />
  );
}
