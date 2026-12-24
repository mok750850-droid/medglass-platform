"use client";

import React from "react";
import { useTheme, type RouteTheme } from "@/components/providers/ThemeProvider";

const ROUTE_AMBIENT: Record<
  RouteTheme,
  {
    lightCanvas: string;
    lightPrimaryRgb: string;
    lightSecondaryRgb: string;
    darkCanvas: string;
    darkPrimaryRgb: string;
    darkSecondaryRgb: string;
  }
> = {
  sapphire: {
    lightCanvas: "#F3F7FF",
    lightPrimaryRgb: "37, 99, 235",
    lightSecondaryRgb: "59, 130, 246",
    darkCanvas: "#070C1A",
    darkPrimaryRgb: "59, 130, 246",
    darkSecondaryRgb: "37, 99, 235",
  },
  physiology: {
    lightCanvas: "#F6F3FF",
    lightPrimaryRgb: "124, 58, 237",
    lightSecondaryRgb: "139, 92, 246",
    darkCanvas: "#0B0719",
    darkPrimaryRgb: "167, 139, 250",
    darkSecondaryRgb: "124, 58, 237",
  },
  anatomy: {
    lightCanvas: "#FFF5F5",
    lightPrimaryRgb: "220, 38, 38",
    lightSecondaryRgb: "239, 68, 68",
    darkCanvas: "#15070B",
    darkPrimaryRgb: "239, 68, 68",
    darkSecondaryRgb: "220, 38, 38",
  },
  biochemistry: {
    lightCanvas: "#F2FDF8",
    lightPrimaryRgb: "5, 150, 105",
    lightSecondaryRgb: "16, 185, 129",
    darkCanvas: "#051310",
    darkPrimaryRgb: "52, 211, 153",
    darkSecondaryRgb: "5, 150, 105",
  },
  histology: {
    lightCanvas: "#F0FAFF",
    lightPrimaryRgb: "2, 132, 199",
    lightSecondaryRgb: "14, 165, 233",
    darkCanvas: "#04111C",
    darkPrimaryRgb: "56, 189, 248",
    darkSecondaryRgb: "2, 132, 199",
  },
};

/**
 * Zero-lag pure CSS route-aware ambient canvas + organic 540px Poisson-scattered
 * medical line-art SVG tile (.medical-doodle-pattern in globals.css).
 * Automatically adapts to Clinical Sapphire Blue on Homepage (/) and to each
 * subject's signature hue on Physiology, Anatomy, Biochemistry, and Histology routes.
 */
export function AmbientBackground() {
  const { routeTheme } = useTheme();
  const palette = ROUTE_AMBIENT[routeTheme] ?? ROUTE_AMBIENT.sapphire;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ contain: "strict" }}
    >
      {/* Light Mode: Route-Themed Soft Ambient Glow over Tinted Pearl Canvas */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundColor: palette.lightCanvas,
          backgroundImage: [
            `radial-gradient(60% 50% at 14% 8%, rgba(${palette.lightPrimaryRgb}, 0.16) 0%, rgba(${palette.lightPrimaryRgb}, 0.06) 42%, transparent 72%)`,
            `radial-gradient(54% 46% at 86% 18%, rgba(${palette.lightSecondaryRgb}, 0.14) 0%, rgba(${palette.lightSecondaryRgb}, 0.05) 42%, transparent 74%)`,
            `radial-gradient(56% 48% at 48% 94%, rgba(${palette.lightPrimaryRgb}, 0.12) 0%, rgba(${palette.lightSecondaryRgb}, 0.04) 44%, transparent 76%)`,
            `radial-gradient(72% 38% at 50% 0%, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.14) 52%, transparent 100%)`,
          ].join(", "),
        }}
      />

      {/* Dark Mode: Calm 18% Route-Themed Ambient Glow behind Smoked Colored Glass Cards */}
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundColor: palette.darkCanvas,
          backgroundImage: [
            `radial-gradient(58% 48% at 14% 8%, rgba(${palette.darkPrimaryRgb}, 0.18) 0%, rgba(${palette.darkSecondaryRgb}, 0.065) 42%, transparent 72%)`,
            `radial-gradient(52% 46% at 86% 20%, rgba(${palette.darkPrimaryRgb}, 0.14) 0%, rgba(${palette.darkSecondaryRgb}, 0.05) 42%, transparent 74%)`,
            `radial-gradient(56% 46% at 48% 94%, rgba(${palette.darkPrimaryRgb}, 0.11) 0%, rgba(${palette.darkSecondaryRgb}, 0.035) 44%, transparent 76%)`,
            `radial-gradient(70% 40% at 50% 0%, rgba(255, 255, 255, 0.025) 0%, transparent 65%)`,
          ].join(", "),
        }}
      />

      {/* Organic 540x540 Poisson-Scattered Medical Line-Art Pattern Tile */}
      <div className="medical-doodle-pattern absolute inset-0" />
    </div>
  );
}
