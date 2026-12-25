"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface ToolkitModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  accentRgb: string;
  accentHex: string;
  headerExtra?: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function ToolkitModalShell({
  open,
  onClose,
  title,
  subtitle,
  badge,
  accentRgb,
  accentHex,
  headerExtra,
  maxWidthClass = "max-w-3xl",
  children,
}: ToolkitModalShellProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Frosted Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-md dark:bg-black/72"
          />

          {/* Liquid Glass Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={
              {
                "--accent-rgb": accentRgb,
              } as React.CSSProperties
            }
            className={`liquid-glass-strong relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-[26px] border border-white/55 sm:rounded-[30px] dark:border-white/15 ${maxWidthClass}`}
          >
            {/* Subtle Corner Subject Accent Wash */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-70"
              style={{
                background: `radial-gradient(58% 42% at 96% 2%, rgba(${accentRgb}, 0.18) 0%, transparent 72%)`,
              }}
            />

            {/* Header */}
            <div className="relative z-10 flex items-start justify-between gap-3 border-b border-slate-900/10 px-4 py-3.5 sm:px-6 sm:py-4 dark:border-white/10">
              <div className="min-w-0 flex-1">
                {badge && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider uppercase"
                    style={{
                      backgroundColor: `rgba(${accentRgb}, 0.14)`,
                      color: accentHex,
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: accentHex }}
                    />
                    {badge}
                  </span>
                )}
                <h2 className="mt-1 font-serif text-2xl leading-tight tracking-tight text-slate-950 sm:text-[28px] dark:text-white">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs text-slate-600 sm:text-[13px] dark:text-slate-300">
                    {subtitle}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {headerExtra}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/12 bg-white/80 text-slate-600 transition-colors hover:bg-white hover:text-slate-950 dark:border-white/14 dark:bg-white/[0.08] dark:text-slate-300 dark:hover:bg-white/16 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="glass-scroll relative z-10 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
