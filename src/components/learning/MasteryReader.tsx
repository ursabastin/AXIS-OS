import React from "react";
import { BookOpen, Bot, CheckCircle2, Cpu, ShieldCheck } from "lucide-react";
import type { LearningModule } from "@/types/domain";

interface MasteryReaderProps {
  module: LearningModule;
  guideStudied: boolean;
  onMarkGuideStudied: () => Promise<void>;
}

/**
 * Long-form editorial prose reader designed for real deep study (never cramped bullet fluff).
 * Combines the module's book-grade Mastery Guide, Under-the-Hood Hardware Architecture,
 * and 2026-2029 AI-Era Direction & Audit Protocol in one cohesive reading experience.
 */
export function MasteryReader({
  module,
  guideStudied,
  onMarkGuideStudied,
}: MasteryReaderProps) {
  return (
    <div className="space-y-5">
      {/* Book-Grade Written Mastery Guide */}
      <article className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-control bg-surface-subtle text-ink-primary">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Long-Form Mastery Handbook • {module.id}
              </div>
              <h2 className="text-base font-bold text-ink-primary">{module.title}</h2>
            </div>
          </div>
          {guideStudied ? (
            <span className="inline-flex items-center gap-1 rounded-control bg-accent-money-soft px-2.5 py-1 text-xs font-semibold text-accent-money">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Studied
            </span>
          ) : null}
        </div>

        <div className="mt-5 max-w-[68ch] space-y-6">
          {module.masteryGuide.map((section, idx) => (
            <section key={idx} className="space-y-3">
              <h3 className="text-sm font-bold tracking-tight text-ink-primary sm:text-base">
                {section.heading}
              </h3>
              {section.prose.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  className="text-[13.5px] leading-[1.78] text-ink-secondary sm:text-sm sm:leading-[1.8]"
                >
                  {paragraph}
                </p>
              ))}
              {section.calloutBody ? (
                <div className="rounded-control border border-border-strong bg-canvas p-3.5">
                  {section.calloutLabel ? (
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-ink-primary">
                      {section.calloutLabel}
                    </div>
                  ) : null}
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    {section.calloutBody}
                  </p>
                </div>
              ) : null}
            </section>
          ))}
        </div>
      </article>

      {/* Under the Hood: Hardware Architecture Deep-Dive */}
      <section className="rounded-card border border-amber-200 bg-accent-hardware-soft p-5 shadow-card">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-amber-100 text-accent-hardware">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-accent-hardware">
              Under the Hood: Hardware Silicon • {module.hardwareDeepDive.subsystem}
            </div>
            <h3 className="text-sm font-bold text-ink-primary">{module.hardwareDeepDive.title}</h3>
          </div>
        </div>

        <p className="mt-3 max-w-[68ch] text-xs leading-relaxed text-ink-primary sm:text-[13px]">
          {module.hardwareDeepDive.explanation}
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {module.hardwareDeepDive.keyMechanics.map((mech, i) => (
            <div
              key={i}
              className="rounded-control border border-amber-200/80 bg-surface p-3 text-xs leading-relaxed text-ink-primary"
            >
              {mech}
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-control bg-ink-primary px-3.5 py-2.5 text-xs text-white">
          <strong className="font-mono text-amber-300">Hardware Rule:</strong>{" "}
          {module.hardwareDeepDive.bottleneckRule}
        </div>
      </section>

      {/* 2026-2029 AI-Era Direction & Audit Protocol */}
      <section className="rounded-card border border-indigo-200 bg-accent-learn-soft p-5 shadow-card">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-indigo-100 text-accent-learn">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-accent-learn">
              2026–2029 AI-Era Strategy • System Architect Over Operator
            </div>
            <h3 className="text-sm font-bold text-ink-primary">
              Directing &amp; Auditing AI for This Discipline
            </h3>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-control border border-indigo-200/70 bg-surface p-3.5">
            <div className="font-mono text-[11px] font-semibold uppercase text-ink-muted">
              What AI Automates (Delegate)
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              {module.aiProtocol.aiAutomates}
            </p>
          </div>
          <div className="rounded-control border border-indigo-300 bg-surface p-3.5">
            <div className="font-mono text-[11px] font-semibold uppercase text-accent-learn">
              What YOU Must Own (Irreplaceable)
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink-primary">
              {module.aiProtocol.humanMustOwn}
            </p>
          </div>
        </div>

        <div className="mt-3 rounded-control border border-indigo-200/70 bg-surface p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
            <ShieldCheck className="h-3.5 w-3.5 text-accent-learn" />
            Architect&apos;s Audit Checklist Before Accepting AI Output
          </div>
          <ul className="mt-2 space-y-1 text-xs text-ink-secondary">
            {module.aiProtocol.auditChecklist.map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Study Acknowledgment Gate */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="text-xs text-ink-secondary">
          {guideStudied
            ? "You have marked this Mastery Handbook, Hardware Deep-Dive, and AI Protocol as studied."
            : "Once you have thoroughly read the prose guide, hardware mechanics, and AI audit rules above, mark it studied to help unlock Verification."}
        </div>
        <button
          type="button"
          disabled={guideStudied}
          onClick={() => void onMarkGuideStudied()}
          className="inline-flex items-center gap-1.5 rounded-control bg-ink-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:bg-accent-money disabled:opacity-90"
        >
          <CheckCircle2 className="h-4 w-4" />
          {guideStudied ? "Guide Studied" : "I Have Studied This Mastery Guide"}
        </button>
      </div>
    </div>
  );
}
