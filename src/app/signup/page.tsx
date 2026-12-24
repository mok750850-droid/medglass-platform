import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StudentAuthForm } from "@/components/auth/StudentAuthForm";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a free MedGlass student account to sync your progress.",
};

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
          <div className="liquid-card w-full rounded-[30px] p-8 text-center text-sm text-slate-500">
            Loading sign up...
          </div>
        </div>
      }
    >
      <StudentAuthForm initialMode="signup" />
    </Suspense>
  );
}
