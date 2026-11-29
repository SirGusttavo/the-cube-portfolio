"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Compass, X } from "lucide-react";
import { CubeSceneLoader } from "@/components/cube/CubeSceneLoader";
import { CommandPalette } from "@/components/command-palette/CommandPalette";
import { BackgroundGrid } from "@/components/effects/BackgroundGrid";
import { Header } from "@/components/interface/Header";
import { WindowLayer } from "@/components/windows/WindowLayer";
import { useWindows } from "@/contexts/WindowManager";
import { faces } from "@/data/faces";
import { profile } from "@/data/profile";
import { useGlobalShortcuts } from "@/hooks/useGlobalShortcuts";
import { usePlatform } from "@/hooks/usePlatform";
import { useI18n } from "@/i18n/I18nProvider";
import { interaction } from "@/lib/cube/interactionStore";
import { introStore } from "@/lib/cube/introStore";
import { sound } from "@/lib/sound";
import type { FaceId } from "@/types/content";
import { CubeTooltip } from "./CubeTooltip";
import { DiscoveryDeck } from "./DiscoveryDeck";
import { IntroOverlay } from "./IntroOverlay";
import { ONBOARDING_STORAGE_KEY, OnboardingGuide } from "./OnboardingGuide";
import { RecruiterModal } from "./RecruiterModal";
import { ResumeModal } from "./ResumeModal";
import { Taskbar } from "./Taskbar";

/**
 * Monta as quatro camadas do THE CUBE + abertura cinematográfica integrada:
 * - EXPLORE: Cubo 3D (cena única R3F) + CubeCompass
 * - DISCOVER: DiscoveryDeck (Info Cards)
 * - BUILD: Terminal interativo (dentro da WindowLayer)
 * - MANAGE: Taskbar + CommandPalette + ResumeModal + RecruiterModal + OnboardingGuide
 *
 * Sem faixa permanente de atalhos abaixo do cubo (palco visualmente limpo),
 * mantendo acessibilidade completa por teclado e anúncio `sr-only`.
 */
export function DesktopShell() {
  const { t } = useI18n();
  const wm = useWindows();
  const platform = usePlatform();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [showWelcomeTip, setShowWelcomeTip] = useState(false);

  const introSnap = useSyncExternalStore(
    introStore.subscribe,
    introStore.getSnapshot,
    introStore.getServerSnapshot,
  );
  const keyboardFace = useSyncExternalStore(
    interaction.subscribe,
    interaction.getKeyboardFace,
    () => null,
  );
  const introActive = introSnap.phase !== "done";
  const activeKeyboardFace = keyboardFace
    ? faces.find((f) => f.id === keyboardFace)
    : null;

  // Decide imediatamente no mount se a abertura vai rodar e inicia a trilha Quiet Worlds V2 (1x).
  useEffect(() => {
    introStore.resolveInitial();
    sound.initAutoplay();
  }, []);

  // Permite estilizar chrome específico do Windows (fonte do sistema) via CSS.
  useEffect(() => {
    document.documentElement.dataset.os = platform;
  }, [platform]);

  // No primeiro acesso, mostra uma dica discreta no canto superior direito após a abertura.
  const { openTutorial, closeTutorial, tutorialOpen } = wm;
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(ONBOARDING_STORAGE_KEY)) {
        queueMicrotask(() => setShowWelcomeTip(true));
      }
    } catch {
      /* storage bloqueado: segue direto para a experiência */
    }
  }, []);

  const markOnboardingSeen = useCallback(() => {
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
    } catch {
      /* storage bloqueado */
    }
    setShowWelcomeTip(false);
  }, []);

  const startTour = useCallback(() => {
    markOnboardingSeen();
    openTutorial();
  }, [markOnboardingSeen, openTutorial]);

  const dismissTutorial = useCallback(() => {
    markOnboardingSeen();
    closeTutorial();
  }, [markOnboardingSeen, closeTutorial]);

  useGlobalShortcuts({
    paletteOpen:
      paletteOpen || tutorialOpen || wm.resumeOpen || wm.recruiterOpen || introActive,
    togglePalette: () => setPaletteOpen((o) => !o),
    openApp: wm.open,
    closeActive: wm.closeActive,
  });

  const { open, markExplored } = wm;
  const onSelectFace = useCallback(
    (face: FaceId) => {
      markExplored(face);
      open(faces.find((f) => f.id === face)!.app);
    },
    [markExplored, open],
  );

  const hasOpenWindow = wm.state.order.some(
    (id) => wm.state.windows[id] && !wm.state.windows[id]!.closing,
  );

  const showTip =
    showWelcomeTip &&
    !introActive &&
    !tutorialOpen &&
    !wm.resumeOpen &&
    !wm.recruiterOpen &&
    !hasOpenWindow;

  return (
    <>
      <h1 className="sr-only">
        {profile.name} — {t("header.role")}
      </h1>
      {/* Anúncio acessível para leitores de tela quando o cubo recebe foco por teclado */}
      <p aria-live="polite" className="sr-only">
        {activeKeyboardFace
          ? t("cube.keyboardHint", {
              face: `${String(activeKeyboardFace.index).padStart(2, "0")} / ${t(`faces.${activeKeyboardFace.id}.label`)}`,
            })
          : ""}
      </p>

      <BackgroundGrid />
      <CubeSceneLoader ariaLabel={t("cube.aria")} onSelectFace={onSelectFace} />
      <IntroOverlay />

      {/* Interface principal oculta durante `pending` e `playing` (zero flash do desktop) */}
      <div
        aria-hidden={introActive || undefined}
        className={`transition-opacity duration-700 ${
          introActive ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        {!introActive && <CubeTooltip />}
        <Header onSelectFace={onSelectFace} />

        {showTip && (
          <aside
            aria-label={t("tutorial.bannerTitle")}
            className="chrome panel-reveal fixed top-16 right-4 z-15 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-accent/40 bg-[rgba(12,14,18,0.92)] p-3.5 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.88)] md:top-[4.75rem] md:right-8"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass aria-hidden className="size-4 shrink-0 text-accent" />
                <p className="font-display text-xs font-semibold text-ink">
                  {t("tutorial.bannerTitle")}
                </p>
              </div>
              <button
                type="button"
                onClick={markOnboardingSeen}
                aria-label={t("tutorial.bannerDismiss")}
                className="grid size-6 shrink-0 place-items-center rounded-md text-ink-muted transition-colors hover:bg-white/10 hover:text-ink"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-secondary">
              {t("tutorial.bannerBody")}
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={startTour}
                className="rounded-lg border border-accent/60 bg-accent/15 px-2.5 py-1 text-[11px] font-medium text-ink transition-colors hover:bg-accent/25"
              >
                {t("tutorial.bannerStart")}
              </button>
              <button
                type="button"
                onClick={markOnboardingSeen}
                className="px-2 py-1 text-[11px] text-ink-muted transition-colors hover:text-ink"
              >
                {t("tutorial.skip")}
              </button>
            </div>
          </aside>
        )}

        <DiscoveryDeck />
        {!introActive && <WindowLayer />}
        <Taskbar onOpenPalette={() => setPaletteOpen(true)} />
      </div>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
      {tutorialOpen && <OnboardingGuide onClose={dismissTutorial} />}
      {wm.resumeOpen && <ResumeModal onClose={wm.closeResume} />}
      {wm.recruiterOpen && <RecruiterModal onClose={wm.closeRecruiter} />}
    </>
  );
}
