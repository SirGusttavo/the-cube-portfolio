"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Cpu,
  GitBranch,
  Layers,
  PlayCircle,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Chip, Eyebrow, ExternalLink, buttonClass } from "@/components/interface/ui";
import {
  SYNAPSE_CAPABILITIES,
  SYNAPSE_ENGINEERING_PRINCIPLES,
  SYNAPSE_EVOLUTION,
  SYNAPSE_METRICS,
  SYNAPSE_PARADIGMS,
  SYNAPSE_TECHNOLOGIES,
  type SynapseReadiness,
} from "@/data/synapseShowcase";
import { useI18n } from "@/i18n/I18nProvider";
import type { Project, ProjectViewTab } from "@/types/content";

function readinessMeta(status: SynapseReadiness, isPt: boolean) {
  switch (status) {
    case "implemented":
      return {
        label: isPt ? "Implementado" : "Implemented",
        cls: "border-success/45 bg-success/10 text-success",
        icon: CheckCircle2,
      };
    case "prepared":
      return {
        label: isPt ? "Infra pronta · opt-in" : "Infra ready · opt-in",
        cls: "border-info/45 bg-info/10 text-info",
        icon: Wrench,
      };
    case "partial":
      return {
        label: isPt ? "Parcial" : "Partial",
        cls: "border-accent/45 bg-accent/10 text-accent-light",
        icon: Clock,
      };
    default:
      return {
        label: isPt ? "Planejado" : "Planned",
        cls: "border-line/70 bg-white/[0.04] text-ink-muted",
        icon: Clock,
      };
  }
}

/**
 * Apresentação dedicada do SYNAPSE na aba Visão Geral do Project Explorer.
 * Narrativa: O que é → Diferencial → Capacidades → Engenharia → Evolução → Repositório.
 */
