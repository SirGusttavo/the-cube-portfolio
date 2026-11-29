"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Check, ChevronDown } from "lucide-react";
import { faces } from "@/data/faces";
import { useWindows } from "@/contexts/WindowManager";
import { useI18n } from "@/i18n/I18nProvider";
import { interaction } from "@/lib/cube/interactionStore";
import type { FaceId } from "@/types/content";

/**
 * Índice espacial das 6 faces do cubo (camada EXPLORE).
 * Garante descoberta imediata e alternativa acessível ao arraste 3D (WCAG 2.2 AA),
 * exibindo quantas áreas do cubo já foram exploradas na sessão.
 */
export function CubeCompass({ onSelectFace }: { onSelectFace: (face: FaceId) => void }) {
  const { t } = useI18n();
  const { exploredFaces } = useWindows();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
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

  const select = (face: FaceId) => {
    interaction.pulseFace(face);
    onSelectFace(face);
    setOpen(false);
  };

  return (
    <div ref={wrap} className="pointer-events-auto relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t("cube.compassLabel")}
        className="chrome flex h-9 items-center gap-1.5 rounded-xl border border-line/65 bg-[rgba(12,14,18,0.88)] px-2.5 text-xs text-ink transition-all hover:border-accent/70 active:scale-[0.98] sm:gap-2 sm:px-3"
      >
        <Box aria-hidden className="size-3.5 text-accent" />
        <span className="hidden font-mono text-[10px] tracking-[0.18em] text-accent uppercase sm:inline">
          {t("cube.pillar")}
        </span>
        <span className="hidden text-ink-secondary sm:inline">
          {t("header.explored", { count: exploredFaces.length })}
        </span>
        <ChevronDown
          aria-hidden
          className={`size-3.5 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t("cube.compassLabel")}
          className="chrome panel-reveal absolute right-0 mt-2 w-72 rounded-xl border border-line/70 bg-[rgba(12,14,18,0.97)] p-2 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center justify-between px-2.5 pt-1 pb-2">
            <span className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
              {t("cube.compassToggle")}
            </span>
            <span className="font-mono text-[10px] text-ink-muted">
              {exploredFaces.length}/{faces.length}
            </span>
          </div>
          <ul className="space-y-1">
            {faces.map((face) => {
              const visited = exploredFaces.includes(face.id);
              return (
                <li key={face.id}>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => select(face.id)}
                    onMouseEnter={() =>
                      interaction.setHover(face.id, undefined, undefined, false)
                    }
                    onMouseLeave={() =>
                      interaction.setHover(null, undefined, undefined, false)
                    }
                    className="flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-accent/12"
                  >
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-accent">
                          {String(face.index).padStart(2, "0")}
                        </span>
                        <span className="text-xs font-medium text-ink">
                          {t(`faces.${face.id}.label`)}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-ink-secondary">
                        {t(`faces.${face.id}.hint`)}
                      </span>
                    </span>
                    {visited && (
                      <span
                        title={t("cube.exploredBadge")}
                        className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"
                      >
                        <Check aria-hidden className="size-3" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
