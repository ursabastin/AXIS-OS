import React from "react";
import { cn } from "@/lib/utils";

interface AxisLogoProps {
  size?: "sm" | "md" | "lg";
  withTile?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-8 w-8", img: "h-6 w-6" },
  md: { box: "h-9 w-9", img: "h-7 w-7" },
  lg: { box: "h-12 w-12", img: "h-9 w-9" },
};

/**
 * Standalone AxisOS brand mark extracted directly from the user's organic charcoal ring logo.
 * Rendered cleanly on an off-white surface (never using the raw parchment backdrop).
 */
export function AxisLogo({ size = "md", withTile = true, className }: AxisLogoProps) {
  const dims = SIZE_MAP[size];
  if (!withTile) {
    return (
      <img
        src="./axis-logo-mark.png"
        alt="AxisOS"
        className={cn(dims.img, "object-contain select-none", className)}
      />
    );
  }
  return (
    <div
      className={cn(
        dims.box,
        "flex shrink-0 items-center justify-center rounded-control border border-border bg-canvas shadow-sm",
        className
      )}
    >
      <img
        src="./axis-logo-mark.png"
        alt="AxisOS"
        className={cn(dims.img, "object-contain select-none")}
      />
    </div>
  );
}