export function SynapseOverview({
  project,
  onChangeSubtab,
}: {
  project: Project;
  onChangeSubtab: (tab: ProjectViewTab) => void;
}) {
  const { t, locale } = useI18n();
  const isPt = locale === "pt-BR";
  const [activeCapId, setActiveCapId] = useState<string>(SYNAPSE_CAPABILITIES[0].id);

  const selectedCap =
    SYNAPSE_CAPABILITIES.find((c) => c.id === activeCapId) ?? SYNAPSE_CAPABILITIES[0];

  return (
    <div className="min-w-0 space-y-5">
      {/* 1. Hero conceitual & tese orientadora */}
      <section className="min-w-0 space-y-3.5 rounded-xl border border-accent/40 bg-gradient-to-br from-accent/[0.09] via-black/55 to-white/[0.02] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck aria-hidden className="size-4 shrink-0 text-accent" />
            <Eyebrow>SYNAPSE — AUTONOMOUS AI WORKSPACE</Eyebrow>
          </div>
          <span className="rounded-md border border-success/45 bg-success/10 px-2 py-0.5 font-mono text-[10px] text-success">
            {isPt ? "Stage 6.4 · Auditado" : "Stage 6.4 · Audited"}
          </span>
        </div>

        <blockquote className="border-l-2 border-accent pl-3 font-display text-base leading-snug font-semibold break-words text-ink sm:text-lg">
          {isPt
            ? "A IA planeja e decide. O SYNAPSE governa, executa, verifica e registra."
            : "AI plans and decides. SYNAPSE governs, executes, verifies, and records."}
        </blockquote>

        <p className="text-xs leading-relaxed break-words text-ink-secondary sm:text-sm">
          {isPt
            ? "Infraestrutura em TypeScript e Node.js projetada para conectar modelos de IA, agentes, ferramentas locais, conhecimento e governança em um workspace unificado — transformando objetivos em WorkOrders executáveis com permissões default-deny, aprovações humanas e trilha de auditoria persistente."
            : "TypeScript & Node.js infrastructure designed to connect AI models, agents, local tools, knowledge, and governance inside a unified workspace — turning requests into executable WorkOrders with default-deny policies, human approvals, and persistent auditability."}
        </p>

        {/* Métricas verificadas no repositório */}
        <dl className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4">
          {SYNAPSE_METRICS.map((m) => (
            <div
              key={m.id}
              className="min-w-0 rounded-lg border border-line/55 bg-black/45 p-2.5"
            >
              <dt className="font-mono text-[9.5px] text-ink-muted uppercase">
                {isPt ? m.label.pt : m.label.en}
              </dt>
              <dd className="mt-0.5 font-display text-lg font-semibold text-accent-light">
                {m.value}
              </dd>
              <p className="mt-0.5 text-[10px] leading-snug break-words text-ink-secondary">
                {isPt ? m.detail.pt : m.detail.en}
              </p>
            </div>
          ))}
        </dl>

        {/* Atalhos diretos para Live Demo e Arquitetura 8 camadas */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => onChangeSubtab("demo")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-accent bg-accent/18 px-3 py-1.5 text-xs font-medium text-ink transition-all hover:bg-accent/28 active:scale-[0.98]"
          >
            <PlayCircle aria-hidden className="size-3.5 text-accent" />
            {isPt ? "Executar Workflow Simulator" : "Launch Workflow Simulator"}
          </button>
          <button
            type="button"
            onClick={() => onChangeSubtab("architecture")}
            className={buttonClass}
          >
            <Layers aria-hidden className="size-3.5 text-accent" />
            {isPt ? "Explorar 8 camadas da arquitetura" : "Explore 8-layer architecture"}
          </button>
          <ExternalLink
            href={project.repository}
            newTabLabel={t("common.newTab")}
            className={buttonClass}
          >
            {t("common.viewRepo")}
          </ExternalLink>
        </div>
      </section>

      {/* 2. Problema vs. Solução + Diferencial (Chatbot vs Agregador vs SYNAPSE) */}
      <section className="min-w-0 space-y-3">
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <div className="min-w-0 space-y-1 rounded-xl border border-line/50 bg-white/[0.02] p-3.5">
            <Eyebrow>{t("projects.labels.problem")}</Eyebrow>
            <p className="text-xs leading-relaxed break-words text-ink-secondary">
              {t("projects.synapse.problem")}
            </p>
          </div>
          <div className="min-w-0 space-y-1 rounded-xl border border-line/50 bg-white/[0.02] p-3.5">
            <Eyebrow>{t("projects.labels.solution")}</Eyebrow>
            <p className="text-xs leading-relaxed break-words text-ink-secondary">
              {t("projects.synapse.solution")}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Eyebrow>
            {isPt
              ? "Por que vai além de um chatbot ou agregador de modelos"
              : "Why it goes beyond a chatbot or model aggregator"}
          </Eyebrow>
          <div className="grid min-w-0 gap-2.5 md:grid-cols-3">
            {SYNAPSE_PARADIGMS.map((p) => (
              <div
                key={p.id}
                className={`min-w-0 space-y-2 rounded-xl border p-3 ${
                  p.highlight
                    ? "border-accent/55 bg-accent/[0.07]"
                    : "border-line/50 bg-black/30"
                }`}
              >
                <div>
                  <h4
                    className={`font-display text-xs font-semibold sm:text-sm ${
                      p.highlight ? "text-accent-light" : "text-ink"
                    }`}
                  >
                    {isPt ? p.title.pt : p.title.en}
                  </h4>
                  <p className="font-mono text-[10px] text-ink-muted">
                    {isPt ? p.subtitle.pt : p.subtitle.en}
                  </p>
                </div>
                <ul className="space-y-1 text-[11px] leading-relaxed text-ink-secondary">
                  {(isPt ? p.traits.pt : p.traits.en).map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <span
                        aria-hidden
                        className={`mt-1.5 size-1 shrink-0 rounded-full ${
                          p.highlight ? "bg-accent" : "bg-ink-muted"
                        }`}
                      />
                      <span className="min-w-0 flex-1 break-words">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Capacidades concretas verificadas no código */}
      <section className="min-w-0 space-y-3 rounded-xl border border-line/60 bg-white/[0.02] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Eyebrow>
            {isPt ? "Capacidades concretas do sistema" : "Concrete system capabilities"}
          </Eyebrow>
          <span className="font-mono text-[10px] text-ink-muted">
            {isPt ? "Selecione um domínio" : "Select a domain"}
          </span>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-1.5 sm:grid-cols-3">
          {SYNAPSE_CAPABILITIES.map((cap) => {
            const active = cap.id === selectedCap.id;
            const badge = readinessMeta(cap.status, isPt);
            const StatusIcon = badge.icon;
            return (
              <button
                key={cap.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCapId(cap.id)}
                className={`flex min-w-0 flex-col rounded-lg border p-2.5 text-left transition-all ${
                  active
                    ? "border-accent bg-accent/14 text-ink"
                    : "border-line/50 bg-black/30 text-ink-secondary hover:border-accent/50 hover:text-ink"
                }`}
              >
                <span className="flex w-full items-center justify-between gap-1 font-mono text-[9.5px]">
                  <StatusIcon
                    aria-hidden
                    className={`size-3 shrink-0 ${
                      cap.status === "implemented" ? "text-success" : "text-info"
                    }`}
                  />
                  <span className="truncate text-ink-muted">{badge.label}</span>
                </span>
                <span className="mt-1 truncate font-display text-xs font-semibold">
                  {cap.title}
                </span>
              </button>
            );
          })}
        </div>

        <div
          aria-live="polite"
          className="space-y-2 rounded-lg border border-line/50 bg-black/40 p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-sm font-semibold text-ink">
              {selectedCap.title}
            </h4>
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                readinessMeta(selectedCap.status, isPt).cls
              }`}
            >
              {readinessMeta(selectedCap.status, isPt).label}
            </span>
          </div>
          <p className="text-xs leading-relaxed break-words text-ink-secondary">
            {isPt ? selectedCap.summary.pt : selectedCap.summary.en}
          </p>
          <ul className="space-y-1 text-xs text-ink">
            {(isPt ? selectedCap.highlights.pt : selectedCap.highlights.en).map((h) => (
              <li key={h} className="flex items-start gap-2">
                <span
                  aria-hidden
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent"
                />
                <span className="min-w-0 flex-1 break-words">{h}</span>
              </li>
            ))}
          </ul>
          {selectedCap.caveat && (
            <p className="rounded-md border border-line/50 bg-white/[0.02] px-2.5 py-1.5 font-mono text-[10.5px] break-words text-ink-muted">
              {isPt ? selectedCap.caveat.pt : selectedCap.caveat.en}
            </p>
          )}
        </div>
      </section>

      {/* 4. Tecnologias & Decisões de Engenharia */}
      <section className="min-w-0 space-y-3 rounded-xl border border-line/60 bg-white/[0.02] p-3.5 sm:p-4">
        <div className="flex items-center gap-2">
          <Cpu aria-hidden className="size-4 text-accent" />
          <Eyebrow>
            {isPt
              ? "Tecnologias reais & decisões de engenharia"
              : "Verified stack & engineering decisions"}
          </Eyebrow>
        </div>

        <ul className="flex flex-wrap gap-1.5">
          {SYNAPSE_TECHNOLOGIES.map((tech) => (
            <li key={tech}>
              <Chip>{tech}</Chip>
            </li>
          ))}
        </ul>

        <div className="grid min-w-0 gap-2 sm:grid-cols-2">
          {SYNAPSE_ENGINEERING_PRINCIPLES.map((item) => (
            <div
              key={item.id}
              className="min-w-0 rounded-lg border border-line/45 bg-black/35 p-2.5"
            >
              <p className="font-mono text-[11px] font-medium text-ink">
                {isPt ? item.title.pt : item.title.en}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed break-words text-ink-secondary">
                {isPt ? item.detail.pt : item.detail.en}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Evolução incremental & Roadmap real */}
      <section className="min-w-0 space-y-3 rounded-xl border border-line/60 bg-white/[0.02] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch aria-hidden className="size-4 text-accent" />
            <Eyebrow>
              {isPt
                ? "Evolução arquitetural & próximos objetivos"
                : "Architectural evolution & next milestones"}
            </Eyebrow>
          </div>
          <span className="font-mono text-[10px] text-ink-muted">
            {isPt ? "18 ADRs documentados" : "18 documented ADRs"}
          </span>
        </div>

        <ol className="space-y-2">
          {SYNAPSE_EVOLUTION.map((ev) => {
            const badge = readinessMeta(ev.status, isPt);
            return (
              <li
                key={ev.id}
                className={`min-w-0 rounded-lg border p-3 ${
                  ev.status === "planned"
                    ? "border-dashed border-line/70 bg-black/25"
                    : "border-line/50 bg-black/40"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10.5px] font-semibold text-accent">
                      {ev.stage}
                    </span>
                    <span className="font-display text-xs font-semibold text-ink sm:text-sm">
                      {isPt ? ev.title.pt : ev.title.en}
                    </span>
                  </div>
                  <span
                    className={`rounded border px-1.5 py-0.5 font-mono text-[9.5px] ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed break-words text-ink-secondary">
                  {isPt ? ev.summary.pt : ev.summary.en}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {ev.deliverables.map((d) => (
                    <Chip key={d}>{d}</Chip>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 6. Participação & Repositório */}
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <section className="min-w-0 space-y-1 rounded-xl border border-line/50 bg-white/[0.02] p-3.5">
          <Eyebrow>{t("projects.labels.participation")}</Eyebrow>
          <p className="text-xs leading-relaxed break-words text-ink-secondary">
            {t("projects.synapse.participation")}
          </p>
        </section>
        <section className="min-w-0 space-y-1 rounded-xl border border-accent/35 bg-accent/[0.04] p-3.5">
          <Eyebrow>{t("projects.labels.results")}</Eyebrow>
          <p className="text-xs leading-relaxed break-words text-ink">
            {t("projects.synapse.results")}
          </p>
        </section>
      </div>
    </div>
  );
}
