"use client";

import { HelpCircle, TerminalSquare, X } from "lucide-react";
import { Logo } from "@/components/interface/Logo";
import { APPS } from "@/components/windows/apps";
import { useWindows } from "@/contexts/WindowManager";
import { usePlatform } from "@/hooks/usePlatform";
import { useI18n } from "@/i18n/I18nProvider";
import { AudioPopover } from "./AudioPopover";
import { Clock } from "./Clock";
import { LanguageSelect } from "./LanguageSelect";

/**
 * Camada MANAGE — Taskbar inspirada em sistema operacional.
 *
 * Não duplica o menu das 6 faces do cubo: exibe e gerencia apenas as janelas
 * atualmente abertas (foco, minimizar, restaurar, fechar), além dos controles
 * de sistema (Central de Comandos, Terminal, identidade sonora, guia, idioma e relógio).
 */
export function Taskbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { t } = useI18n();
  const { state, toggle, requestClose, openTutorial } = useWindows();
  const platform = usePlatform();

  const openWindows = state.order.filter((id) => {
    const win = state.windows[id];
    return Boolean(win && !win.closing);
  });

  const terminalOpen = Boolean(state.windows.terminal && !state.windows.terminal.closing);

  return (
    <nav
      aria-label={t("taskbar.label")}
      className="chrome fixed inset-x-2 bottom-2 z-50 mx-auto flex max-w-[calc(100vw-1rem)] items-center gap-1 overflow-x-auto rounded-2xl border border-line/65 bg-[rgba(10,12,16,0.92)] px-2 py-1.5 shadow-[0_14px_44px_-8px_rgba(0,0,0,0.88)] sm:overflow-visible md:bottom-3 md:max-w-fit"
    >
      {/* Central de comandos (Ctrl/⌘+K) */}
      <button
        type="button"
        onClick={onOpenPalette}
        aria-label={t("taskbar.start")}
        title={t("taskbar.start")}
        aria-haspopup="dialog"
        className="flex h-9 shrink-0 items-center gap-2 rounded-xl px-2 text-accent transition-all hover:bg-white/10 active:scale-[0.97]"
      >
        <Logo className="size-5" />
        <kbd className="hidden rounded border border-line/70 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline">
          {platform === "mac" ? "⌘K" : "Ctrl+K"}
        </kbd>
      </button>

      {/* Acesso direto ao BUILD (Terminal) */}
      <button
        type="button"
        data-taskbar-app="terminal"
        onClick={() => toggle("terminal")}
        aria-label={t("taskbar.openTerminal")}
        title={t("taskbar.openTerminal")}
        aria-pressed={state.focused === "terminal"}
        className={`relative grid size-9 shrink-0 place-items-center rounded-xl transition-all hover:bg-white/10 active:scale-[0.97] ${
          state.focused === "terminal"
            ? "bg-accent/15 text-accent"
            : terminalOpen
              ? "text-ink"
              : "text-ink-secondary hover:text-ink"
        }`}
      >
        <TerminalSquare aria-hidden className="size-4" />
      </button>

      <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-line/60" />

      {/* Gerenciador de janelas abertas */}
      <div
        role="group"
        aria-label={t("taskbar.runningWindows")}
        className="flex items-center gap-1"
      >
        {openWindows.length === 0 ? (
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-ink-muted transition-colors hover:bg-white/[0.05] hover:text-ink-secondary md:inline"
          >
            {t("taskbar.emptyHint")}
          </button>
        ) : (
          openWindows.map((id) => {
            const { icon: Icon } = APPS[id];
            const win = state.windows[id]!;
            const isFocused = state.focused === id;
            const name = t(`apps.${id}`);
            const label = win.minimized
              ? t("taskbar.minimized", { app: name })
              : t("taskbar.openWindow", { app: name });
            return (
              <div
                key={id}
                className={`group relative flex h-9 shrink-0 items-center rounded-xl border transition-all ${
                  isFocused
                    ? "border-accent/45 bg-accent/12 text-ink"
                    : win.minimized
                      ? "border-dashed border-line/60 bg-white/[0.02] text-ink-muted hover:text-ink"
                      : "border-transparent bg-white/[0.04] text-ink-secondary hover:border-line/60 hover:text-ink"
                }`}
              >
                <button
                  type="button"
                  data-taskbar-app={id}
                  aria-label={label}
                  aria-pressed={isFocused}
                  title={name}
                  onClick={() => toggle(id)}
                  className="flex h-full items-center gap-2 rounded-l-xl px-2.5 text-xs"
                >
                  <Icon
                    aria-hidden
                    className={`size-4 shrink-0 ${isFocused ? "text-accent" : ""}`}
                  />
                  <span className="hidden max-w-28 truncate sm:inline">{name}</span>
                </button>
                <button
                  type="button"
                  aria-label={`${t("window.close")} ${name}`}
                  title={t("window.close")}
                  onClick={() => requestClose(id)}
                  className="mr-1 grid size-6 place-items-center rounded-lg text-ink-muted opacity-70 transition-colors hover:bg-red-600/80 hover:text-white hover:opacity-100"
                >
                  <X aria-hidden className="size-3" />
                </button>
                <span
                  aria-hidden
                  className={`pointer-events-none absolute inset-x-3 bottom-0.5 h-[2px] rounded-full transition-all ${
                    isFocused ? "bg-accent" : win.minimized ? "bg-transparent" : "bg-line"
                  }`}
                />
              </div>
            );
          })
        )}
      </div>

      <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-line/60" />

      {/* Bandeja do sistema */}
      <AudioPopover />

      <button
        type="button"
        onClick={openTutorial}
        aria-label={t("taskbar.tutorial")}
        title={t("taskbar.tutorial")}
        className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-white/10 hover:text-ink"
      >
        <HelpCircle aria-hidden className="size-4" />
      </button>

      <LanguageSelect />
      <Clock />
    </nav>
  );
}
