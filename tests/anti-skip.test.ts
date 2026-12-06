import { describe, expect, it } from "vitest";
import { canSeekToTime, evaluateAntiSkipTick } from "@/lib/logic/anti-skip";

describe("Strict Anti-Skip-Forward YouTube Watchdog", () => {
  it("allows rewinding freely within watched range", () => {
    expect(canSeekToTime(120, 0, 300)).toBe(true);
    const tick = evaluateAntiSkipTick({
      currentSec: 120,
      maxWatchedSec: 300,
      startSec: 0,
      endSec: 1200,
      isPlaying: true,
    });
    expect(tick.violationDetected).toBe(false);
    expect(tick.clampToSec).toBeNull();
    expect(tick.nextMaxWatchedSec).toBe(300);
  });

  it("immediately clamps forward-skipping past maxWatchedSec + tolerance", () => {
    expect(canSeekToTime(450, 0, 300)).toBe(false);
    const tick = evaluateAntiSkipTick({
      currentSec: 450,
      maxWatchedSec: 300,
      startSec: 0,
      endSec: 1200,
      isPlaying: true,
    });
    expect(tick.violationDetected).toBe(true);
    expect(tick.clampToSec).toBe(300);
    expect(tick.nextMaxWatchedSec).toBe(300);
  });

  it("advances maxWatchedSec during legitimate playback and marks >=95% complete", () => {
    const tick = evaluateAntiSkipTick({
      currentSec: 1145,
      maxWatchedSec: 1144,
      startSec: 0,
      endSec: 1200,
      isPlaying: true,
    });
    expect(tick.violationDetected).toBe(false);
    expect(tick.nextMaxWatchedSec).toBe(1145);
    expect(tick.watchPct).toBe(95);
    expect(tick.segmentCompleted).toBe(true);
  });

  it("handles sliced chapters starting mid-video (e.g., 1200s - 2400s)", () => {
    const tick = evaluateAntiSkipTick({
      currentSec: 1800,
      maxWatchedSec: 1250,
      startSec: 1200,
      endSec: 2400,
      isPlaying: true,
    });
    expect(tick.violationDetected).toBe(true);
    expect(tick.clampToSec).toBe(1250);
  });
});
