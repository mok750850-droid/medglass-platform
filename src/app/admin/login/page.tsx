import React, { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In",
  description: "Protected MedGlass administrator sign-in.",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect("/admin");
  }

  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
          <div className="liquid-card w-full rounded-[30px] p-8 text-center text-sm text-slate-500">
            Loading admin sign in...
          </div>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
