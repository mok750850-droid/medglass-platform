"use client";

import React, { useCallback, useEffect, useRef } from "react";

interface LiquidCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accentRgb?: string;
  accentRim?: boolean;
  children: React.ReactNode;
}

/**
 * 60fps Reading Liquid Glass card with requestAnimationFrame-throttled DOM-level
 * cursor-tracking specular rim highlight (--mx, --my, --sheen-opacity).
 * Zero React state updates on pointermove.
 */
export function LiquidCard({
  accentRgb,
  accentRim = false,
  className = "",
  style,
  onPointerMove,
  onPointerLeave,
  children,
  ...rest
}: LiquidCardProps) {
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== "mouse") {
        onPointerMove?.(event);
        return;
      }
      const target = event.currentTarget;
      const clientX = event.clientX;
      const clientY = event.clientY;

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        const rect = target.getBoundingClientRect();
        target.style.setProperty("--mx", `${(clientX - rect.left).toFixed(1)}px`);
        target.style.setProperty("--my", `${(clientY - rect.top).toFixed(1)}px`);
        target.style.setProperty("--sheen-opacity", "1");
        rafRef.current = null;
      });

      onPointerMove?.(event);
    },
    [onPointerMove]
  );

  const handlePointerLeave = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const target = event.currentTarget;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      target.style.setProperty("--sheen-opacity", "0");
      onPointerLeave?.(event);
    },
    [onPointerLeave]
  );

  const mergedStyle = {
    ...(accentRgb ? { "--accent-rgb": accentRgb } : {}),
    ...style,
  } as React.CSSProperties;

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={mergedStyle}
      className={`liquid-card ${accentRim ? "liquid-card-accent" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
