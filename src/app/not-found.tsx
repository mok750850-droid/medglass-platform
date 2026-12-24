import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <div className="liquid-glass w-full rounded-[32px] p-10">
        <span className="tabular-nums text-xs font-semibold tracking-widest text-slate-400 uppercase">
          404 · Not Found
        </span>
        <h1 className="mt-3 font-serif text-4xl text-slate-950 dark:text-white">
          Lecture or subject not found
        </h1>
        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300">
          The study room you requested is not in the active Module 103 registry
          yet.
        </p>
        <Link
          href="/"
          className="crystal-cta mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}
