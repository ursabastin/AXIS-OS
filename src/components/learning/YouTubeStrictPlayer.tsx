import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  AlertCircle,
  BookmarkPlus,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  RectangleHorizontal,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { evaluateAntiSkipTick, canSeekToTime, computeSegmentWatchPct } from "@/lib/logic/anti-skip";
import { cn, formatSeconds } from "@/lib/utils";

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  getPlaybackRate?: () => number;
  setPlaybackRate: (rate: number) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement,
    options: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
    axisAndroid?: {
      setOrientation?: (mode: "landscape" | "portrait" | "auto") => void;
      setImmersive?: (enabled: boolean) => void;
    };
  }
}

export type VideoWindowMode = "minimized" | "normal" | "expanded" | "maximized";

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser only"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        reject(new Error("YouTube IFrame API failed to initialize."));
      }
    };

    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => reject(new Error("Failed to load YouTube IFrame API script."));
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

interface YouTubeStrictPlayerProps {
  moduleId: string;
  videoId: string;
  lessonCode?: string;
  lessonTitle?: string;
  startSec: number;
  /** null = full real YouTube video length resolved dynamically via player.getDuration() */
  endSec: number | null;
  initialMaxWatchedSec: number;
  isMobile?: boolean;
  windowMode?: VideoWindowMode;
  onWindowModeChange?: (mode: VideoWindowMode) => void;
  onProgressSync: (maxWatchedSec: number, watchPct: number, segmentCompleted: boolean) => void;
  onPinNoteAtTimestamp: (timestampSec: number) => void;
}

