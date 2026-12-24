"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Play } from "lucide-react";

export interface YouTubePlayerHandle {
  seekTo: (seconds: number) => void;
}

interface YouTubePlayerProps {
  youtubeId: string;
  title: string;
  accentHex: string;
  onSeeked?: (seconds: number) => void;
}

export const YouTubePlayer = React.forwardRef<
  YouTubePlayerHandle,
  YouTubePlayerProps
>(function YouTubePlayer({ youtubeId, title, accentHex, onSeeked }, ref) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeReady, setIframeReady] = useState(false);
  const [origin, setOrigin] = useState<string>("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const postPlayerCommand = (func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({
        event: "command",
        func,
        args,
      }),
      "*"
    );
  };

  useImperativeHandle(ref, () => ({
    seekTo(seconds: number) {
      postPlayerCommand("seekTo", [seconds, true]);
      postPlayerCommand("playVideo", []);
      onSeeked?.(seconds);
    },
  }));

  const embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(
    youtubeId
  )}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1${
    origin ? `&origin=${encodeURIComponent(origin)}` : ""
  }`;

  return (
    <div
      className="relative overflow-hidden rounded-[26px] border bg-[#060A14] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)]"
      style={{ borderColor: "rgba(var(--theme-accent-rgb), 0.38)" }}
    >
      {/* Subtle top glass specular hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentHex}99, transparent)`,
        }}
      />

      <div className="relative aspect-video w-full">
        {!iframeReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#070C18] text-slate-300">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10"
              style={{ color: accentHex }}
            >
              <Play className="h-5 w-5 fill-current" />
            </span>
            <span className="text-xs font-medium text-slate-400">
              Loading cinema player...
            </span>
          </div>
        )}

        <iframe
          ref={iframeRef}
          src={embedUrl}
          title={title}
          onLoad={() => setIframeReady(true)}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
});
