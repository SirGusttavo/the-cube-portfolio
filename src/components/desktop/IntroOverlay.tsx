"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { FastForward } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { introStore } from "@/lib/cube/introStore";
import { sound } from "@/lib/sound";

const TAGLINE_WORDS = ["EXPLORE.", "DISCOVER.", "BUILD."] as const;

/**
 * Overlay cinematográfico da abertura (sincronizado ao mesmo Canvas 3D, ~5,2 s):
 * - Tempo 1–2 (0..52%): foco absoluto na ignição do núcleo e montagem dos 56 blocos.
 * - Tempo 3–4 (54..90%): apresentação teatral de "The Cube", linha luminosa e
 *   revelação escalonada de "EXPLORE. DISCOVER. BUILD." com respiro de leitura.
 * - Tempo 5 (90..100%): fade contínuo para a interface principal.
 * - Sempre ignorável via botão, Esc ou Espaço.
 */
export function IntroOverlay() {
  const { t } = useI18n();
  const snap = useSyncExternalStore(
    introStore.subscribe,
    introStore.getSnapshot,
    introStore.getServerSnapshot,
  );
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (snap.phase !== "playing") return;
    sound.playIntroSequence();
    let raf = 0;
    const tick = () => {
      const p = introStore.getProgress();
      setProgress(p);
      if (p < 1) raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " ") {
        e.preventDefault();
        sound.cancelIntroSequence();
        introStore.skip();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      sound.cancelIntroSequence();
    };
  }, [snap.phase, snap.runId]);

  if (snap.phase !== "playing") return null;

  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

  // Título "The Cube": entra em 0.54..0.64, sustenta até 0.85, sai em 0.85..0.95
  const titleIn = clamp01((progress - 0.54) / 0.1);
  const titleOut = clamp01(1 - (progress - 0.85) / 0.1);
  const titleOpacity =
    progress < 0.54 || progress > 0.95 ? 0 : Math.min(titleIn, titleOut);

  // Linha de precisão laranja entre o título e a assinatura
  const lineScale = clamp01((progress - 0.58) / 0.11);

  // Revelação escalonada de EXPLORE. · DISCOVER. · BUILD. com amplo tempo de leitura
  const wordOpacity = (idx: number) => {
    const start = 0.63 + idx * 0.055;
    const enter = clamp01((progress - start) / 0.065);
    const exit = clamp01(1 - (progress - 0.87) / 0.08);
    return progress < start || progress > 0.95 ? 0 : Math.min(enter, exit);
  };

  return (
    <div
      role="region"
      aria-label={t("intro.aria")}
      className="pointer-events-none fixed inset-0 z-[55] flex flex-col items-center justify-end pb-14 sm:pb-20"
    >
      {/* Apresentação cinematográfica da marca + assinatura */}
      <div className="flex max-w-[calc(100vw-2rem)] flex-col items-center text-center">
        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${(1 - titleIn) * 14}px) scale(${0.96 + titleIn * 0.04})`,
          }}
          className="transition-none"
        >
          <p className="font-display text-3xl font-semibold tracking-[0.18em] text-ink sm:text-5xl sm:tracking-[0.24em]">
            The <span className="text-accent">Cube</span>
          </p>
        </div>

        {/* Filete luminoso de precisão */}
        <div
          aria-hidden
          style={{
            opacity: titleOpacity * 0.85,
            transform: `scaleX(${lineScale})`,
          }}
          className="my-3 h-px w-48 origin-center bg-gradient-to-r from-transparent via-accent to-transparent sm:w-64"
        />

        {/* Revelação cadenciada: EXPLORE. DISCOVER. BUILD. */}
        <p className="flex flex-wrap items-center justify-center gap-2.5 font-mono text-[11px] tracking-[0.2em] text-ink-secondary uppercase sm:gap-4 sm:text-xs sm:tracking-[0.3em]">
          {TAGLINE_WORDS.map((word, idx) => {
            const op = wordOpacity(idx);
            return (
              <span
                key={word}
                style={{
                  opacity: op,
                  transform: `translateY(${(1 - op) * 7}px)`,
                }}
                className={idx === 2 ? "text-accent-light" : "text-ink-secondary"}
              >
                {word}
              </span>
            );
          })}
        </p>
      </div>

      {/* Botão pular abertura */}
      <button
        type="button"
        onClick={() => {
          sound.cancelIntroSequence();
          introStore.skip();
        }}
        className="chrome pointer-events-auto fixed right-3 bottom-4 inline-flex items-center gap-1.5 rounded-xl border border-line/70 bg-[rgba(12,14,18,0.88)] px-3 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-accent hover:text-ink sm:right-5 sm:bottom-5"
      >
        <FastForward aria-hidden className="size-3.5 text-accent" />
        {t("intro.skip")}
      </button>

      {/* Linha discreta de progresso real da abertura */}
      <div aria-hidden className="fixed inset-x-0 bottom-0 h-[2px] bg-white/[0.06]">
        <div
          className="h-full bg-accent"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
    </div>
  );
}