export function YouTubeStrictPlayer({
  moduleId,
  videoId,
  lessonCode,
  lessonTitle,
  startSec,
  endSec,
  initialMaxWatchedSec,
  isMobile = false,
  windowMode: controlledMode,
  onWindowModeChange,
  onProgressSync,
  onPinNoteAtTimestamp,
}: YouTubeStrictPlayerProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const hostContainerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const onProgressSyncRef = useRef(onProgressSync);
  onProgressSyncRef.current = onProgressSync;

  const [internalMode, setInternalMode] = useState<VideoWindowMode>("normal");
  const [mobileLandscape, setMobileLandscape] = useState(false);
  const windowMode = controlledMode ?? internalMode;

  const setWindowMode = useCallback(
    (next: VideoWindowMode) => {
      if (onWindowModeChange) onWindowModeChange(next);
      else setInternalMode(next);
    },
    [onWindowModeChange]
  );

  const initialMaxRef = useRef(Math.max(startSec, initialMaxWatchedSec));
  const maxWatchedRef = useRef<number>(initialMaxRef.current);
  const lastSyncedRef = useRef<number>(initialMaxRef.current);
  const effectiveEndRef = useRef<number>(endSec ?? 0);

  const [ready, setReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [realDurationSec, setRealDurationSec] = useState<number>(endSec ?? 0);
  const [currentSec, setCurrentSec] = useState<number>(initialMaxRef.current);
  const [maxWatchedSec, setMaxWatchedSec] = useState<number>(initialMaxRef.current);
  const [toast, setToast] = useState<string | null>(null);
  const [embedError, setEmbedError] = useState<string | null>(null);

  const showNotice = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const resolveEffectiveEnd = useCallback(
    (playerDuration: number): number => {
      if (playerDuration > 0) {
        return endSec !== null ? Math.min(endSec, playerDuration) : playerDuration;
      }
      return endSec ?? 0;
    },
    [endSec]
  );

  const exitNativeFullscreenIfActive = useCallback(() => {
    if (typeof document !== "undefined" && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {
        // Ignore fullscreen exit errors
      });
    }
    window.axisAndroid?.setImmersive?.(false);
  }, []);

  const handleToggleMinimize = () => {
    exitNativeFullscreenIfActive();
    if (mobileLandscape) {
      setMobileLandscape(false);
      window.axisAndroid?.setOrientation?.("auto");
    }
    setWindowMode(windowMode === "minimized" ? "normal" : "minimized");
  };

  const handleToggleExpand = () => {
    exitNativeFullscreenIfActive();
    setWindowMode(windowMode === "expanded" ? "normal" : "expanded");
  };

  const handleToggleMaximize = () => {
    if (windowMode === "maximized") {
      exitNativeFullscreenIfActive();
      if (mobileLandscape) {
        setMobileLandscape(false);
        window.axisAndroid?.setOrientation?.("auto");
      }
      setWindowMode("normal");
      return;
    }
    setWindowMode("maximized");
    window.axisAndroid?.setImmersive?.(true);
    if (!window.axisAndroid && wrapperRef.current?.requestFullscreen) {
      void wrapperRef.current.requestFullscreen().catch(() => {
        // Fallback to fixed inset-0 full-window overlay cleanly
      });
    }
  };

  const handleToggleMobileOrientation = () => {
    const nextLandscape = !mobileLandscape;
    setMobileLandscape(nextLandscape);
    if (window.axisAndroid?.setOrientation) {
      window.axisAndroid.setOrientation(nextLandscape ? "landscape" : "portrait");
      if (nextLandscape && windowMode !== "maximized") {
        setWindowMode("maximized");
        window.axisAndroid.setImmersive?.(true);
      }
      return;
    }
    // Browser Screen Orientation API fallback
    const orientationApi = screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
      unlock?: () => void;
    };
    if (nextLandscape && orientationApi?.lock) {
      void orientationApi.lock("landscape").catch(() => {
        showNotice("Rotate your phone sideways to view horizontally.");
      });
    } else if (!nextLandscape && orientationApi?.unlock) {
      orientationApi.unlock();
    }
  };

  // Sync Escape key & browser fullscreen exit cleanly back to normal mode
  useEffect(() => {
    if (windowMode !== "maximized") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        exitNativeFullscreenIfActive();
        setWindowMode("normal");
      }
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && !window.axisAndroid && windowMode === "maximized") {
        setWindowMode("normal");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, [windowMode, setWindowMode, exitNativeFullscreenIfActive]);

  // Lock background page scroll while Maximized
  useEffect(() => {
    if (windowMode !== "maximized") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      window.axisAndroid?.setImmersive?.(false);
    };
  }, [windowMode]);

  // Reset Android orientation safely on unmount
  useEffect(() => {
    return () => {
      window.axisAndroid?.setImmersive?.(false);
      window.axisAndroid?.setOrientation?.("auto");
    };
  }, []);

  // Sync higher Firestore progress without tearing down YT.Player
  useEffect(() => {
    const cap = effectiveEndRef.current > 0 ? effectiveEndRef.current : Infinity;
    const clamped = Math.max(startSec, Math.min(cap, initialMaxWatchedSec));
    if (clamped > maxWatchedRef.current) {
      maxWatchedRef.current = clamped;
      lastSyncedRef.current = clamped;
      setMaxWatchedSec(clamped);
    }
  }, [initialMaxWatchedSec, startSec]);

  // Mount YouTube IFrame Player API strictly once per (moduleId, videoId, startSec, endSec)
  useEffect(() => {
    let cancelled = false;
    const container = hostContainerRef.current;
    if (!container) return;

    const baseline = Math.max(startSec, initialMaxWatchedSec);
    maxWatchedRef.current = baseline;
    lastSyncedRef.current = baseline;
    effectiveEndRef.current = endSec ?? 0;
    setRealDurationSec(endSec ?? 0);
    setMaxWatchedSec(baseline);
    setCurrentSec(baseline);
    setReady(false);
    setIsPlaying(false);
    setEmbedError(null);

    container.innerHTML = "";
    const mountNode = document.createElement("div");
    mountNode.style.width = "100%";
    mountNode.style.height = "100%";
    container.appendChild(mountNode);

    const resumeAt = Math.max(startSec, baseline);
    const originParam =
      window.location.origin && window.location.origin.startsWith("http")
        ? window.location.origin
        : undefined;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;
        const playerVars: Record<string, string | number> = {
          autoplay: 0,
          controls: 0, // Strict anti-skip: hide YouTube's scrub bar & controls
          disablekb: 1, // Disable keyboard forward jumping & speed shortcuts
          modestbranding: 1,
          rel: 0,
          fs: 0,
          playsinline: 1,
          iv_load_policy: 3,
          enablejsapi: 1,
          start: Math.floor(resumeAt),
        };
        if (originParam) {
          playerVars.origin = originParam;
        }

        const player = new YT.Player(mountNode, {
          videoId,
          width: "100%",
          height: "100%",
          host: "https://www.youtube.com",
          playerVars,
          events: {
            onReady: (e) => {
              if (cancelled) return;
              playerRef.current = e.target;
              e.target.setPlaybackRate(1);
              const iframe = container.querySelector("iframe");
              if (iframe) {
                iframe.setAttribute(
                  "allow",
                  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                );
                iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
                iframe.style.pointerEvents = "none";
              }
              const dur = e.target.getDuration?.() ?? 0;
              const resolved = resolveEffectiveEnd(dur);
              if (resolved > 0) {
                effectiveEndRef.current = resolved;
                setRealDurationSec(resolved);
              }
              setReady(true);
            },
            onStateChange: (e) => {
              if (cancelled) return;
              const playing = e.data === YT.PlayerState.PLAYING;
              setIsPlaying(playing);
              if (playing) {
                e.target.setPlaybackRate(1);
              }

              const dur = e.target.getDuration?.() ?? 0;
              const resolved = resolveEffectiveEnd(dur);
              if (resolved > 0 && resolved !== effectiveEndRef.current) {
                effectiveEndRef.current = resolved;
                setRealDurationSec(resolved);
              }

              if (e.data === YT.PlayerState.ENDED && effectiveEndRef.current > 0) {
                maxWatchedRef.current = effectiveEndRef.current;
                setMaxWatchedSec(effectiveEndRef.current);
                onProgressSyncRef.current(effectiveEndRef.current, 100, true);
                lastSyncedRef.current = effectiveEndRef.current;
                showNotice("Full lesson completed! Hands-on verification task is now unlocked.");
              } else if (e.data === YT.PlayerState.PAUSED && effectiveEndRef.current > 0) {
                const pct = computeSegmentWatchPct(
                  startSec,
                  effectiveEndRef.current,
                  maxWatchedRef.current
                );
                onProgressSyncRef.current(maxWatchedRef.current, pct, pct >= 95);
                lastSyncedRef.current = maxWatchedRef.current;
              }
            },
            onError: (e) => {
              if (cancelled) return;
              if (e.data === 101 || e.data === 150) {
                setEmbedError(
                  "This video's creator disabled third-party embedding (YouTube Error 101/150). Paste another YouTube tutorial URL below to replace it instantly."
                );
              } else {
                setEmbedError(
                  `YouTube player reported error code ${e.data}. Check your internet connection or load another YouTube URL below.`
                );
              }
            },
          },
        });

        playerRef.current = player;
      })
      .catch((err) => {
        if (!cancelled) {
          setEmbedError(err instanceof Error ? err.message : "Could not load YouTube player.");
        }
      });

    return () => {
      cancelled = true;
      if (effectiveEndRef.current > 0 && maxWatchedRef.current > lastSyncedRef.current) {
        const pct = computeSegmentWatchPct(
          startSec,
          effectiveEndRef.current,
          maxWatchedRef.current
        );
        onProgressSyncRef.current(maxWatchedRef.current, pct, pct >= 95);
      }
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore teardown race
      }
      playerRef.current = null;
    };
    // Intentionally exclude onProgressSync & initialMaxWatchedSec so Firestore updates never reset playback
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId, videoId, startSec, endSec]);

  // 250ms Strict Anti-Skip & Strict 1x Speed-Lock Watchdog Loop
  useEffect(() => {
    if (!ready) return;
    let tickCounter = 0;

    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;

      // Hard-lock playback rate strictly to 1x (zero fast-forward speed hacks)
      if (player.getPlaybackRate && player.getPlaybackRate() !== 1) {
        player.setPlaybackRate(1);
        showNotice("Playback speed is locked to 1x for genuine mastery.");
      }

      const dur = player.getDuration?.() ?? 0;
      const resolvedEnd = resolveEffectiveEnd(dur);
      if (resolvedEnd > 0 && resolvedEnd !== effectiveEndRef.current) {
        effectiveEndRef.current = resolvedEnd;
        setRealDurationSec(resolvedEnd);
      }

      const activeEnd = effectiveEndRef.current;
      const cur = player.getCurrentTime?.() ?? 0;
      const state = player.getPlayerState?.() ?? -1;
      const playing = state === 1;

      if (activeEnd <= startSec) {
        setCurrentSec(cur);
        return;
      }

      const evaluation = evaluateAntiSkipTick({
        currentSec: cur,
        maxWatchedSec: maxWatchedRef.current,
        startSec,
        endSec: activeEnd,
        isPlaying: playing,
      });

      if (evaluation.violationDetected && evaluation.clampToSec !== null) {
        player.seekTo(evaluation.clampToSec, true);
        setCurrentSec(evaluation.clampToSec);
        showNotice("Forward skipping is locked — you can rewind anytime.");
        return;
      }

      if (evaluation.clampToSec !== null) {
        player.seekTo(evaluation.clampToSec, true);
        setCurrentSec(evaluation.clampToSec);
        return;
      }

      setCurrentSec(cur);

      if (evaluation.nextMaxWatchedSec > maxWatchedRef.current) {
        maxWatchedRef.current = evaluation.nextMaxWatchedSec;
        setMaxWatchedSec(evaluation.nextMaxWatchedSec);
      }

      if (endSec !== null && playing && cur >= activeEnd - 0.5) {
        player.pauseVideo();
        maxWatchedRef.current = activeEnd;
        setMaxWatchedSec(activeEnd);
        onProgressSyncRef.current(activeEnd, 100, true);
        lastSyncedRef.current = activeEnd;
        showNotice("Chapter completed! Hands-on verification task is now unlocked.");
        return;
      }

      tickCounter += 1;
      if (tickCounter % 32 === 0 && maxWatchedRef.current > lastSyncedRef.current + 1) {
        onProgressSyncRef.current(
          maxWatchedRef.current,
          evaluation.watchPct,
          evaluation.segmentCompleted
        );
        lastSyncedRef.current = maxWatchedRef.current;
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [ready, startSec, endSec, resolveEffectiveEnd, showNotice]);

  const togglePlay = () => {
    const player = playerRef.current;
    if (!player || !ready || embedError) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
      player.setPlaybackRate(1);
      player.playVideo();
    }
  };

  const rewindBy = (seconds: number) => {
    const player = playerRef.current;
    if (!player || !ready) return;
    const target = Math.max(startSec, currentSec - seconds);
    player.seekTo(target, true);
    setCurrentSec(target);
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const player = playerRef.current;
    const activeEnd = effectiveEndRef.current;
    if (!player || !ready || activeEnd <= startSec) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetSec = startSec + ratio * Math.max(1, activeEnd - startSec);

    if (!canSeekToTime(targetSec, startSec, maxWatchedRef.current)) {
      showNotice("Forward skipping is locked — finish watching to unlock ahead.");
      return;
    }

    player.seekTo(targetSec, true);
    setCurrentSec(targetSec);
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (!player || !ready) return;
    if (muted) {
      player.unMute();
      setMuted(false);
    } else {
      player.mute();
      setMuted(true);
    }
  };

  const handlePinNote = () => {
    if (windowMode === "maximized") {
      exitNativeFullscreenIfActive();
      if (mobileLandscape) {
        setMobileLandscape(false);
        window.axisAndroid?.setOrientation?.("auto");
      }
      setWindowMode("normal");
    }
    onPinNoteAtTimestamp(Math.floor(currentSec));
  };

  const hasDuration = realDurationSec > startSec;
  const segDuration = hasDuration ? Math.max(1, realDurationSec - startSec) : 1;
  const currentPct = hasDuration
    ? Math.max(0, Math.min(100, ((currentSec - startSec) / segDuration) * 100))
    : 0;
  const watchedPct = hasDuration
    ? computeSegmentWatchPct(startSec, realDurationSec, maxWatchedSec)
    : 0;

  const isMaximized = windowMode === "maximized";
  const isMinimized = windowMode === "minimized";
  const isExpanded = windowMode === "expanded";
  const showRotateButton = isMobile || Boolean(typeof window !== "undefined" && window.axisAndroid);

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "overflow-hidden transition-all",
        isMaximized
          ? "fixed inset-0 z-50 flex flex-col bg-[#111110] text-white"
          : "rounded-card border border-border bg-surface shadow-card"
      )}
    >
      {/* Slim, Quiet Top Title & Window Control Bar (Min / Expand / Rotate / Max) */}
      <div
        className={cn(
          "flex h-9 shrink-0 items-center justify-between gap-2 px-3",
          isMaximized
            ? "border-b border-white/10 bg-[#141412]/95 text-white/80"
            : "border-b border-border bg-surface text-ink-secondary"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {lessonCode ? (
            <span
              className={cn(
                "shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                isMaximized ? "bg-white/10 text-white/85" : "bg-surface-subtle text-ink-primary"
              )}
            >
              {lessonCode}
            </span>
          ) : null}
          <span
            className={cn(
              "truncate text-xs font-medium",
              isMaximized ? "text-white/80" : "text-ink-primary"
            )}
          >
            {lessonTitle || "Lesson Video"}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {showRotateButton ? (
            <button
              type="button"
              onClick={handleToggleMobileOrientation}
              title={mobileLandscape ? "Switch to vertical (Portrait)" : "Rotate horizontal (Landscape)"}
              aria-label="Toggle horizontal or vertical orientation"
              className={cn(
                "inline-flex items-center gap-1 rounded-control px-2 py-1 text-[11px] font-medium transition",
                isMaximized
                  ? mobileLandscape
                    ? "bg-white/20 text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                  : mobileLandscape
                    ? "bg-ink-primary text-white"
                    : "text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
              )}
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{mobileLandscape ? "Vert" : "Horiz"}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleToggleMinimize}
            title={isMinimized ? "Restore video" : "Minimize video card"}
            aria-label={isMinimized ? "Restore video" : "Minimize video card"}
            className={cn(
              "inline-flex items-center gap-1 rounded-control px-2 py-1 text-[11px] font-medium transition",
              isMaximized
                ? "text-white/70 hover:bg-white/10 hover:text-white"
                : isMinimized
                  ? "bg-ink-primary text-white"
                  : "text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
            )}
          >
            <Minus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isMinimized ? "Restore" : "Min"}</span>
          </button>

          {!isMobile ? (
            <button
              type="button"
              onClick={handleToggleExpand}
              title={isExpanded ? "Standard width" : "Expand video wide"}
              aria-label={isExpanded ? "Standard width" : "Expand video wide"}
              className={cn(
                "inline-flex items-center gap-1 rounded-control px-2 py-1 text-[11px] font-medium transition",
                isMaximized
                  ? "text-white/70 hover:bg-white/10 hover:text-white"
                  : isExpanded
                    ? "bg-ink-primary text-white"
                    : "text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
              )}
            >
              <RectangleHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isExpanded ? "Normal" : "Expand"}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleToggleMaximize}
            title={isMaximized ? "Exit full-screen focus (Esc)" : "Maximize full-screen focus"}
            aria-label={isMaximized ? "Exit full-screen focus" : "Maximize full-screen focus"}
            className={cn(
              "inline-flex items-center gap-1 rounded-control px-2 py-1 text-[11px] font-medium transition",
              isMaximized
                ? "bg-white/15 text-white hover:bg-white/25"
                : "text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
            )}
          >
            {isMaximized ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{isMaximized ? "Exit" : "Max"}</span>
          </button>
        </div>
      </div>

      {/* Persistent Video Canvas — NEVER unmounted on mode switch; blocks YouTube Share/Logo chrome */}
      <div
        className={cn(
          "relative w-full select-none overflow-hidden bg-black",
          isMinimized
            ? "pointer-events-none h-0 opacity-0"
            : isMaximized
              ? "min-h-0 flex-1"
              : "aspect-video"
        )}
      >
        {/* Iframe itself is non-interactive so hovering/tapping NEVER summons Share or YouTube buttons */}
        <div ref={hostContainerRef} className="pointer-events-none h-full w-full" />

        {/* Full-canvas AxisOS click/tap shield to toggle Play/Pause cleanly */}
        {!isMinimized && !embedError ? (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause lesson" : "Play lesson"}
            className={cn(
              "absolute inset-0 z-10 flex flex-col items-center justify-center transition-opacity",
              isPlaying
                ? "bg-transparent opacity-0"
                : "bg-[#141412]/88 text-white opacity-100 backdrop-blur-[2px]"
            )}
          >
            {!isPlaying ? (
              <div className="flex flex-col items-center gap-2.5 px-4 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-ink-primary shadow-modal transition hover:scale-105">
                  <Play className="ml-0.5 h-6 w-6 fill-current" />
                </span>
                <span className="max-w-md text-xs font-medium text-white/80">
                  {ready ? (lessonTitle || "Tap to play lesson") : "Loading lesson..."}
                </span>
              </div>
            ) : null}
          </button>
        ) : null}

        {toast && !isMinimized ? (
          <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-control border border-border bg-surface/95 px-3 py-1.5 text-xs font-semibold text-ink-primary shadow-modal">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-accent-learn" />
              {toast}
            </span>
          </div>
        ) : null}

        {embedError && !isMinimized ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-surface p-6 text-center">
            <AlertCircle className="h-8 w-8 text-accent-danger" />
            <p className="mt-2 max-w-md text-sm font-medium text-ink-primary">{embedError}</p>
          </div>
        ) : null}
      </div>

      {/* Bottom Anti-Skip Tracking & Controls (Strict 1x — No Speed Button, No Share/YT Buttons) */}
      <div
        className={cn(
          "shrink-0 space-y-2 px-3 py-2.5",
          isMaximized
            ? "border-t border-white/10 bg-[#141412]/95"
            : "border-t border-border bg-surface"
        )}
      >
        <div
          role="slider"
          aria-label="Lesson progress (rewind only)"
          aria-valuemin={startSec}
          aria-valuemax={Math.max(startSec + 1, realDurationSec)}
          aria-valuenow={Math.floor(currentSec)}
          tabIndex={0}
          onClick={handleTimelineClick}
          className={cn(
            "group relative h-2.5 w-full cursor-pointer overflow-hidden rounded-control",
            isMaximized ? "bg-white/15" : "bg-surface-subtle"
          )}
        >
          <div
            className={cn(
              "absolute inset-y-0 left-0 transition-all",
              isMaximized ? "bg-indigo-400/40" : "bg-indigo-200"
            )}
            style={{ width: `${watchedPct}%` }}
          />
          <div
            className="absolute inset-y-0 left-0 bg-accent-learn transition-all"
            style={{ width: `${currentPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!ready || Boolean(embedError)}
              onClick={togglePlay}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-control px-3 py-1.5 text-xs font-semibold disabled:opacity-50",
                isMaximized
                  ? "bg-white text-ink-primary hover:bg-white/90"
                  : "bg-ink-primary text-white hover:bg-stone-800"
              )}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? "Pause" : "Play"}
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={() => rewindBy(10)}
              className={cn(
                "inline-flex items-center gap-1 rounded-control border px-2 py-1.5 text-xs font-medium disabled:opacity-50",
                isMaximized
                  ? "border-white/15 bg-white/5 text-white/90 hover:bg-white/15"
                  : "border-border-strong bg-canvas text-ink-primary hover:bg-surface-subtle"
              )}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              -10s
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={() => rewindBy(30)}
              className={cn(
                "hidden items-center gap-1 rounded-control border px-2 py-1.5 text-xs font-medium disabled:opacity-50 sm:inline-flex",
                isMaximized
                  ? "border-white/15 bg-white/5 text-white/90 hover:bg-white/15"
                  : "border-border-strong bg-canvas text-ink-primary hover:bg-surface-subtle"
              )}
            >
              -30s
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={toggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              className={cn(
                "rounded-control border p-1.5",
                isMaximized
                  ? "border-white/15 bg-white/5 text-white/80 hover:bg-white/15"
                  : "border-border-strong bg-canvas text-ink-secondary hover:bg-surface-subtle"
              )}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={cn(
                "font-mono text-[11px] sm:text-xs",
                isMaximized ? "text-white/75" : "text-ink-secondary"
              )}
            >
              {formatSeconds(currentSec)} /{" "}
              {hasDuration ? formatSeconds(realDurationSec) : "Full"}{" "}
              <strong className={isMaximized ? "text-indigo-300" : "text-accent-learn"}>
                ({watchedPct}%)
              </strong>
            </span>

            <button
              type="button"
              onClick={handlePinNote}
              className={cn(
                "inline-flex items-center gap-1 rounded-control border px-2 py-1.5 text-xs font-semibold",
                isMaximized
                  ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                  : "border-border-strong bg-surface text-ink-primary hover:bg-surface-subtle"
              )}
            >
              <BookmarkPlus
                className={cn("h-3.5 w-3.5", isMaximized ? "text-indigo-300" : "text-accent-learn")}
              />
              <span className="hidden sm:inline">Pin Note</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
