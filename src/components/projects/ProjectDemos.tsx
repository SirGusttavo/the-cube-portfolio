"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Clock,
  Cpu,
  ShieldCheck,
} from "lucide-react";
import { Eyebrow, buttonClass } from "@/components/interface/ui";
import { useWindows } from "@/contexts/WindowManager";
import { useI18n } from "@/i18n/I18nProvider";
import type { TKey } from "@/i18n";
import { COMMAND_NAMES } from "@/lib/terminal/commands";
import type { FlowModuleId, Project } from "@/types/content";

import { FlowInteractiveDemo } from "./FlowInteractiveDemo";

const MODULE_NOTES: Partial<Record<FlowModuleId, TKey[]>> = {
  visconf: ["projects.flow.modules.visconf.note1", "projects.flow.modules.visconf.note2"],
  techlyst: ["projects.flow.modules.techlyst.note1"],
};

/**
 * Demonstrações visuais interativas para os projetos em destaque.
 * Separa de forma transparente simulações conceituais, arquitetura verificada
 * em repositório e telemetria real da sessão atual.
 */
export function ProjectDemo({ project }: { project: Project }) {
  switch (project.demo) {
    case "flow-pipeline":
      return <FlowPipelineDemo project={project} />;
    case "visconf-bom":
      return <VisconfBomDemo />;
    case "synapse-arch":
      return <SynapseArchDemo />;
    case "cube-system":
      return <CubeSystemDemo />;
    default:
      return null;
  }
}

