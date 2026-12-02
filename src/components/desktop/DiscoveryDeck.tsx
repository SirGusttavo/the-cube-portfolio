"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Award,
  ChevronUp,
  FileDown,
  Layers,
  Sparkles,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react";
import { discoveryCards } from "@/data/discovery";
import { useWindows } from "@/contexts/WindowManager";
import { useI18n } from "@/i18n/I18nProvider";
import { sound } from "@/lib/sound";
import type { DiscoveryCardConfig, DiscoveryCardId } from "@/types/content";

const CARD_ICONS: Record<DiscoveryCardId, LucideIcon> = {
  currently: Sparkles,
  featured: Layers,
  achievements: Award,
  impact: TrendingUp,
};

/**
 * Camada DISCOVER — Info Cards de descoberta rápida.
 *
 * Apresenta indicadores resumidos, conquistas e destaques com expansão inline
 * e ações contextuais diretas (estudo de caso específico ou PDF), sem duplicar
 * o menu do cubo nem reproduzir textos integrais dos painéis.
 */
export function DiscoveryDeck() {
  const { t } = useI18n();
  const { open, openProject, openResume } = useWindows();
  const [activeId, setActiveId] = useState<DiscoveryCardId | null>(null);

  const activeCard = discoveryCards.find((c) => c.id === activeId) ?? null;

  useEffect(() => {
    if (!activeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setActiveId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeId]);

  const toggleCard = (id: DiscoveryCardId) => {
    sound.play("discover");
    setActiveId((prev) => (prev === id ? null : id));
  };

  const runAction = (card: DiscoveryCardConfig) => {
    setActiveId(null);
    if (card.targetProject) {
      openProject(card.targetProject);
    } else if (card.targetApp) {
      open(card.targetApp);
    }
  };

  return (
    <section
      aria-label={t("discovery.regionLabel")}
      className="chrome pointer-events-none fixed inset-x-2 bottom-[4.35rem] z-10 mx-auto flex max-w-4xl flex-col items-center gap-2 md:bottom-[4.85rem]"
    >
      {activeCard && (
        <div
          role="region"
          aria-label={t(`discovery.${activeCard.id}.title`)}
          className="panel-reveal pointer-events-auto max-h-[min(56dvh,420px)] w-full max-w-xl overflow-y-auto rounded-2xl border border-accent/40 bg-[rgba(12,14,18,0.96)] p-3.5 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.92)] sm:p-4"
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
                  {t(`discovery.${activeCard.id}.eyebrow`)}
                </span>
                <span className="rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] text-accent-light">
                  {t(`discovery.${activeCard.id}.badge`)}
                </span>
              </div>
              <h2 className="font-display text-base leading-snug font-semibold break-words text-ink">
                {t(`discovery.${activeCard.id}.title`)}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveId(null)}
              aria-label={t("discovery.close")}
              className="grid size-7 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-white/10 hover:text-ink"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed break-words text-ink-secondary">
            {t(`discovery.${activeCard.id}.body`)}
          </p>

          <ul className="mt-2.5 space-y-1.5 rounded-xl border border-line/50 bg-white/[0.02] p-2.5 text-xs break-words text-ink">
            <li className="flex items-start gap-2">
              <span
                aria-hidden
                className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent"
              />
              <span className="min-w-0 flex-1">{t(`discovery.${activeCard.id}.p1`)}</span>
            </li>
            <li className="flex items-start gap-2">
              <span
                aria-hidden
                className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent/60"
              />
              <span className="min-w-0 flex-1">{t(`discovery.${activeCard.id}.p2`)}</span>
            </li>
          </ul>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => runAction(activeCard)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-accent/60 bg-accent/12 px-3 py-1.5 text-xs font-medium text-ink transition-all hover:bg-accent/22 active:scale-[0.98]"
            >
              {t(`discovery.${activeCard.id}.cta`)}
              <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-accent" />
            </button>

            {activeCard.id === "impact" && (
              <button
                type="button"
                onClick={() => {
                  setActiveId(null);
                  openResume();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line/70 px-2.5 py-1.5 text-xs text-ink-secondary transition-colors hover:border-accent hover:text-ink"
              >
                <FileDown aria-hidden className="size-3.5 shrink-0 text-accent" />
                {t("recruiter.openResume")}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="pointer-events-auto flex w-full snap-x snap-mandatory gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        {discoveryCards.map((card) => {
          const Icon = CARD_ICONS[card.id];
          const isActive = activeId === card.id;
          return (
            <button
              key={card.id}
              type="button"
              aria-expanded={isActive}
              onClick={() => toggleCard(card.id)}
              className={`group flex min-w-[172px] max-w-[220px] shrink-0 snap-start flex-col rounded-xl border px-3 py-2 text-left transition-all active:scale-[0.985] sm:min-w-[196px] lg:min-w-0 lg:max-w-none ${
                isActive
                  ? "border-accent bg-[rgba(22,16,12,0.95)] shadow-[0_0_24px_-10px_rgba(255,121,0,0.6)]"
                  : "border-line/55 bg-[rgba(12,14,18,0.84)] hover:border-accent/55 hover:bg-[rgba(18,20,26,0.92)]"
              }`}
            >
              <div className="flex w-full min-w-0 items-center justify-between gap-1.5">
                <span className="flex min-w-0 items-center gap-1.5 truncate font-mono text-[9.5px] tracking-[0.16em] text-ink-muted uppercase group-hover:text-ink-secondary">
                  <Icon aria-hidden className="size-3 shrink-0 text-accent" />
                  <span className="truncate">{t(`discovery.${card.id}.eyebrow`)}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  <span className="rounded bg-accent/12 px-1.5 py-0.5 font-mono text-[9.5px] font-medium whitespace-nowrap text-accent-light">
                    {t(`discovery.${card.id}.badge`)}
                  </span>
                  <ChevronUp
                    aria-hidden
                    className={`size-3 text-ink-muted transition-transform duration-200 group-hover:text-accent ${
                      isActive ? "rotate-180 text-accent" : ""
                    }`}
                  />
                </span>
              </div>
              <span className="mt-1 w-full truncate text-xs font-medium text-ink">
                {t(`discovery.${card.id}.title`)}
              </span>
              <span className="hidden w-full truncate text-[11px] text-ink-secondary lg:block">
                {t(`discovery.${card.id}.teaser`)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
