"use client";

import React from "react";
import {
  Activity,
  Briefcase,
  CheckSquare,
  FileText,
  Gamepad2,
  LogOut,
  Shield,
} from "lucide-react";
import type { ActiveTab } from "@/types/domain";
import { AxisLogo } from "@/components/brand/AxisLogo";
import { cn } from "@/lib/utils";

interface MobileShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  runningTaskCount: number;
  pendingDailyCount: number;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function MobileShell({
  activeTab,
  onSelectTab,
  runningTaskCount,
  pendingDailyCount,
  onSignOut,
  children,
}: MobileShellProps) {
  const isMoreActive = activeTab === "physical" || activeTab === "notes" || activeTab === "security";

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-canvas pb-20 text-ink-primary">
      {/* Unified Sticky Top Bar (Main Header + Clean More Sub-Nav with Zero Overlap) */}
      <div className="sticky top-0 z-20 w-full border-b border-border bg-surface/95 backdrop-blur-sm">
        <header className="flex items-center justify-between gap-2 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <AxisLogo size="sm" />
            <span className="truncate text-sm font-bold tracking-tight text-ink-primary">
              AxisOS
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-control border border-border bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
              {runningTaskCount} Running
            </span>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="rounded-control p-1.5 text-ink-muted hover:bg-surface-subtle"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {isMoreActive ? (
          <div className="grid grid-cols-3 gap-1.5 border-t border-border bg-canvas/80 px-3 py-2">
            {(
              [
                { id: "physical", label: "Physical", icon: Activity },
                { id: "notes", label: "Notes", icon: FileText },
                { id: "security", label: "Security", icon: Shield },
              ] as const
            ).map((sub) => {
              const Icon = sub.icon;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onSelectTab(sub.id)}
                  className={cn(
                    "flex items-center justify-center gap-1 rounded-control px-2 py-1.5 text-xs font-semibold transition",
                    activeTab === sub.id
                      ? "bg-ink-primary text-white"
                      : "border border-border bg-surface text-ink-secondary"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{sub.label}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Mobile Content Area — Strictly Bounded to Phone Viewport Width */}
      <main className="w-full min-w-0 flex-1 overflow-x-hidden px-3 py-3">{children}</main>

      {/* Bottom 4-Tab Thumb Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-4 border-t border-border bg-surface px-1.5 py-1.5">
        <button
          type="button"
          onClick={() => onSelectTab("today")}
          className={cn(
            "relative flex flex-col items-center gap-0.5 rounded-control py-1.5 text-[11px] font-medium",
            activeTab === "today"
              ? "bg-surface-subtle font-semibold text-ink-primary"
              : "text-ink-muted"
          )}
        >
          <CheckSquare className="h-4 w-4" />
          <span className="truncate">Daily</span>
          {pendingDailyCount > 0 && (
            <span className="absolute right-2.5 top-1 rounded bg-accent-danger px-1 font-mono text-[9px] font-bold text-white">
              {pendingDailyCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("money")}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-control py-1.5 text-[11px] font-medium",
            activeTab === "money"
              ? "bg-accent-money-soft font-semibold text-accent-money"
              : "text-ink-muted"
          )}
        >
          <Briefcase className="h-4 w-4" />
          <span className="truncate">Task Hub</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("learn")}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-control py-1.5 text-[11px] font-medium",
            activeTab === "learn"
              ? "bg-accent-learn-soft font-semibold text-accent-learn"
              : "text-ink-muted"
          )}
        >
          <Gamepad2 className="h-4 w-4" />
          <span className="truncate">UE 5.8</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab(isMoreActive ? activeTab : "physical")}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-control py-1.5 text-[11px] font-medium",
            isMoreActive ? "bg-surface-subtle font-semibold text-ink-primary" : "text-ink-muted"
          )}
        >
          <Activity className="h-4 w-4" />
          <span className="truncate">More</span>
        </button>
      </nav>
    </div>
  );
}
