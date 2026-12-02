"use client";

import { useEffect, useRef, useState } from "react";
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Layers,
  Monitor,
  TerminalSquare,
  X,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { sound } from "@/lib/sound";

const STEPS = [
  { key: "step1", icon: Box },
  { key: "step2", icon: Layers },
  { key: "step3", icon: TerminalSquare },
  { key: "step4", icon: Monitor },
] as const;

export const ONBOARDING_STORAGE_KEY = "the-cube.onboarding.seen";

/**
 * Guia interativo opcional de primeiro acesso.
 * - Zero carregamento artificial; imediatamente ignorável via botão ou Esc.
 * - Explica os 4 papéis distintos (EXPLORE / DISCOVER / BUILD / MANAGE).
 * - Pode ser reaberto a qualquer momento pela taskbar, terminal ou Ctrl/⌘+K.
 */
export function OnboardingGuide({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowRight") {
        setStep((s) => Math.min(STEPS.length - 1, s + 1));
      } else if (e.key === "ArrowLeft") {
        setStep((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  const advance = () => {
    sound.play("click");
    if (isLast) onClose();
    else setStep((s) => s + 1);
  };

  return (
    <div
      className="chrome fixed inset-0 z-[70] flex items-center justify-center bg-black/65 px-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("tutorial.dialogLabel")}
        tabIndex={-1}
        className="panel-reveal max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-accent/45 bg-[rgba(12,14,18,0.98)] p-4 shadow-[0_32px_90px_-14px_rgba(0,0,0,0.95)] outline-none focus-visible:outline-none sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
            {t(`tutorial.${current.key}.pillar`)}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("tutorial.skip")}
            className="grid size-7 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-white/10 hover:text-ink"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-accent/40 bg-accent/10 text-accent">
            <Icon aria-hidden className="size-5" />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <h2 className="font-display text-base leading-snug font-semibold break-words text-ink sm:text-lg">
              {t(`tutorial.${current.key}.title`)}
            </h2>
            <p className="text-xs leading-relaxed break-words text-ink-secondary">
              {t(`tutorial.${current.key}.body`)}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-1.5" aria-hidden>
          {STEPS.map((s, idx) => (
            <span
              key={s.key}
              className={`h-1 flex-1 rounded-full transition-colors ${
                idx <= step ? "bg-accent" : "bg-line/50"
              }`}
            />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-ink-muted transition-colors hover:text-ink"
          >
            {t("tutorial.skip")}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] text-ink-muted">
              {t("tutorial.stepCounter", { current: step + 1, total: STEPS.length })}
            </span>
            {step > 0 && (
              <button
                type="button"
                onClick={() => {
                  sound.play("click");
                  setStep((s) => s - 1);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line/70 px-2.5 py-1.5 text-xs text-ink-secondary transition-colors hover:border-accent hover:text-ink"
              >
                <ChevronLeft aria-hidden className="size-3.5" />
                {t("tutorial.prev")}
              </button>
            )}
            <button
              type="button"
              onClick={advance}
              className="inline-flex items-center gap-1 rounded-lg border border-accent bg-accent/18 px-3 py-1.5 text-xs font-medium text-ink transition-all hover:bg-accent/28 active:scale-[0.98]"
            >
              {isLast ? t("tutorial.finish") : t("tutorial.next")}
              {!isLast && <ChevronRight aria-hidden className="size-3.5 text-accent" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
