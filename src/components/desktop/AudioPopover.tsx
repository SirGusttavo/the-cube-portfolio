"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Music2, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { introStore } from "@/lib/cube/introStore";
import { sound } from "@/lib/sound";

/**
 * Painel de trilha sonora e áudio na Taskbar:
 * - Reflete o estado REAL de reprodução (`audio.playing`, `audio.autoplayBlocked`).
 * - Controles: Reproduzir, Pausar, Silenciar, Volume (padrão 10%), SFX opcionais e Rever abertura.
 * - Marca `data-audio-control` para evitar conflito com o desbloqueio na 1ª interação.
 */
export function AudioPopover() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const audio = useSyncExternalStore(
    sound.subscribe,
    sound.getState,
    sound.getServerState,
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isMuted = !audio.enabled || audio.volume <= 0;
  const statusText = audio.playing
    ? t("audio.statusPlaying")
    : audio.autoplayBlocked
      ? t("audio.statusAwaiting")
      : isMuted
        ? t("audio.statusMuted")
        : t("audio.statusPaused");

  return (
    <div ref={root} data-audio-control className="relative flex items-center gap-0.5">
      {/* Botão rápido Reproduzir / Pausar direto na Taskbar */}
      <button
        type="button"
        data-audio-control
        onClick={() => sound.togglePlayback()}
        aria-label={audio.playing ? t("audio.pause") : t("audio.play")}
        title={audio.playing ? t("audio.pause") : t("audio.play")}
        aria-pressed={audio.playing}
        className={`relative grid size-8 shrink-0 place-items-center rounded-lg transition-colors hover:bg-white/10 ${
          audio.playing ? "text-accent" : "text-ink-muted hover:text-ink"
        }`}
      >
        {audio.playing ? (
          <Pause aria-hidden className="size-3.5" />
        ) : (
          <Play aria-hidden className="size-3.5" />
        )}
        {audio.autoplayBlocked && !audio.playing && (
          <span
            aria-hidden
            className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-accent"
          />
        )}
      </button>

      {/* Gatilho do painel de volume / silenciar / configurações */}
      <button
        type="button"
        data-audio-control
        onClick={() => setOpen((v) => !v)}
        aria-label={t("audio.label")}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={t("audio.label")}
        className={`grid size-8 shrink-0 place-items-center rounded-lg transition-colors hover:bg-white/10 ${
          !isMuted && (audio.playing || audio.autoplayBlocked)
            ? "text-accent"
            : "text-ink-muted hover:text-ink"
        }`}
      >
        {isMuted || !audio.playing ? (
          <VolumeX aria-hidden className="size-4" />
        ) : (
          <Volume2 aria-hidden className="size-4" />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          data-audio-control
          aria-label={t("audio.title")}
          className="panel-reveal fixed right-3 bottom-16 z-[60] w-[min(18rem,calc(100vw-1.5rem))] space-y-3 rounded-2xl border border-line/80 bg-[#0b0d12]/96 p-3.5 shadow-[0_22px_56px_-10px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:absolute sm:right-0 sm:bottom-11 sm:w-72"
        >
          {/* Cabeçalho + Silenciar */}
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
              {t("audio.title")}
            </span>
            <button
              type="button"
              onClick={() => sound.toggle()}
              aria-pressed={isMuted}
              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                !isMuted
                  ? "border-accent/60 bg-accent/18 text-accent-light"
                  : "border-line/70 bg-white/[0.04] text-ink-muted"
              }`}
            >
              {isMuted ? t("audio.unmute") : t("audio.mute")}
            </button>
          </div>

          {/* Card da trilha Quiet Worlds (V2) com Play/Pause real */}
          <div className="flex items-center justify-between gap-2.5 rounded-xl border border-line/55 bg-white/[0.025] p-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <div
                className={`grid size-8 shrink-0 place-items-center rounded-lg border ${
                  audio.playing
                    ? "border-accent/55 bg-accent/15 text-accent"
                    : "border-line/60 bg-black/40 text-ink-muted"
                }`}
              >
                <Music2 aria-hidden className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-ink">
                  {t("audio.trackTitle")}
                </p>
                <p className="truncate font-mono text-[10px] text-ink-muted">
                  {statusText}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => sound.togglePlayback()}
              aria-label={audio.playing ? t("audio.pause") : t("audio.play")}
              className="grid size-8 shrink-0 place-items-center rounded-lg border border-accent/55 bg-accent/14 text-accent transition-colors hover:bg-accent/24"
            >
              {audio.playing ? (
                <Pause aria-hidden className="size-3.5" />
              ) : (
                <Play aria-hidden className="size-3.5" />
              )}
            </button>
          </div>

          {/* Controle de volume (0% a 100%, inicial 10%) */}
          <label className="block space-y-1">
            <span className="flex items-center justify-between font-mono text-[10px] text-ink-secondary">
              <span>{t("audio.volume")}</span>
              <span>{Math.round(audio.volume * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audio.volume * 100)}
              onChange={(e) => sound.setVolume(Number(e.target.value) / 100)}
              className="h-1.5 w-full cursor-pointer accent-[#ff7900]"
            />
          </label>

          {/* Efeitos sutis de interface (independente da trilha) */}
          <button
            type="button"
            role="switch"
            aria-checked={audio.sfx}
            onClick={() => sound.setSfxEnabled(!audio.sfx)}
            className="flex w-full items-center justify-between rounded-lg border border-line/55 bg-white/[0.02] px-2.5 py-1.5 text-left text-xs text-ink-secondary hover:border-accent/55 hover:text-ink"
          >
            <span>{t("audio.sfx")}</span>
            <span
              className={`font-mono text-[10px] ${
                audio.sfx ? "text-accent-light" : "text-ink-muted"
              }`}
            >
              {audio.sfx ? "ON" : "OFF"}
            </span>
          </button>

          <div className="border-t border-line/45 pt-2.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                introStore.start(true);
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line/65 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-accent/65 hover:text-ink"
            >
              <RotateCcw aria-hidden className="size-3.5 text-accent" />
              {t("audio.replayIntro")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
