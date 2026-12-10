"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Layers, ShieldCheck, Wrench } from "lucide-react";
import { Chip, Eyebrow } from "@/components/interface/ui";
import {
  SYNAPSE_ARCHITECTURE_LAYERS,
  type SynapseReadiness,
} from "@/data/synapseShowcase";
import { useI18n } from "@/i18n/I18nProvider";

function statusStyle(status: SynapseReadiness, isPt: boolean) {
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
    default:
      return {
        label: isPt ? "Planejado" : "Planned",
        cls: "border-line/70 bg-white/[0.04] text-ink-muted",
        icon: Clock,
      };
  }
}

/**
 * Arquitetura interativa em 8 camadas conceituais do SYNAPSE.
 * Agrupada hierarquicamente (Inteligência & Orquestração · Fundação & Execução · Governança & Persistência),
 * destacando conexões diretas ao clicar em qualquer camada.
 */
export function SynapseArchitectureView() {
  const { t, locale } = useI18n();
  const isPt = locale === "pt-BR";
  const [selectedId, setSelectedId] = useState<string>("workflow-autonomy");

  const current =
    SYNAPSE_ARCHITECTURE_LAYERS.find((l) => l.id === selectedId) ??
    SYNAPSE_ARCHITECTURE_LAYERS[0];
  const currentStatus = statusStyle(current.status, isPt);

  const tiers: Array<{
    key: "intelligence" | "foundation" | "governance";
    label: string;
  }> = [
    {
      key: "intelligence",
      label: isPt
        ? "Camada cognitiva, agentes, autonomia & conhecimento"
        : "Intelligence, agents, autonomy & knowledge",
    },
    {
      key: "foundation",
      label: isPt
        ? "Núcleo runtime, execução governada & integrações"
        : "Core runtime, governed execution & integrations",
    },
    {
      key: "governance",
      label: isPt
        ? "Segurança default-deny, auditoria & persistência transacional"
        : "Default-deny security, audit & transactional persistence",
    },
  ];

  return (
    <section
      aria-label={t("projects.architecture.title")}
      className="min-w-0 space-y-4 rounded-xl border border-line/60 bg-white/[0.02] p-3.5 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck aria-hidden className="size-4 shrink-0 text-accent" />
          <Eyebrow>
            {isPt
              ? "Arquitetura interativa · 8 camadas"
              : "Interactive architecture · 8 layers"}
          </Eyebrow>
        </div>
        <span className="font-mono text-[10px] break-words text-ink-muted">
          {isPt
            ? "33 módulos acíclicos · 0 ciclos (Stage 6.4)"
            : "33 acyclic modules · 0 cycles (Stage 6.4)"}
        </span>
      </div>

      <p className="text-xs leading-relaxed break-words text-ink-secondary">
        {isPt
          ? "Selecione qualquer camada para inspecionar sua responsabilidade, componentes reais, conexões diretas com outras camadas e estado atual de implementação."
          : "Select any layer to inspect its responsibility, real components, direct connections to other layers, and verified implementation status."}
      </p>

      {/* Mapa hierárquico interativo das 8 camadas */}
      <div className="space-y-3">
        {tiers.map((tier) => {
          const layers = SYNAPSE_ARCHITECTURE_LAYERS.filter((l) => l.group === tier.key);
          return (
            <div
              key={tier.key}
              className="space-y-1.5 rounded-xl border border-line/45 bg-black/30 p-2.5"
            >
              <p className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.14em] text-ink-muted uppercase">
                <Layers aria-hidden className="size-3 text-accent/80" />
                <span>{tier.label}</span>
              </p>
              <div
                className={`grid min-w-0 gap-2 ${
                  layers.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"
                }`}
              >
                {layers.map((layer) => {
                  const active = layer.id === current.id;
                  const isConnected = current.connectsTo.includes(layer.id);
                  const st = statusStyle(layer.status, isPt);
                  const StIcon = st.icon;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedId(layer.id)}
                      className={`flex min-w-0 flex-col rounded-lg border px-3 py-2.5 text-left transition-all active:scale-[0.985] ${
                        active
                          ? "border-accent bg-accent/16 text-ink shadow-[0_0_22px_-10px_rgba(255,121,0,0.75)]"
                          : isConnected
                            ? "border-accent/55 bg-accent/[0.06] text-ink"
                            : "border-line/55 bg-black/40 text-ink-secondary hover:border-accent/50 hover:text-ink"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1 font-mono text-[10px]">
                        <span className="text-accent">
                          {layer.code}
                          {isConnected && !active ? " · ⇄" : ""}
                        </span>
                        <StIcon
                          aria-hidden
                          className={`size-3 shrink-0 ${
                            layer.status === "implemented" ? "text-success" : "text-info"
                          }`}
                        />
                      </div>
                      <span className="mt-1 font-display text-xs font-semibold break-words text-ink">
                        {layer.name}
                      </span>
                      <span className="mt-0.5 line-clamp-1 font-mono text-[9.5px] text-ink-muted">
                        {layer.components[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Painel detalhado da camada selecionada */}
      <div
        aria-live="polite"
        className="min-w-0 space-y-3.5 rounded-xl border border-accent/40 bg-black/45 p-3.5 sm:p-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <span className="font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
              LAYER {current.code} ·{" "}
              {isPt ? current.statusNote.pt : current.statusNote.en}
            </span>
            <h4 className="mt-0.5 font-display text-base font-semibold break-words text-ink sm:text-lg">
              {current.name}
            </h4>
          </div>
          <span
            className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] ${currentStatus.cls}`}
          >
            {currentStatus.label}
          </span>
        </div>

        <p className="text-xs leading-relaxed break-words text-ink">
          {isPt ? current.responsibility.pt : current.responsibility.en}
        </p>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <div className="min-w-0 space-y-1.5 rounded-lg border border-line/50 bg-white/[0.02] p-3">
            <Eyebrow>{isPt ? "Principais componentes" : "Core components"}</Eyebrow>
            <ul className="flex flex-wrap gap-1.5">
              {current.components.map((comp) => (
                <li key={comp}>
                  <Chip>{comp}</Chip>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 space-y-1.5 rounded-lg border border-line/50 bg-white/[0.02] p-3">
            <Eyebrow>{isPt ? "Exemplos verificados" : "Verified capabilities"}</Eyebrow>
            <ul className="space-y-1 text-xs leading-relaxed text-ink-secondary">
              {(isPt ? current.examples.pt : current.examples.en).map((ex) => (
                <li key={ex} className="flex items-start gap-1.5">
                  <span
                    aria-hidden
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent"
                  />
                  <span className="min-w-0 flex-1 break-words">{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Conexões clicáveis para navegar entre camadas */}
        <div className="min-w-0 space-y-1.5">
          <Eyebrow>
            {isPt ? "Conexões diretas na arquitetura" : "Direct layer connections"}
          </Eyebrow>
          <div className="flex flex-wrap gap-1.5">
            {current.connectsTo.map((targetId) => {
              const target = SYNAPSE_ARCHITECTURE_LAYERS.find((l) => l.id === targetId);
              if (!target) return null;
              return (
                <button
                  key={target.id}
                  type="button"
                  onClick={() => setSelectedId(target.id)}
                  className="max-w-full rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1 text-left font-mono text-[10.5px] break-words text-ink transition-colors hover:bg-accent/20"
                >
                  ⇄ {target.code} · {target.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Nota transparente de fronteiras de ambiente */}
      <p className="rounded-lg border border-line/50 bg-black/30 px-3 py-2 font-mono text-[10px] leading-relaxed break-words text-ink-muted">
        {isPt
          ? "Regra de dependência auditada: src/kernel possui 0 imports de saída e src/modules/* forma um DAG acíclico. Binários locais opcionais (Ollama, FFmpeg, Whisper) e vault Obsidian pessoal permanecem opt-in no host."
          : "Audited dependency rule: src/kernel has 0 outgoing imports and src/modules/* forms an acyclic DAG. Optional host binaries (Ollama, FFmpeg, Whisper) and personal Obsidian vault remain host opt-in."}
      </p>
    </section>
  );
}
