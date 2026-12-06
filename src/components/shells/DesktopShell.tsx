"use client";

import React, { useEffect } from "react";
import {
  Activity,
  CheckSquare,
  Cpu,
  DollarSign,
  FileText,
  Gamepad2,
  LogOut,
  Plus,
  Shield,
} from "lucide-react";
import type { ActiveTab } from "@/types/domain";
import { cn } from "@/lib/utils";

interface DesktopShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  ownerEmail: string;
  earnerRatioPct: number;
  msuDoneToday: boolean;
  localVerifierOnline: boolean;
  pendingDailyCount: number;
  onQuickCaptureDaily: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] =
  [
    { id: "today", label: "Daily Tasks", icon: CheckSquare },
    { id: "money", label: "Money Hub", icon: DollarSign },
    { id: "learn", label: "UE 5.8 Studio", icon: Gamepad2 },
    { id: "physical", label: "Physical", icon: Activity },
    { id: "notes", label: "Quick Notes", icon: FileText },
    { id: "security", label: "Security & Devices", icon: Shield },
  ];

export function DesktopShell({
  activeTab,
  onSelectTab,
  ownerEmail,
  earnerRatioPct,
  msuDoneToday,
  localVerifierOnline,
  pendingDailyCount,
  onQuickCaptureDaily,
  onSignOut,
  children,
}: DesktopShellProps) {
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
    <div className="flex min-h-screen bg-canvas text-ink-primary">
      {/* Persistent Left Navigation Rail (240px) */}
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-border bg-surface">
        <div className="border-b border-border px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-control bg-ink-primary font-mono text-xs font-bold text-white">
              AX
            </div>
            <div>
              <div className="text-sm font-semibold text-ink-primary">AxisOS v1.0</div>
              <div className="text-[11px] text-ink-muted">Windows Command Center</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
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
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <div className="mb-2 rounded-control border border-border bg-canvas px-3 py-2">
            <div className="flex items-center justify-between text-[11px] text-ink-muted">
              <span className="flex items-center gap-1.5 font-medium">
                <Cpu className="h-3.5 w-3.5" />
                UE 5.8 Verifier
              </span>
              <span
                className={cn(
                  "font-mono font-semibold",
                  localVerifierOnline ? "text-accent-money" : "text-accent-alert"
                )}
              >
                {localVerifierOnline ? "ONLINE" : "OFFLINE"}
              </span>
            </div>
          </div>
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

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border bg-surface/95 px-6 py-3 backdrop-blur-sm">
          <button
            type="button"
            onClick={onQuickCaptureDaily}
            className="flex items-center gap-3 rounded-control border border-border-strong bg-canvas px-3.5 py-1.5 text-xs text-ink-secondary transition hover:border-ink-primary hover:text-ink-primary"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Quick-capture something someone asked you to do...</span>
            <kbd className="rounded bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-muted shadow-sm">
              Ctrl+K
            </kbd>
          </button>

          <div className="flex items-center gap-3">
            <div
              className={cn(
                "rounded-control border px-3 py-1 text-xs font-semibold",
                msuDoneToday
                  ? "border-emerald-200 bg-accent-money-soft text-accent-money"
                  : "border-amber-200 bg-accent-alert-soft text-accent-alert"
              )}
            >
              Daily MSU: {msuDoneToday ? "SHIPPED" : "PENDING"}
            </div>
            <div className="rounded-control border border-border bg-canvas px-3 py-1 text-xs text-ink-secondary">
              Earner Ratio:{" "}
              <strong className="font-mono text-ink-primary">{earnerRatioPct}%</strong>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
