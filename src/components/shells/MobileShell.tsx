"use client";

import React from "react";
import {
  Activity,
  CheckSquare,
  DollarSign,
  FileText,
  Gamepad2,
  LogOut,
  Plus,
  Shield,
} from "lucide-react";
import type { ActiveTab } from "@/types/domain";
import { cn } from "@/lib/utils";

interface MobileShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  msuDoneToday: boolean;
  pendingDailyCount: number;
  onQuickCaptureDaily: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function MobileShell({
  activeTab,
  onSelectTab,
  msuDoneToday,
  pendingDailyCount,
  onQuickCaptureDaily,
  onSignOut,
  children,
}: MobileShellProps) {
  const isMoreActive = activeTab === "physical" || activeTab === "notes" || activeTab === "security";

  return (
    <div className="flex min-h-screen flex-col bg-canvas pb-20 text-ink-primary">
      {/* Compact Sticky Mobile Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-control bg-ink-primary font-mono text-[11px] font-bold text-white">
            AX
          </div>
          <span className="text-sm font-semibold text-ink-primary">AxisOS</span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              "rounded-control border px-2 py-0.5 text-[11px] font-semibold",
              msuDoneToday
                ? "border-emerald-200 bg-accent-money-soft text-accent-money"
                : "border-amber-200 bg-accent-alert-soft text-accent-alert"
            )}
          >
            {msuDoneToday ? "MSU Done" : "Ship 1 MSU"}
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

      {/* Secondary Sub-Bar when inside "More" tools */}
      {isMoreActive ? (
        <div className="flex gap-2 border-b border-border bg-surface px-4 py-2">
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
                  "flex flex-1 items-center justify-center gap-1.5 rounded-control px-2.5 py-1.5 text-xs font-semibold",
                  activeTab === sub.id
                    ? "bg-ink-primary text-white"
                    : "border border-border bg-canvas text-ink-secondary"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {sub.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Mobile Content Area */}
      <main className="flex-1 px-4 py-4">{children}</main>

      {/* Thumb-Zone Floating Quick-Capture Button */}
      <button
        type="button"
        onClick={onQuickCaptureDaily}
        aria-label="Quick capture daily task"
        className="fixed bottom-20 right-4 z-30 flex h-12 items-center gap-1.5 rounded-card bg-ink-primary px-4 text-xs font-semibold text-white shadow-modal active:scale-95"
      >
        <Plus className="h-4 w-4" />
        Capture
      </button>

      {/* Bottom 4-Tab Thumb Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-4 border-t border-border bg-surface px-2 py-1.5">
        <button
          type="button"
          onClick={() => onSelectTab("today")}
          className={cn(
            "relative flex flex-col items-center gap-0.5 rounded-control py-1.5 text-[11px] font-medium",
            activeTab === "today" ? "bg-surface-subtle text-ink-primary font-semibold" : "text-ink-muted"
          )}
        >
          <CheckSquare className="h-4 w-4" />
          <span>Today</span>
          {pendingDailyCount > 0 && (
            <span className="absolute right-3 top-1 rounded bg-accent-danger px-1 font-mono text-[9px] font-bold text-white">
              {pendingDailyCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("money")}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-control py-1.5 text-[11px] font-medium",
            activeTab === "money" ? "bg-accent-money-soft text-accent-money font-semibold" : "text-ink-muted"
          )}
        >
          <DollarSign className="h-4 w-4" />
          <span>Money</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("learn")}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-control py-1.5 text-[11px] font-medium",
            activeTab === "learn" ? "bg-accent-learn-soft text-accent-learn font-semibold" : "text-ink-muted"
          )}
        >
          <Gamepad2 className="h-4 w-4" />
          <span>UE 5.8</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab(isMoreActive ? activeTab : "physical")}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-control py-1.5 text-[11px] font-medium",
            isMoreActive ? "bg-surface-subtle text-ink-primary font-semibold" : "text-ink-muted"
          )}
        >
          <Activity className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
