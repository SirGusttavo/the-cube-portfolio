"use client";

import { useSyncExternalStore } from "react";
import { useWindows } from "@/contexts/WindowManager";
import { faces } from "@/data/faces";
import { useI18n } from "@/i18n/I18nProvider";
import { interaction } from "@/lib/cube/interactionStore";
import { Instructions } from "./Instructions";

/**
 * Indicação contextual discreta acima dos Info Cards:
 * - Oculta-se automaticamente quando há janelas abertas para manter a tela limpa.
 * - Quando o cubo está focado via teclado, anuncia qual face frontal será aberta com Enter.
 * - Caso contrário, exibe a dica minimalista de arraste/deslize.
 */
export function Footer() {
  const { t } = useI18n();
  const { state } = useWindows();
  const keyboardFace = useSyncExternalStore(
    interaction.subscribe,
    interaction.getKeyboardFace,
    () => null,
  );

  const hasOpenWindow = state.order.some(
    (id) =>
      state.windows[id] && !state.windows[id]!.closing && !state.windows[id]!.minimized,
  );

  const face = keyboardFace ? faces.find((f) => f.id === keyboardFace) : null;

  if (hasOpenWindow && !face) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[9.8rem] z-[8] flex justify-center px-4 md:bottom-[10.8rem]">
      <div
        aria-live="polite"
        className={`rounded-full border px-3.5 py-1 transition-colors ${
          face
            ? "border-accent/60 bg-[rgba(18,14,10,0.88)]"
            : "border-line/40 bg-[rgba(8,10,14,0.68)]"
        }`}
      >
        {face ? (
          <p className="font-mono text-[10px] tracking-[0.14em] text-accent-light uppercase sm:text-[11px]">
            {t("cube.keyboardHint", {
              face: `${String(face.index).padStart(2, "0")} / ${t(`faces.${face.id}.label`)}`,
            })}
          </p>
        ) : (
          <Instructions />
        )}
      </div>
    </div>
  );
}
