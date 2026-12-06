export interface AntiSkipInput {
  currentSec: number;
  maxWatchedSec: number;
  startSec: number;
  endSec: number;
  isPlaying: boolean;
  /** Allowed forward drift buffer (seconds) for normal playback ticks & 1.5x speed */
  toleranceSec?: number;
}

export interface AntiSkipEvaluation {
  violationDetected: boolean;
  clampToSec: number | null;
  nextMaxWatchedSec: number;
  watchPct: number;
  segmentCompleted: boolean;
}

/**
 * Pure, testable strict anti-skip-forward engine:
 * - Rewinding anywhere within [startSec, maxWatchedSec] is ALWAYS allowed.
 * - Jumping forward past maxWatchedSec + toleranceSec is immediately flagged & snapped back.
 * - Advances maxWatchedSec only during legitimate playback within the chapter segment.
 */
export function evaluateAntiSkipTick(input: AntiSkipInput): AntiSkipEvaluation {
  const tolerance = input.toleranceSec ?? 2.2;
  const safeStart = Math.max(0, input.startSec);
  const safeEnd = Math.max(safeStart + 1, input.endSec);
  const baselineMax = Math.max(safeStart, Math.min(safeEnd, input.maxWatchedSec));
  const current = input.currentSec;

  // 1. User tried to skip forward beyond what they have actually watched
  if (current > baselineMax + tolerance) {
    const watchPct = computeSegmentWatchPct(safeStart, safeEnd, baselineMax);
    return {
      violationDetected: true,
      clampToSec: baselineMax,
      nextMaxWatchedSec: baselineMax,
      watchPct,
      segmentCompleted: watchPct >= 95,
    };
  }

  // 2. If user is before chapter startSec, snap gently to chapter startSec
  if (current < safeStart - 0.5) {
    const watchPct = computeSegmentWatchPct(safeStart, safeEnd, baselineMax);
    return {
      violationDetected: false,
      clampToSec: safeStart,
      nextMaxWatchedSec: baselineMax,
      watchPct,
      segmentCompleted: watchPct >= 95,
    };
  }

  // 3. Normal legitimate forward progression while playing
  let nextMax = baselineMax;
  if (input.isPlaying && current > baselineMax && current <= baselineMax + tolerance) {
    nextMax = Math.min(safeEnd, current);
  }

  const watchPct = computeSegmentWatchPct(safeStart, safeEnd, nextMax);
  return {
    violationDetected: false,
    clampToSec: null,
    nextMaxWatchedSec: nextMax,
    watchPct,
    segmentCompleted: watchPct >= 95,
  };
}

export function computeSegmentWatchPct(
  startSec: number,
  endSec: number,
  maxWatchedSec: number
): number {
  const duration = Math.max(1, endSec - startSec);
  const watched = Math.max(0, Math.min(duration, maxWatchedSec - startSec));
  return Math.min(100, Math.round((watched / duration) * 100));
}

export function canSeekToTime(targetSec: number, startSec: number, maxWatchedSec: number): boolean {
  return targetSec >= startSec && targetSec <= Math.max(startSec, maxWatchedSec);
}
