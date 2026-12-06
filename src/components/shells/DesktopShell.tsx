"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  Briefcase,
  CheckSquare,
  FileText,
  Gamepad2,
  LogOut,
  Minus,
  Plus,
  Shield,
  Square,
  X,
} from "lucide-react";
import type { ActiveTab } from "@/types/domain";
import { AxisLogo } from "@/components/brand/AxisLogo";
import { cn } from "@/lib/utils";

interface DesktopShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  ownerEmail: string;
  runningTaskCount: number;
  finishedTaskCount: number;
  pendingDailyCount: number;
  onQuickCaptureDaily: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] =
  [
    { id: "today", label: "Daily Tasks", icon: CheckSquare },
    { id: "money", label: "Task Hub", icon: Briefcase },
    { id: "learn", label: "UE 5.8 Studio", icon: Gamepad2 },
    { id: "physical", label: "Physical", icon: Activity },
    { id: "notes", label: "Quick Notes", icon: FileText },
    { id: "security", label: "Security & Devices", icon: Shield },
  ];

export function DesktopShell({
  activeTab,
  onSelectTab,
  ownerEmail,
  runningTaskCount,
  finishedTaskCount,
  pendingDailyCount,
  onQuickCaptureDaily,
  onSignOut,
  children,
}: DesktopShellProps) {
  const isElectronDesktop = Boolean(
    typeof window !== "undefined" && window.axisDesktop?.minimizeWindow
  );
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    if (!isElectronDesktop) return;
    void window.axisDesktop?.isWindowMaximized?.().then((v) => setMaximized(Boolean(v)));
  }, [isElectronDesktop]);

  // Desktop shortcut: Ctrl+K opens Quick Capture Daily Task
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onQuickCaptureDaily();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onQuickCaptureDaily]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-canvas text-ink-primary">
      {/* Custom Frameless AxisOS Desktop Titlebar (replaces native OS window header) */}
      {isElectronDesktop ? (
        <div className="app-drag flex h-9 shrink-0 items-center justify-between border-b border-border bg-surface pl-3.5 pr-1">
          <div className="flex items-center gap-2">
            <AxisLogo size="sm" />
            <span className="text-xs font-bold tracking-tight text-ink-primary">AxisOS</span>
            <span className="hidden text-[11px] text-ink-muted sm:inline">
              • Personal Execution &amp; Mastery OS
            </span>
          </div>

          <div className="app-no-drag flex h-full items-center">
            <button
              type="button"
              onClick={() => void window.axisDesktop?.minimizeWindow?.()}
              aria-label="Minimize window"
              className="flex h-full w-11 items-center justify-center text-ink-secondary transition hover:bg-surface-subtle hover:text-ink-primary"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={async () => {
                const next = await window.axisDesktop?.toggleMaximizeWindow?.();
                setMaximized(Boolean(next));
              }}
              aria-label={maximized ? "Restore window" : "Maximize window"}
              className="flex h-full w-11 items-center justify-center text-ink-secondary transition hover:bg-surface-subtle hover:text-ink-primary"
            >
              <Square className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => void window.axisDesktop?.closeWindow?.()}
              aria-label="Close window"
              className="flex h-full w-11 items-center justify-center text-ink-secondary transition hover:bg-red-600 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Main App Frame: Fixed Left Sidebar + Fixed Top Header + Scrollable Middle Content */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Permanently Fixed Left Navigation Rail (240px) */}
        <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-surface">
          {!isElectronDesktop ? (
            <div className="border-b border-border px-4 py-4">
              <div className="flex items-center gap-2.5">
                <AxisLogo size="sm" />
                <div>
                  <div className="text-sm font-bold tracking-tight text-ink-primary">AxisOS</div>
                  <div className="text-[11px] text-ink-muted">Command Center</div>
                </div>
              </div>
            </div>
          ) : null}

          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-control px-3 py-2 text-sm font-medium transition",
                    active
                      ? "bg-ink-primary text-white"
                      : "text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.id === "today" && pendingDailyCount > 0 ? (
                    <span
                      className={cn(
                        "rounded-control px-1.5 py-0.5 font-mono text-[11px] font-semibold",
                        active ? "bg-white/20 text-white" : "bg-surface-subtle text-ink-primary"
                      )}
                    >
                      {pendingDailyCount}
                    </span>
                  ) : item.id === "money" && runningTaskCount > 0 ? (
                    <span
                      className={cn(
                        "rounded-control px-1.5 py-0.5 font-mono text-[11px] font-semibold",
                        active ? "bg-white/20 text-white" : "bg-accent-money-soft text-accent-money"
                      )}
                    >
                      {runningTaskCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Clean Account Footer (no noisy UE verifier widget) */}
          <div className="border-t border-border p-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="truncate text-xs text-ink-muted" title={ownerEmail}>
                {ownerEmail}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                title="Sign Out"
                className="rounded-control p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink-primary"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Column — Only the inner middle content container scrolls */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-6 py-3">
            <button
              type="button"
              onClick={onQuickCaptureDaily}
              className="flex items-center gap-3 rounded-control border border-border-strong bg-canvas px-3.5 py-1.5 text-xs text-ink-secondary transition hover:border-ink-primary hover:text-ink-primary"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Quick-capture a daily to-do...</span>
              <kbd className="rounded bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-muted shadow-sm">
                Ctrl+K
              </kbd>
            </button>

            <div className="flex items-center gap-2.5">
              <div className="rounded-control border border-border bg-canvas px-3 py-1 text-xs text-ink-secondary">
                Task Hub:{" "}
                <strong className="font-mono text-ink-primary">{runningTaskCount} Running</strong>
              </div>
              <div className="rounded-control border border-emerald-200 bg-accent-money-soft px-3 py-1 text-xs font-semibold text-accent-money">
                {finishedTaskCount} Finished
              </div>
            </div>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
            <main className="mx-auto w-full max-w-[1360px] p-6">{children}</main>
          </div>
        </div>
      </div>
    </div>
  );
}
