"use client";

import { useState } from "react";
import { ArrowUpRight, LayoutGrid, Network } from "lucide-react";
import { Eyebrow } from "@/components/interface/ui";
import { useWindows } from "@/contexts/WindowManager";
import { projects } from "@/data/projects";
import { techCategoryOrder, technologies } from "@/data/technologies";
import { useI18n } from "@/i18n/I18nProvider";
import type { ProjectId, TechUsageContext } from "@/types/content";

type FilterValue = "all" | TechUsageContext;
type ViewMode = "list" | "map";

const CONTEXT_DOT: Record<TechUsageContext, string> = {
  professional: "bg-accent",
  project: "bg-info",
  study: "bg-ink-muted",
};

const FILTERS: readonly FilterValue[] = ["all", "professional", "project", "study"];

export function TechApp() {
  const { t, locale } = useI18n();
  const { openProject } = useWindows();
  const [filter, setFilter] = useState<FilterValue>("all");
  const [view, setView] = useState<ViewMode>("list");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusedProjectId, setFocusedProjectId] = useState<ProjectId | null>(null);
  const isPt = locale === "pt-BR";

  const visibleTech =
    filter === "all" ? technologies : technologies.filter((x) => x.context === filter);
  const mappedTech = visibleTech.filter((x) => (x.usedIn?.length ?? 0) > 0);
  const selected = visibleTech.find((x) => x.id === selectedId) ?? null;
  const linkedProjects = (selected?.usedIn ?? [])
    .map((id) => projects.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const usageItems = selected
    ? ((locale === "pt-BR" ? selected.usagePt : selected.usageEn) ?? [])
    : [];

  const countFor = (f: FilterValue) =>
    f === "all"
      ? technologies.length
      : technologies.filter((x) => x.context === f).length;

  return (
    <div className="min-w-0 space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 flex-1 text-xs break-words text-ink-secondary">
          {t("tech.intro")}
        </p>

        {/* Alternância integrada: Lista por Categoria | Mapa de Conexões */}
        <div
          role="group"
          aria-label={isPt ? "Modo de visualização" : "View mode"}
          className="flex shrink-0 rounded-lg border border-line/65 bg-black/40 p-0.5 text-[11px]"
        >
          <button
            type="button"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono transition-colors ${
              view === "list" ? "bg-accent/20 text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <LayoutGrid aria-hidden className="size-3 text-accent" />
            {isPt ? "Lista" : "List"}
          </button>
          <button
            type="button"
            aria-pressed={view === "map"}
            onClick={() => setView("map")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono transition-colors ${
              view === "map" ? "bg-accent/20 text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <Network aria-hidden className="size-3 text-accent" />
            {isPt ? "Mapa" : "Map"}
          </button>
        </div>
      </div>

      {/* Filtro explícito pelos 3 níveis de experiência real */}
      <div
        role="group"
        aria-label={t("tech.filterLabel")}
        className="flex flex-wrap gap-1.5"
      >
        {FILTERS.map((f) => {
          const active = filter === f;
          const label = f === "all" ? t("tech.filterAll") : t(`tech.contexts.${f}`);
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setFilter(f);
                setSelectedId(null);
                setFocusedProjectId(null);
              }}
              className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition-colors ${
                active
                  ? "border-accent bg-accent/14 text-ink"
                  : "border-line/60 bg-white/[0.02] text-ink-secondary hover:border-accent/55 hover:text-ink"
              }`}
            >
              {f !== "all" && (
                <span
                  aria-hidden
                  className={`size-1.5 shrink-0 rounded-full ${CONTEXT_DOT[f]}`}
                />
              )}
              <span className="truncate">{label}</span>
              <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                {countFor(f)}
              </span>
            </button>
          );
        })}
      </div>

      {view === "map" ? (
        <TechConnectionMap
          items={mappedTech}
          selectedTechId={selectedId}
          focusedProjectId={focusedProjectId}
          onSelectTech={(id) => {
            setFocusedProjectId(null);
            setSelectedId((cur) => (cur === id ? null : id));
          }}
          onSelectProject={(id) => {
            setSelectedId(null);
            setFocusedProjectId((cur) => (cur === id ? null : id));
          }}
          onOpenProject={openProject}
          isPt={isPt}
        />
      ) : (
        techCategoryOrder.map((category) => {
          const items = visibleTech.filter((x) => x.category === category);
          if (items.length === 0) return null;
          return (
            <section
              key={category}
              aria-labelledby={`tech-${category}`}
              className="min-w-0 space-y-2"
            >
              <Eyebrow>
                <span id={`tech-${category}`}>{t(`tech.categories.${category}`)}</span>
              </Eyebrow>
              <ul className="flex flex-wrap gap-2">
                {items.map((tech) => {
                  const active = tech.id === selectedId;
                  return (
                    <li key={tech.id} className="max-w-full">
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedId(active ? null : tech.id)}
                        className={`flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-all active:scale-[0.98] sm:px-3 ${
                          active
                            ? "border-accent bg-accent/12 text-ink"
                            : "border-line/60 text-ink-secondary hover:border-accent/60 hover:text-ink"
                        }`}
                      >
                        <span
                          aria-hidden
                          className={`size-1.5 shrink-0 rounded-full ${CONTEXT_DOT[tech.context]}`}
                        />
                        <span className="break-words">{tech.name}</span>
                        {tech.levelNote === "basic" && (
                          <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                            ({t("tech.levelBasic")})
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}

      {/* Explorador interativo da tecnologia selecionada */}
      <div
        aria-live="polite"
        className="min-h-20 min-w-0 rounded-xl border border-line/55 bg-white/[0.02] p-3.5 text-sm sm:p-4"
      >
        {selected ? (
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display text-base font-semibold break-words text-ink">
                {selected.name}
              </p>
              <span className="rounded border border-line/60 px-1.5 py-0.5 font-mono text-[10px] text-accent-light">
                {t(`tech.contexts.${selected.context}`)}
              </span>
              {selected.levelNote === "basic" && (
                <span className="font-mono text-[10px] text-ink-muted">
                  · {t("tech.levelBasic")}
                </span>
              )}
            </div>

            <p className="text-xs break-words text-ink-muted">
              {t(`tech.categories.${selected.category}`)}
            </p>

            {usageItems.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-mono text-[10px] tracking-[0.16em] text-accent uppercase">
                  {t("tech.usageTitle")}
                </p>
                <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed break-words text-ink-secondary">
                  {usageItems.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            )}

            {linkedProjects.length > 0 && (
              <div className="space-y-1.5 pt-0.5">
                <p className="font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase">
                  {t("tech.usedIn")}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {linkedProjects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => openProject(proj.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-accent/45 bg-accent/10 px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-accent/20"
                    >
                      {t("tech.openProject", { project: proj.name })}
                      <ArrowUpRight aria-hidden className="size-3 shrink-0 text-accent" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-ink-muted">{t("tech.selectHint")}</p>
        )}
      </div>

      <p className="text-[11px] leading-relaxed break-words text-ink-muted">
        {t("tech.legend")}
      </p>
    </div>
  );
}

/**
 * Mapa visual bipartido conectando tecnologias documentadas aos projetos reais.
 * Usa SVG puro com curvas Bézier sem bibliotecas de grafo externas.
 */
function TechConnectionMap({
  items,
  selectedTechId,
  focusedProjectId,
  onSelectTech,
  onSelectProject,
  onOpenProject,
  isPt,
}: {
  items: typeof technologies;
  selectedTechId: string | null;
  focusedProjectId: ProjectId | null;
  onSelectTech: (id: string) => void;
  onSelectProject: (id: ProjectId) => void;
  onOpenProject: (id: ProjectId) => void;
  isPt: boolean;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-line/50 bg-black/30 p-4 text-xs text-ink-muted">
        {isPt
          ? "Nenhuma tecnologia deste filtro está vinculada diretamente a um projeto catalogado."
          : "No technologies in this filter are directly linked to a cataloged project."}
      </p>
    );
  }

  const rowH = 34;
  const svgH = Math.max(items.length * rowH, projects.length * 52, 220);

  const techY = (idx: number) => ((idx + 0.5) / items.length) * svgH;
  const projY = (idx: number) => ((idx + 0.5) / projects.length) * svgH;

  const isEdgeHighlighted = (techId: string, projId: ProjectId) => {
    if (selectedTechId) return techId === selectedTechId;
    if (focusedProjectId) return projId === focusedProjectId;
    return false;
  };
  const anySelection = Boolean(selectedTechId || focusedProjectId);

  return (
    <section className="min-w-0 space-y-2.5 rounded-xl border border-line/55 bg-black/35 p-2.5 sm:p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Eyebrow>
          {isPt
            ? "Mapa de Conexões · Stack → Projetos"
            : "Connection Map · Stack → Projects"}
        </Eyebrow>
        <span className="font-mono text-[10px] break-words text-ink-muted">
          {isPt
            ? "Clique em uma tecnologia ou projeto para destacar conexões"
            : "Click a technology or project to highlight connections"}
        </span>
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(28px,0.45fr)_minmax(0,1fr)] items-stretch gap-1 sm:grid-cols-[minmax(115px,1fr)_minmax(72px,0.9fr)_minmax(115px,1fr)]">
        {/* Coluna esquerda: Tecnologias */}
        <div className="flex min-w-0 flex-col justify-around gap-1">
          {items.map((tech) => {
            const active =
              tech.id === selectedTechId ||
              (focusedProjectId !== null &&
                (tech.usedIn?.includes(focusedProjectId) ?? false));
            return (
              <button
                key={tech.id}
                type="button"
                aria-pressed={tech.id === selectedTechId}
                onClick={() => onSelectTech(tech.id)}
                className={`flex min-w-0 items-center gap-1.5 rounded-lg border px-1.5 py-1 text-left text-[10.5px] transition-all sm:px-2 sm:text-[11px] ${
                  active
                    ? "border-accent bg-accent/15 text-ink"
                    : anySelection
                      ? "border-line/35 bg-white/[0.01] text-ink-muted/60 hover:text-ink"
                      : "border-line/55 bg-white/[0.02] text-ink-secondary hover:border-accent/55 hover:text-ink"
                }`}
              >
                <span
                  aria-hidden
                  className={`size-1.5 shrink-0 rounded-full ${CONTEXT_DOT[tech.context]}`}
                />
                <span className="truncate">{tech.name}</span>
              </button>
            );
          })}
        </div>

        {/* SVG central de conexões */}
        <svg
          aria-hidden
          viewBox={`0 0 120 ${svgH}`}
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
        >
          {items.map((tech, tIdx) =>
            (tech.usedIn ?? []).map((projId) => {
              const pIdx = projects.findIndex((p) => p.id === projId);
              if (pIdx < 0) return null;
              const y1 = techY(tIdx);
              const y2 = projY(pIdx);
              const highlighted = isEdgeHighlighted(tech.id, projId);
              return (
                <path
                  key={`${tech.id}-${projId}`}
                  d={`M 2 ${y1} C 52 ${y1}, 68 ${y2}, 118 ${y2}`}
                  fill="none"
                  stroke={highlighted ? "#ff7900" : "#4b5563"}
                  strokeWidth={highlighted ? 1.8 : 0.9}
                  strokeOpacity={highlighted ? 0.92 : anySelection ? 0.14 : 0.42}
                />
              );
            }),
          )}
        </svg>

        {/* Coluna direita: Projetos */}
        <div className="flex min-w-0 flex-col justify-around gap-1.5">
          {projects.map((proj) => {
            const linkedToSelectedTech =
              selectedTechId !== null &&
              (items.find((x) => x.id === selectedTechId)?.usedIn?.includes(proj.id) ??
                false);
            const active = focusedProjectId === proj.id || linkedToSelectedTech;
            return (
              <div
                key={proj.id}
                className={`flex min-w-0 items-center justify-between gap-1 rounded-lg border px-1.5 py-1.5 transition-all sm:px-2 ${
                  active
                    ? "border-accent bg-accent/15 text-ink"
                    : anySelection
                      ? "border-line/35 bg-white/[0.01] text-ink-muted/60"
                      : "border-line/55 bg-white/[0.02] text-ink-secondary"
                }`}
              >
                <button
                  type="button"
                  aria-pressed={focusedProjectId === proj.id}
                  onClick={() => onSelectProject(proj.id)}
                  className="min-w-0 flex-1 truncate text-left font-mono text-[10.5px] font-medium hover:text-ink sm:text-[11px]"
                >
                  {proj.name}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProject(proj.id)}
                  title={proj.name}
                  aria-label={`${isPt ? "Abrir" : "Open"} ${proj.name}`}
                  className="grid size-5 shrink-0 place-items-center rounded text-accent hover:bg-accent/20"
                >
                  <ArrowUpRight aria-hidden className="size-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
