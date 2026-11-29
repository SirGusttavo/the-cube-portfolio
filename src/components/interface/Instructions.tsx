"use client";

import { ChevronLeft, ChevronRight, Mouse } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

/** "Arraste" para ponteiro fino (mouse), "Deslize" para toque. Decidido por CSS, sem JS. */
export function Instructions() {
  const { t } = useI18n();
  return (
    <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] whitespace-nowrap text-ink-secondary uppercase sm:gap-3 sm:text-[11px] sm:tracking-[0.24em]">
      <ChevronLeft
        aria-hidden
        className="size-3.5 animate-nudge text-accent [animation-direction:reverse] sm:size-4"
      />
      <Mouse aria-hidden className="size-3.5 pointer-coarse:hidden sm:size-4" />
      <span className="pointer-coarse:hidden">{t("cube.drag")}</span>
      <span className="hidden pointer-coarse:inline">{t("cube.swipe")}</span>
      <ChevronRight
        aria-hidden
        className="size-3.5 animate-nudge text-accent sm:size-4"
      />
    </p>
  );
}