function FlowPipelineDemo({ project }: { project: Project }) {
  const { t } = useI18n();
  const { setActiveProject } = useWindows();
  const modules = project.modules ?? [];
  // Prioriza VISCONF inicialmente por ter simulação interativa rica da interface Tkinter
  const [moduleId, setModuleId] = useState<FlowModuleId>("visconf");
  const current = modules.find((m) => m.id === moduleId) ?? modules[0];
  if (!current) return null;

  const base = `projects.flow.modules.${current.id}` as const;
  const notes = MODULE_NOTES[current.id] ?? [];
  const reductionPct =
    current.beforeMinutes && current.afterMinutes
      ? Math.round((1 - current.afterMinutes / current.beforeMinutes) * 100)
      : null;

  return (
    <section
      aria-label={t("projects.labels.modules")}
      className="min-w-0 space-y-3 rounded-xl border border-line/60 bg-white/[0.02] p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Eyebrow>
          {t("projects.labels.modules")} · {modules.length}
        </Eyebrow>
        <span className="font-mono text-[10px] break-words text-ink-muted">
          {t("projects.labels.demoConceptual")}
        </span>
      </div>

      {/* Seletor de módulos */}
      <ul className="grid min-w-0 grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
        {modules.map((m, idx) => {
          const active = m.id === moduleId;
          const hasInteractiveUi =
            m.id === "visconf" || m.id === "techlyst" || m.id === "lot";
          return (
            <li key={m.id} className="min-w-0">
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setModuleId(m.id)}
                className={`w-full min-w-0 rounded-lg border px-2.5 py-2 text-left transition-all active:scale-[0.985] sm:px-3 ${
                  active
                    ? "border-accent bg-accent/12 text-ink"
                    : "border-line/50 bg-black/25 text-ink-secondary hover:border-accent/55 hover:text-ink"
                }`}
              >
                <span className="flex items-center justify-between gap-1 font-mono text-[10px] text-accent">
                  <span>{String(idx + 1).padStart(2, "0")}</span>
                  {hasInteractiveUi && (
                    <span className="rounded bg-accent/15 px-1 text-[9px] text-accent-light">
                      UI
                    </span>
                  )}
                </span>
                <span className="block truncate text-xs font-medium">{m.name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Painel estruturado do módulo */}
      <div
        aria-live="polite"
        className="min-w-0 space-y-3 rounded-lg border border-line/50 bg-black/35 p-3 sm:p-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold break-words text-ink">
            {current.name}
          </h4>
          <span className="max-w-full rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-xs break-words text-accent-light">
            {t(`${base}.result` as TKey)}
          </span>
        </div>

        {/* Simulador interativo fiel à interface desktop (VISCONF, Techlyst e Lot Miner) */}
        <FlowInteractiveDemo moduleId={current.id} />

        {/* Fluxo visual Entrada -> Processamento -> Saída */}
        <div className="grid min-w-0 gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center">
          <div className="min-w-0 rounded-lg border border-line/50 bg-white/[0.02] p-2.5">
            <span className="block font-mono text-[9.5px] text-ink-muted uppercase">
              01 · INPUT
            </span>
            <span className="mt-0.5 block text-xs break-words text-ink">
              {t(`${base}.input` as TKey)}
            </span>
          </div>
          <ArrowRight
            aria-hidden
            className="mx-auto hidden size-3.5 text-accent sm:block"
          />
          <div className="min-w-0 rounded-lg border border-accent/40 bg-accent/8 p-2.5">
            <span className="block font-mono text-[9.5px] text-accent uppercase">
              02 · PYTHON
            </span>
            <span className="mt-0.5 block text-xs break-words text-ink">
              {t(`${base}.stepProcess` as TKey)}
            </span>
          </div>
          <ArrowRight
            aria-hidden
            className="mx-auto hidden size-3.5 text-accent sm:block"
          />
          <div className="min-w-0 rounded-lg border border-success/40 bg-success/8 p-2.5">
            <span className="block font-mono text-[9.5px] text-success uppercase">
              03 · OUTPUT
            </span>
            <span className="mt-0.5 block text-xs break-words text-ink">
              {t(`${base}.output` as TKey)}
            </span>
          </div>
        </div>

        {/* Ficha completa da métrica: processo, antes, depois, unidade e condições */}
        <dl className="grid min-w-0 gap-2 rounded-lg border border-line/45 bg-white/[0.015] p-3 text-xs sm:grid-cols-2">
          <div className="min-w-0 sm:col-span-2">
            <dt className="font-mono text-[10px] text-ink-muted uppercase">
              {t("projects.labels.process")}
            </dt>
            <dd className="mt-0.5 break-words text-ink">
              {t(`${base}.process` as TKey)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-mono text-[10px] text-ink-muted uppercase">
              {t("projects.labels.before")}
            </dt>
            <dd className="mt-0.5 break-words text-ink-secondary">
              {t(`${base}.before` as TKey)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-mono text-[10px] text-accent uppercase">
              {t("projects.labels.after")}
            </dt>
            <dd className="mt-0.5 font-medium break-words text-ink">
              {t(`${base}.after` as TKey)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-mono text-[10px] text-ink-muted uppercase">
              {t("projects.labels.unit")}
            </dt>
            <dd className="mt-0.5 break-words text-ink-secondary">
              {t(`${base}.unit` as TKey)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-mono text-[10px] text-ink-muted uppercase">
              {t("projects.labels.conditions")}
            </dt>
            <dd className="mt-0.5 break-words text-ink-secondary">
              {t(`${base}.conditions` as TKey)}
            </dd>
          </div>
        </dl>

        {/* Comparação proporcional */}
        {reductionPct !== null && (
          <div className="min-w-0 space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-ink-muted">
              <span className="truncate">{t("projects.labels.beforeAfter")}</span>
              <span className="shrink-0 text-accent">-{reductionPct}%</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-16 shrink-0 truncate text-ink-muted sm:w-24">
                  {t("projects.labels.before")}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-full rounded-full bg-line" />
                </div>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-16 shrink-0 truncate text-accent-light sm:w-24">
                  {t("projects.labels.after")}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-300"
                    style={{ width: `${Math.max(5, 100 - reductionPct)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {current.throughputBadge && (
          <p className="font-mono text-[11px] break-words text-accent-light">
            ⚡ {current.throughputBadge}
          </p>
        )}

        {notes.length > 0 && (
          <ul className="list-disc space-y-0.5 pl-4 text-xs break-words text-ink-secondary">
            {notes.map((n) => (
              <li key={n}>{t(n)}</li>
            ))}
          </ul>
        )}

        {current.caseStudyId && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setActiveProject(current.caseStudyId!)}
              className={buttonClass}
            >
              {t("projects.labels.openVisconfCase")}
              <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-accent" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function VisconfBomDemo() {
  const { t } = useI18n();
  return (
    <section
      aria-label={t("projects.labels.demo")}
      className="min-w-0 space-y-3 rounded-xl border border-accent/40 bg-accent/[0.04] p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award aria-hidden className="size-4 shrink-0 text-accent" />
          <Eyebrow>{t("projects.statuses.awarded")}</Eyebrow>
        </div>
        <span className="font-mono text-[10px] break-words text-ink-muted">
          {t("projects.flow.modules.visconf.note1")}
        </span>
      </div>

      <FlowInteractiveDemo moduleId="visconf" />

      <div className="grid min-w-0 gap-2 sm:grid-cols-3">
        <div className="min-w-0 rounded-lg border border-line/55 bg-black/35 p-3">
          <span className="font-mono text-[10px] text-ink-muted">01 · INPUT</span>
          <p className="mt-1 text-xs break-words text-ink">
            {t("projects.visconf.demoStep1")}
          </p>
        </div>
        <div className="min-w-0 rounded-lg border border-accent/45 bg-accent/10 p-3">
          <span className="font-mono text-[10px] text-accent">02 · RULES</span>
          <p className="mt-1 text-xs break-words text-ink">
            {t("projects.visconf.demoStep2")}
          </p>
        </div>
        <div className="min-w-0 rounded-lg border border-success/45 bg-success/10 p-3">
          <span className="font-mono text-[10px] text-success">03 · OUTPUT</span>
          <p className="mt-1 text-xs break-words text-ink">
            {t("projects.visconf.demoStep3")}
          </p>
        </div>
      </div>

      <p className="font-mono text-[10px] break-words text-ink-muted">
        {t("projects.labels.demoConceptual")}
      </p>
    </section>
  );
}

function SynapseArchDemo() {
  const { t, locale } = useI18n();
  const [stage, setStage] = useState<"implemented" | "planned">("implemented");
  const isPt = locale === "pt-BR";

  const implementedBlocks = isPt
    ? [
        { name: "Config & Zod", detail: "JSON/JSONC + .env isolado" },
        {
          name: "Security Baseline",
          detail: "Redactor, EnvSanitizer, WorkspaceGuard, PolicyEngine (SHA-256)",
        },
        { name: "WorkspaceLock", detail: "FIFO RWLock por workspace canônico" },
        {
          name: "File Manager (7)",
          detail: "list, read, create, edit, search, move, delete",
        },
        { name: "Git Manager (13)", detail: "shell: false + GitPreflight anti-hooks" },
        { name: "Audit & SQLite", detail: "Pino JSON + node:sqlite append-only" },
      ]
    : [
        { name: "Config & Zod", detail: "JSON/JSONC + isolated .env loader" },
        {
          name: "Security Baseline",
          detail: "Redactor, EnvSanitizer, WorkspaceGuard, PolicyEngine (SHA-256)",
        },
        { name: "WorkspaceLock", detail: "Fair FIFO RWLock per canonical workspace" },
        {
          name: "File Manager (7)",
          detail: "list, read, create, edit, search, move, delete",
        },
        { name: "Git Manager (13)", detail: "shell: false + GitPreflight hook defense" },
        { name: "Audit & SQLite", detail: "Pino JSON + append-only node:sqlite trail" },
      ];

  const plannedBlocks = isPt
    ? [
        { name: "Fase 3 · Agent Gateway", detail: "IAgentProvider + sessões no SQLite" },
        {
          name: "Fase 3 · AgentLoop",
          detail: "Tool calling ponta a ponta + CLI interativa",
        },
        {
          name: "Fase 4 · ApprovalBroker",
          detail: "Aprovações condicionais ricas + política por workspace",
        },
        {
          name: "Fase 5 · Multi-Provider",
          detail: "Anthropic / OpenAI / Gemini / Ollama + MCP",
        },
      ]
    : [
        { name: "Phase 3 · Agent Gateway", detail: "IAgentProvider + SQLite sessions" },
        {
          name: "Phase 3 · AgentLoop",
          detail: "End-to-end tool calling + interactive CLI",
        },
        {
          name: "Phase 4 · ApprovalBroker",
          detail: "Rich conditional approvals + per-workspace policies",
        },
        {
          name: "Phase 5 · Multi-Provider",
          detail: "Anthropic / OpenAI / Gemini / Ollama + MCP",
        },
      ];

  const items = stage === "implemented" ? implementedBlocks : plannedBlocks;

  return (
    <section
      aria-label={t("projects.labels.demo")}
      className="min-w-0 space-y-3 rounded-xl border border-line/60 bg-white/[0.02] p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck aria-hidden className="size-4 shrink-0 text-accent" />
          <Eyebrow>SYNAPSE ARCHITECTURE</Eyebrow>
        </div>
        <div className="flex max-w-full flex-wrap rounded-lg border border-line/60 bg-black/40 p-0.5 text-[11px]">
          <button
            type="button"
            aria-pressed={stage === "implemented"}
            onClick={() => setStage("implemented")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
              stage === "implemented"
                ? "bg-accent/20 text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <CheckCircle2 aria-hidden className="size-3 shrink-0 text-success" />
            {t("projects.labels.implemented")}
          </button>
          <button
            type="button"
            aria-pressed={stage === "planned"}
            onClick={() => setStage("planned")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
              stage === "planned"
                ? "bg-accent/20 text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <Clock aria-hidden className="size-3 shrink-0 text-accent" />
            {t("projects.labels.planned")}
          </button>
        </div>
      </div>

      <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.name}
            className={`min-w-0 rounded-lg border p-2.5 ${
              stage === "implemented"
                ? "border-success/30 bg-success/[0.04]"
                : "border-dashed border-line/70 bg-black/30"
            }`}
          >
            <p className="font-mono text-[11px] font-medium break-words text-ink">
              {item.name}
            </p>
            <p className="mt-0.5 text-[11px] break-words text-ink-secondary">
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      <p className="font-mono text-[10px] break-words text-ink-muted">
        {t("projects.labels.demoVerified")}
      </p>
    </section>
  );
}

function CubeSystemDemo() {
  const { t, locale } = useI18n();
  const { exploredFaces, state } = useWindows();
  const isPt = locale === "pt-BR";
  const openCount = state.order.filter(
    (id) => state.windows[id] && !state.windows[id]!.closing,
  ).length;

  const pillars = isPt
    ? [
        {
          key: "EXPLORE",
          role: `Cubo 3D · ${exploredFaces.length}/6 faces visitadas`,
          detail: "56 blocos modulares + seleção por teclado + fallback WebGL",
        },
        {
          key: "DISCOVER",
          role: "Info Cards (4 destaques)",
          detail: "Indicadores expansíveis sem abrir janelas completas",
        },
        {
          key: "BUILD",
          role: `Terminal CLI (${COMMAND_NAMES.length} comandos)`,
          detail: "Consulta direta, architecture, demo, source, compare e resume",
        },
        {
          key: "MANAGE",
          role: `Taskbar · ${openCount} janela(s) ativa(s)`,
          detail: "Empilhamento estável, Ctrl/⌘+K, idioma e identidade sonora",
        },
      ]
    : [
        {
          key: "EXPLORE",
          role: `3D Cube · ${exploredFaces.length}/6 faces visited`,
          detail: "56 modular blocks + keyboard selection + WebGL fallback",
        },
        {
          key: "DISCOVER",
          role: "Info Cards (4 highlights)",
          detail: "Expandable indicators without opening full windows",
        },
        {
          key: "BUILD",
          role: `Terminal CLI (${COMMAND_NAMES.length} commands)`,
          detail: "Direct queries, architecture, demo, source, compare & resume",
        },
        {
          key: "MANAGE",
          role: `Taskbar · ${openCount} active window(s)`,
          detail: "Stable z-index stacking, Ctrl/⌘+K, locale & sound identity",
        },
      ];

  return (
    <section
      aria-label={t("projects.labels.demo")}
      className="min-w-0 space-y-3 rounded-xl border border-line/60 bg-white/[0.02] p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu aria-hidden className="size-4 shrink-0 text-accent" />
          <Eyebrow>
            <span className="normal-case">The Cube</span> · 4-PILLAR SYSTEM
          </Eyebrow>
        </div>
        <span className="font-mono text-[10px] break-words text-success">
          {t("projects.labels.demoLive")}
        </span>
      </div>
      <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        {pillars.map((p) => (
          <div
            key={p.key}
            className="min-w-0 rounded-lg border border-line/50 bg-black/35 p-2.5"
          >
            <span className="font-mono text-[10px] tracking-[0.2em] text-accent">
              {p.key}
            </span>
            <p className="mt-0.5 text-xs font-medium break-words text-ink">{p.role}</p>
            <p className="mt-0.5 text-[11px] break-words text-ink-secondary">
              {p.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
