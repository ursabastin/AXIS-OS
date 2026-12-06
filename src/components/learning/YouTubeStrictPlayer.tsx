import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  AlertCircle,
  BookmarkPlus,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { evaluateAntiSkipTick, canSeekToTime, computeSegmentWatchPct } from "@/lib/logic/anti-skip";
import { formatSeconds } from "@/lib/utils";

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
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
  }
}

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
  startSec: number;
  /** null = full real YouTube video length resolved dynamically via player.getDuration() */
  endSec: number | null;
  initialMaxWatchedSec: number;
  onProgressSync: (maxWatchedSec: number, watchPct: number, segmentCompleted: boolean) => void;
  onPinNoteAtTimestamp: (timestampSec: number) => void;
}

export function YouTubeStrictPlayer({
  moduleId,
  videoId,
  startSec,
  endSec,
  initialMaxWatchedSec,
  onProgressSync,
  onPinNoteAtTimestamp,
}: YouTubeStrictPlayerProps) {
  const hostContainerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const onProgressSyncRef = useRef(onProgressSync);
  onProgressSyncRef.current = onProgressSync;

  const initialMaxRef = useRef(Math.max(startSec, initialMaxWatchedSec));
  const maxWatchedRef = useRef<number>(initialMaxRef.current);
  const lastSyncedRef = useRef<number>(initialMaxRef.current);
  const effectiveEndRef = useRef<number>(endSec ?? 0);

  const [ready, setReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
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
          controls: 0, // Strict anti-skip: hide YouTube's scrub bar
          disablekb: 1, // Disable keyboard forward jumping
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
              const iframe = container.querySelector("iframe");
              if (iframe) {
                iframe.setAttribute(
                  "allow",
                  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                );
                iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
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

  // 250ms Strict Anti-Skip-Forward Watchdog Loop against REAL video duration
  useEffect(() => {
    if (!ready) return;
    let tickCounter = 0;

    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;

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

      // If explicitly chapter-sliced and reached chapter end, pause cleanly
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
    if (!player || !ready) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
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

  const cycleSpeed = () => {
    const player = playerRef.current;
    if (!player || !ready) return;
    const rates = [1, 1.25, 1.5];
    const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    player.setPlaybackRate(next);
    setPlaybackRate(next);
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

  const hasDuration = realDurationSec > startSec;
  const segDuration = hasDuration ? Math.max(1, realDurationSec - startSec) : 1;
  const currentPct = hasDuration
    ? Math.max(0, Math.min(100, ((currentSec - startSec) / segDuration) * 100))
    : 0;
  const watchedPct = hasDuration
    ? computeSegmentWatchPct(startSec, realDurationSec, maxWatchedSec)
    : 0;

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="relative aspect-video w-full bg-ink-primary">
        <div ref={hostContainerRef} className="h-full w-full" />

        {toast ? (
          <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-control border border-border bg-surface/95 px-3 py-1.5 text-xs font-semibold text-ink-primary shadow-modal">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-accent-learn" />
              {toast}
            </span>
          </div>
        ) : null}

        {embedError ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-surface p-6 text-center">
            <AlertCircle className="h-8 w-8 text-accent-danger" />
            <p className="mt-2 max-w-md text-sm font-medium text-ink-primary">{embedError}</p>
          </div>
        ) : null}
      </div>

      <div className="space-y-2.5 border-t border-border bg-surface p-3.5">
        <div
          role="slider"
          aria-label="Lesson progress (rewind only)"
          aria-valuemin={startSec}
          aria-valuemax={Math.max(startSec + 1, realDurationSec)}
          aria-valuenow={Math.floor(currentSec)}
          tabIndex={0}
          onClick={handleTimelineClick}
          className="group relative h-3 w-full cursor-pointer overflow-hidden rounded-control bg-surface-subtle"
        >
          <div
            className="absolute inset-y-0 left-0 bg-indigo-200 transition-all"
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
              className="inline-flex items-center gap-1.5 rounded-control bg-ink-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? "Pause" : "Play"}
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={() => rewindBy(10)}
              className="inline-flex items-center gap-1 rounded-control border border-border-strong bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-primary hover:bg-surface-subtle disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              -10s
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={() => rewindBy(30)}
              className="hidden items-center gap-1 rounded-control border border-border-strong bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-primary hover:bg-surface-subtle disabled:opacity-50 sm:inline-flex"
            >
              -30s
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={cycleSpeed}
              className="rounded-control border border-border-strong bg-canvas px-2.5 py-1.5 font-mono text-xs font-semibold text-ink-primary hover:bg-surface-subtle disabled:opacity-50"
            >
              {playbackRate}x
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={toggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              className="rounded-control border border-border-strong bg-canvas p-1.5 text-ink-secondary hover:bg-surface-subtle"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-ink-secondary">
              {formatSeconds(currentSec)} /{" "}
              {hasDuration ? formatSeconds(realDurationSec) : "Full Video"}{" "}
              <strong className="text-accent-learn">({watchedPct}%)</strong>
            </span>

            <button
              type="button"
              onClick={() => onPinNoteAtTimestamp(Math.floor(currentSec))}
              className="inline-flex items-center gap-1 rounded-control border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink-primary hover:bg-surface-subtle"
            >
              <BookmarkPlus className="h-3.5 w-3.5 text-accent-learn" />
              Pin Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
