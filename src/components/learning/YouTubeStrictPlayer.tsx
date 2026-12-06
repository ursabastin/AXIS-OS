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
  endSec: number;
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

  const initialMaxRef = useRef(Math.max(startSec, Math.min(endSec, initialMaxWatchedSec)));
  const maxWatchedRef = useRef<number>(initialMaxRef.current);
  const lastSyncedRef = useRef<number>(initialMaxRef.current);

  const [ready, setReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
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

  // Keep high-water mark in sync if Firestore hydrates higher progress without resetting playback
  useEffect(() => {
    const clamped = Math.max(startSec, Math.min(endSec, initialMaxWatchedSec));
    if (clamped > maxWatchedRef.current) {
      maxWatchedRef.current = clamped;
      lastSyncedRef.current = clamped;
      setMaxWatchedSec(clamped);
    }
  }, [initialMaxWatchedSec, startSec, endSec]);

  // Mount YouTube IFrame Player API strictly once per (moduleId, videoId, startSec, endSec)
  useEffect(() => {
    let cancelled = false;
    const container = hostContainerRef.current;
    if (!container) return;

    const baseline = Math.max(startSec, Math.min(endSec, initialMaxWatchedSec));
    maxWatchedRef.current = baseline;
    lastSyncedRef.current = baseline;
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

    const resumeAt = Math.max(startSec, Math.min(endSec - 2, baseline));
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
          disablekb: 1, // Disable arrow-key forward jump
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
              setReady(true);
            },
            onStateChange: (e) => {
              if (cancelled) return;
              const playing = e.data === YT.PlayerState.PLAYING;
              setIsPlaying(playing);

              if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
                const pct = computeSegmentWatchPct(startSec, endSec, maxWatchedRef.current);
                onProgressSyncRef.current(maxWatchedRef.current, pct, pct >= 95);
                lastSyncedRef.current = maxWatchedRef.current;
              }
            },
            onError: (e) => {
              if (cancelled) return;
              if (e.data === 101 || e.data === 150) {
                setEmbedError(
                  "This video's creator disabled embedding (YouTube Error 101/150). Paste another YouTube tutorial URL below to replace it."
                );
              } else {
                setEmbedError(
                  `YouTube player reported error code ${e.data}. Check your connection or swap the video URL below.`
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
      const pct = computeSegmentWatchPct(startSec, endSec, maxWatchedRef.current);
      if (maxWatchedRef.current > lastSyncedRef.current) {
        onProgressSyncRef.current(maxWatchedRef.current, pct, pct >= 95);
      }
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore teardown race
      }
      playerRef.current = null;
    };
    // Intentionally exclude onProgressSync & initialMaxWatchedSec so Firestore updates never destroy YT.Player
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId, videoId, startSec, endSec]);

  // 250ms Strict Anti-Skip-Forward Watchdog Loop
  useEffect(() => {
    if (!ready) return;
    let tickCounter = 0;

    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;

      const cur = player.getCurrentTime();
      const state = player.getPlayerState();
      const playing = state === 1; // YT.PlayerState.PLAYING

      const evaluation = evaluateAntiSkipTick({
        currentSec: cur,
        maxWatchedSec: maxWatchedRef.current,
        startSec,
        endSec,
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

      // Auto-pause at chapter end & trigger completion sync
      if (playing && cur >= endSec - 0.5) {
        player.pauseVideo();
        maxWatchedRef.current = endSec;
        setMaxWatchedSec(endSec);
        onProgressSyncRef.current(endSec, 100, true);
        lastSyncedRef.current = endSec;
        showNotice("Chapter completed! Hands-on verification task is now unlocked.");
        return;
      }

      // Sync progress to Firestore every ~8 seconds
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
  }, [ready, startSec, endSec, showNotice]);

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
    if (!player || !ready) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetSec = startSec + ratio * Math.max(1, endSec - startSec);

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

  const segDuration = Math.max(1, endSec - startSec);
  const currentPct = Math.max(0, Math.min(100, ((currentSec - startSec) / segDuration) * 100));
  const watchedPct = computeSegmentWatchPct(startSec, endSec, maxWatchedSec);

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      {/* 16:9 Embedded YouTube Frame — direct click plays natively with controls=0 + 250ms anti-skip watchdog */}
      <div className="relative aspect-video w-full bg-gray-950">
        <div ref={hostContainerRef} className="h-full w-full" />

        {/* Anti-Skip Lock Toast */}
        {toast ? (
          <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-control border border-border bg-surface/95 px-3 py-1.5 text-xs font-semibold text-ink-primary shadow-modal">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-accent-learn" />
              {toast}
            </span>
          </div>
        ) : null}

        {/* Embed Error Recovery Banner */}
        {embedError ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-surface p-6 text-center">
            <AlertCircle className="h-8 w-8 text-accent-danger" />
            <p className="mt-2 max-w-md text-sm font-medium text-ink-primary">{embedError}</p>
          </div>
        ) : null}
      </div>

      {/* Custom Strict Anti-Skip Control Bar */}
      <div className="space-y-2.5 border-t border-border bg-surface p-3.5">
        <div
          role="slider"
          aria-label="Lesson progress (rewind only)"
          aria-valuemin={startSec}
          aria-valuemax={endSec}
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
              className="inline-flex items-center gap-1.5 rounded-control bg-accent-learn px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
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
              {formatSeconds(currentSec)} / {formatSeconds(endSec)}{" "}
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
