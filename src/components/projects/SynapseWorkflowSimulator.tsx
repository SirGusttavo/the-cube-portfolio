"use client";

import { useEffect, useState } from "react";
import {
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Terminal,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Chip, Eyebrow, buttonClass } from "@/components/interface/ui";
import {
  SIMULATOR_AGENTS,
  SYNAPSE_SIMULATOR_SCENARIOS,
  type SimulatorAgent,
} from "@/data/synapseShowcase";
import { useI18n } from "@/i18n/I18nProvider";
import { sound } from "@/lib/sound";

type SimStatus =
  "idle" | "running" | "paused" | "awaiting_approval" | "completed" | "rejected";

/**
 * SYNAPSE Workflow Simulator — simulação arquitetural determinística do ciclo
 * operacional governado do SYNAPSE (9 etapas, agentes, PolicyEngine, Context Bridge,
 * gate interativo de aprovação HUMAN e trilha append-only).
 *
 * Não executa chamadas reais a LLMs nem operações no sistema operacional:
 * o LocalApiServer do SYNAPSE é estritamente loopback (127.0.0.1) por invariante de segurança.
 */
export function SynapseWorkflowSimulator() {
  const { locale } = useI18n();
  const isPt = locale === "pt-BR";

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario =
    SYNAPSE_SIMULATOR_SCENARIOS[scenarioIdx] ?? SYNAPSE_SIMULATOR_SCENARIOS[0];
  const steps = scenario.steps;

  const [status, setStatus] = useState<SimStatus>("idle");
  // -1 = ainda não iniciado; 0..8 = índice da última etapa alcançada
  const [currentIdx, setCurrentIdx] = useState<number>(-1);
  const [inspectedIdx, setInspectedIdx] = useState<number>(0);
  const [selectedAgentId, setSelectedAgentId] = useState<SimulatorAgent["id"]>("planner");
  const [showTechDetail, setShowTechDetail] = useState(false);

  const reset = (nextScenarioIdx = scenarioIdx) => {
    setScenarioIdx(nextScenarioIdx);
    setStatus("idle");
    setCurrentIdx(-1);
    setInspectedIdx(0);
    setSelectedAgentId("planner");
  };

  const advanceOneStep = () => {
    if (
      status === "completed" ||
      status === "rejected" ||
      status === "awaiting_approval"
    ) {
      return;
    }
    const nextIdx = currentIdx + 1;
    if (nextIdx >= steps.length) {
      setStatus("completed");
      return;
    }
    const step = steps[nextIdx];
    setCurrentIdx(nextIdx);
    setInspectedIdx(nextIdx);
    setSelectedAgentId(step.agentId);

    if (step.requiresHumanApproval) {
      sound.play("discover");
      setStatus("awaiting_approval");
    } else if (nextIdx === steps.length - 1) {
      sound.play("discover");
      setStatus("completed");
    } else if (status === "idle") {
      setStatus("paused");
    }
  };

  const startOrResume = () => {
    if (status === "completed" || status === "rejected") {
      setCurrentIdx(0);
      setInspectedIdx(0);
      setSelectedAgentId(steps[0].agentId);
      setStatus("running");
      sound.play("click");
      return;
    }
    if (status === "awaiting_approval") return;
    if (currentIdx === -1) {
      setCurrentIdx(0);
      setInspectedIdx(0);
      setSelectedAgentId(steps[0].agentId);
    }
    sound.play("click");
    setStatus("running");
  };

  const handleDecision = (approved: boolean) => {
    if (status !== "awaiting_approval") return;
    if (approved) {
      const lastIdx = steps.length - 1;
      setCurrentIdx(lastIdx);
      setInspectedIdx(lastIdx);
      setSelectedAgentId(steps[lastIdx].agentId);
      setStatus("completed");
      sound.play("discover");
    } else {
      setStatus("rejected");
      sound.play("close");
    }
  };

  useEffect(() => {
    if (status !== "running") return;
    const timer = window.setTimeout(() => {
      const nextIdx = currentIdx + 1;
      if (nextIdx >= steps.length) {
        setStatus("completed");
        return;
      }
      const nextStep = steps[nextIdx];
      setCurrentIdx(nextIdx);
      setInspectedIdx(nextIdx);
      setSelectedAgentId(nextStep.agentId);
      if (nextStep.requiresHumanApproval) {
        sound.play("discover");
        setStatus("awaiting_approval");
      } else if (nextIdx === steps.length - 1) {
        sound.play("discover");
        setStatus("completed");
      }
    }, 950);
    return () => window.clearTimeout(timer);
  }, [status, currentIdx, steps]);

  const activeStep = steps[inspectedIdx] ?? steps[0];
  const activeAgent =
    SIMULATOR_AGENTS.find((a) => a.id === selectedAgentId) ?? SIMULATOR_AGENTS[0];

  const completedCount =
    status === "completed"
      ? steps.length
      : currentIdx < 0
        ? 0
        : status === "awaiting_approval" || status === "rejected"
          ? currentIdx
          : currentIdx + 1;
  const progressPct = Math.round((completedCount / steps.length) * 100);

  const auditEntries = steps.slice(0, Math.max(0, currentIdx + 1)).map((s) => ({
    code: String(s.index).padStart(2, "0"),
    text: s.auditEvent,
    verdict: s.policyVerdict,
  }));
  if (status === "rejected") {
    auditEntries.push({
      code: "08",
      text: "APPROVAL_DENIED · actor=HUMAN · status=BLOCKED · closure=DENIED",
      verdict: "REQUIRE_HUMAN",
    });
  }

  const statusBadge = (() => {
    switch (status) {
      case "running":
        return {
          text: isPt ? "Executando fluxo…" : "Running workflow…",
          cls: "border-accent/55 bg-accent/15 text-accent-light",
        };
      case "awaiting_approval":
        return {
          text: isPt ? "Aguardando aprovação HUMAN" : "Waiting HUMAN approval",
          cls: "border-accent bg-accent/20 text-accent-light",
        };
      case "completed":
        return {
          text: isPt ? "WorkOrder concluída & auditada" : "WorkOrder closed & audited",
          cls: "border-success/50 bg-success/12 text-success",
        };
      case "rejected":
        return {
          text: isPt ? "Bloqueada (aprovação negada)" : "Blocked (approval denied)",
          cls: "border-red-500/50 bg-red-500/12 text-red-300",
        };
      case "paused":
        return {
          text: isPt ? "Pausado" : "Paused",
          cls: "border-line/70 bg-white/[0.04] text-ink-secondary",
        };
      default:
        return {
          text: isPt ? "Pronto para simular" : "Ready to simulate",
          cls: "border-line/70 bg-white/[0.04] text-ink-secondary",
        };
    }
  })();

  return (
    <section
      aria-label="SYNAPSE Workflow Simulator"
      className="min-w-0 space-y-3.5 rounded-xl border border-accent/35 bg-[rgba(10,12,16,0.9)] p-3.5 sm:p-4"
    >
      {/* Cabeçalho + Transparência explícita */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line/50 pb-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck aria-hidden className="size-4 shrink-0 text-accent" />
            <Eyebrow>SYNAPSE WORKFLOW SIMULATOR</Eyebrow>
            <span className="rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[9.5px] text-accent-light">
              {isPt ? "Simulação arquitetural" : "Architectural simulation"}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed break-words text-ink-secondary">
            {isPt
              ? "Demonstração interativa e determinística do ciclo real do SYNAPSE. Sem chamadas a modelos pagos nem acesso ao sistema local — o LocalApiServer real opera apenas em 127.0.0.1."
              : "Interactive deterministic simulation of SYNAPSE's real governed lifecycle. No live LLM calls or OS access — the real LocalApiServer stays strictly loopback-bound (127.0.0.1)."}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-md border px-2 py-1 font-mono text-[10px] ${statusBadge.cls}`}
        >
          {statusBadge.text}
        </span>
      </div>

      {/* Seletor de cenários */}
      <div className="flex flex-wrap items-center gap-1.5">
        {SYNAPSE_SIMULATOR_SCENARIOS.map((sc, idx) => {
          const selected = idx === scenarioIdx;
          return (
            <button
              key={sc.id}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                sound.play("click");
                reset(idx);
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition-colors ${
                selected
                  ? "border-accent bg-accent/15 text-ink"
                  : "border-line/60 bg-black/35 text-ink-secondary hover:border-accent/55 hover:text-ink"
              }`}
            >
              <span className="font-mono text-[10px] text-accent">
                {sc.workOrderId} · {sc.riskLevel}
              </span>
              <span className="ml-1.5">{isPt ? sc.title.pt : sc.title.en}</span>
            </button>
          );
        })}
      </div>

      {/* Prompt da solicitação + Controles */}
      <div className="rounded-xl border border-line/55 bg-black/45 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase">
            {isPt ? "Solicitação do operador" : "Operator request"} ·{" "}
            {scenario.workOrderId}
          </span>
          <span className="font-mono text-[10px] text-accent-light">
            {completedCount}/{steps.length} ({progressPct}%)
          </span>
        </div>
        <p className="mt-1.5 font-display text-sm font-medium break-words text-ink">
          &ldquo;{isPt ? scenario.prompt.pt : scenario.prompt.en}&rdquo;
        </p>

        {/* Barra de progresso */}
        <div
          aria-hidden
          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]"
        >
          <div
            className={`h-full transition-all duration-300 ${
              status === "rejected"
                ? "bg-red-500"
                : status === "completed"
                  ? "bg-success"
                  : "bg-accent"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Botões de controle */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {status === "running" ? (
            <button
              type="button"
              onClick={() => setStatus("paused")}
              className={buttonClass}
            >
              <Pause aria-hidden className="size-3.5 text-accent" />
              {isPt ? "Pausar" : "Pause"}
            </button>
          ) : (
            <button
              type="button"
              disabled={status === "awaiting_approval"}
              onClick={startOrResume}
              className="inline-flex items-center gap-1.5 rounded-lg border border-accent bg-accent/18 px-3 py-1.5 text-xs font-medium text-ink transition-all hover:bg-accent/28 active:scale-[0.98] disabled:opacity-45"
            >
              <Play aria-hidden className="size-3.5 text-accent" />
              {status === "idle"
                ? isPt
                  ? "Iniciar simulação"
                  : "Start simulation"
                : status === "completed" || status === "rejected"
                  ? isPt
                    ? "Executar novamente"
                    : "Run again"
                  : isPt
                    ? "Continuar"
                    : "Resume"}
            </button>
          )}

          <button
            type="button"
            disabled={
              status === "running" ||
              status === "awaiting_approval" ||
              status === "completed" ||
              status === "rejected"
            }
            onClick={advanceOneStep}
            className={`${buttonClass} disabled:opacity-45`}
          >
            <SkipForward aria-hidden className="size-3.5 text-accent" />
            {isPt ? "Próxima etapa" : "Next step"}
          </button>

          <button
            type="button"
            disabled={status === "idle" && currentIdx === -1}
            onClick={() => {
              sound.play("click");
              reset();
            }}
            className={`${buttonClass} disabled:opacity-45`}
          >
            <RotateCcw aria-hidden className="size-3.5 text-ink-muted" />
            {isPt ? "Reiniciar" : "Reset"}
          </button>
        </div>
      </div>

      {/* Gate interativo de Aprovação Humana (Etapa 08) */}
      {status === "awaiting_approval" && (
        <div
          role="alert"
          className="panel-reveal space-y-2.5 rounded-xl border border-accent bg-accent/[0.09] p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserCheck aria-hidden className="size-4 shrink-0 text-accent" />
              <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-accent-light uppercase">
                {isPt
                  ? "ApprovalCenter · Aprovação humana obrigatória"
                  : "ApprovalCenter · Mandatory HUMAN approval"}
              </p>
            </div>
            <span className="rounded border border-accent/45 bg-black/40 px-2 py-0.5 font-mono text-[10px] text-ink-secondary">
              {scenario.approvalDigest}
            </span>
          </div>
          <p className="text-xs leading-relaxed break-words text-ink">
            {isPt ? scenario.approvalAction.pt : scenario.approvalAction.en}
          </p>
          <p className="text-[11px] text-ink-secondary">
            {isPt
              ? "No SYNAPSE, agentes internos e clientes MCP não podem autoaprovar ações mutáveis ou de alto risco. Decida como operador HUMAN:"
              : "In SYNAPSE, internal agents and MCP clients cannot self-approve mutating or high-risk actions. Decide as the HUMAN operator:"}
          </p>
          <div className="flex flex-wrap gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => handleDecision(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-success/65 bg-success/18 px-3 py-1.5 text-xs font-medium text-ink transition-all hover:bg-success/28 active:scale-[0.98]"
            >
              <CheckCircle2 aria-hidden className="size-3.5 text-success" />
              {isPt ? "Aprovar como HUMAN" : "Approve as HUMAN"}
            </button>
            <button
              type="button"
              onClick={() => handleDecision(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/55 bg-red-500/12 px-3 py-1.5 text-xs font-medium text-red-200 transition-all hover:bg-red-500/22 active:scale-[0.98]"
            >
              <XCircle aria-hidden className="size-3.5 text-red-400" />
              {isPt ? "Rejeitar e bloquear" : "Reject & block"}
            </button>
          </div>
        </div>
      )}

      {/* Timeline interativa das 9 etapas */}
      <div className="space-y-2">
        <Eyebrow>
          {isPt
            ? "Timeline de execução (9 etapas — clique para inspecionar)"
            : "Execution timeline (9 stages — click to inspect)"}
        </Eyebrow>
        <ol className="grid min-w-0 grid-cols-1 gap-1.5 sm:grid-cols-3">
          {steps.map((step, idx) => {
            const isSelected = idx === inspectedIdx;
            const isDone =
              status === "completed" ||
              idx < currentIdx ||
              (idx === currentIdx &&
                status !== "awaiting_approval" &&
                status !== "rejected");
            const isWaiting = idx === currentIdx && status === "awaiting_approval";
            const isBlocked = idx === currentIdx && status === "rejected";
            const isPending = idx > currentIdx;

            return (
              <li key={step.id} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setInspectedIdx(idx);
                    setSelectedAgentId(step.agentId);
                  }}
                  className={`flex w-full min-w-0 flex-col rounded-lg border p-2.5 text-left transition-all ${
                    isSelected
                      ? "border-accent bg-accent/14 text-ink"
                      : isBlocked
                        ? "border-red-500/50 bg-red-500/10 text-red-200"
                        : isWaiting
                          ? "border-accent/70 bg-accent/10 text-ink"
                          : isDone
                            ? "border-success/35 bg-success/[0.04] text-ink"
                            : "border-line/50 bg-black/30 text-ink-secondary hover:border-accent/45 hover:text-ink"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1 font-mono text-[10px]">
                    <span className={isPending ? "text-ink-muted" : "text-accent"}>
                      {String(step.index).padStart(2, "0")}
                    </span>
                    {isDone && (
                      <CheckCircle2 aria-hidden className="size-3.5 text-success" />
                    )}
                    {isWaiting && (
                      <ShieldAlert aria-hidden className="size-3.5 text-accent" />
                    )}
                    {isBlocked && (
                      <XCircle aria-hidden className="size-3.5 text-red-400" />
                    )}
                  </div>
                  <span className="mt-1 truncate font-mono text-[11px] font-medium">
                    {step.title}
                  </span>
                  <span className="truncate text-[10.5px] text-ink-muted">
                    {isPt ? step.label.pt : step.label.en}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Painel de inspeção da etapa + Roster de agentes */}
      <div className="grid min-w-0 gap-3 lg:grid-cols-[1.35fr_1fr]">
        {/* Inspeção da etapa selecionada */}
        <div
          aria-live="polite"
          className="min-w-0 space-y-2.5 rounded-xl border border-line/60 bg-black/40 p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-mono text-[10px] tracking-[0.14em] text-accent uppercase">
              {String(activeStep.index).padStart(2, "0")} · {activeStep.title}
            </span>
            <span
              className={`rounded border px-1.5 py-0.5 font-mono text-[9.5px] ${
                activeStep.policyVerdict === "REQUIRE_HUMAN"
                  ? "border-accent/55 bg-accent/15 text-accent-light"
                  : activeStep.policyVerdict === "VERIFIED"
                    ? "border-success/45 bg-success/10 text-success"
                    : "border-line/70 bg-white/[0.04] text-ink-secondary"
              }`}
            >
              POLICY: {activeStep.policyVerdict}
            </span>
          </div>

          <p className="text-xs leading-relaxed break-words text-ink">
            {isPt ? activeStep.summary.pt : activeStep.summary.en}
          </p>

          <dl className="grid gap-2 rounded-lg border border-line/45 bg-white/[0.02] p-2.5 text-[11px] sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="font-mono text-[9.5px] text-ink-muted uppercase">
                {isPt ? "Componente" : "Component"}
              </dt>
              <dd className="mt-0.5 font-mono break-words text-ink">
                {activeStep.component}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-mono text-[9.5px] text-ink-muted uppercase">
                {isPt ? "Ferramenta / Rota" : "Tool / Route"}
              </dt>
              <dd className="mt-0.5 font-mono break-words text-accent-light">
                {activeStep.tool}
              </dd>
            </div>
          </dl>

          {activeStep.contextRef && (
            <p className="flex items-center gap-1.5 font-mono text-[10.5px] break-words text-ink-secondary">
              <Info aria-hidden className="size-3.5 shrink-0 text-accent" />
              <span>
                {isPt ? "Proveniência de contexto:" : "Context provenance:"}{" "}
                <strong className="text-ink">{activeStep.contextRef}</strong>
              </span>
            </p>
          )}

          <button
            type="button"
            aria-expanded={showTechDetail}
            onClick={() => setShowTechDetail((v) => !v)}
            className="inline-flex items-center gap-1 font-mono text-[10.5px] text-accent hover:text-accent-light"
          >
            {showTechDetail ? (
              <ChevronUp aria-hidden className="size-3.5" />
            ) : (
              <ChevronDown aria-hidden className="size-3.5" />
            )}
            {showTechDetail
              ? isPt
                ? "Ocultar detalhes técnicos"
                : "Hide technical details"
              : isPt
                ? "Expandir detalhes técnicos"
                : "Expand technical details"}
          </button>

          {showTechDetail && (
            <p className="rounded-lg border border-line/45 bg-black/50 p-2.5 text-[11px] leading-relaxed break-words text-ink-secondary">
              {isPt ? activeStep.technicalDetail.pt : activeStep.technicalDetail.en}
            </p>
          )}
        </div>

        {/* Agentes envolvidos (selecionáveis) */}
        <div className="min-w-0 space-y-2.5 rounded-xl border border-line/60 bg-black/40 p-3">
          <div className="flex items-center gap-1.5">
            <Bot aria-hidden className="size-3.5 text-accent" />
            <Eyebrow>{isPt ? "Agentes & Papéis" : "Agents & Roles"}</Eyebrow>
          </div>
          <div className="flex flex-wrap gap-1">
            {SIMULATOR_AGENTS.map((ag) => {
              const active = ag.id === selectedAgentId;
              return (
                <button
                  key={ag.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedAgentId(ag.id)}
                  className={`rounded-md border px-2 py-1 font-mono text-[10px] transition-colors ${
                    active
                      ? "border-accent bg-accent/18 text-ink"
                      : "border-line/55 bg-white/[0.02] text-ink-secondary hover:border-accent/50 hover:text-ink"
                  }`}
                >
                  {ag.name}
                </button>
              );
            })}
          </div>
          <div className="space-y-1.5 rounded-lg border border-line/45 bg-white/[0.02] p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <p className="font-display text-xs font-semibold text-ink">
                {activeAgent.name}
              </p>
              <span className="font-mono text-[9.5px] text-accent-light">
                {activeAgent.actorKind}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed break-words text-ink-secondary">
              {isPt ? activeAgent.role.pt : activeAgent.role.en}
            </p>
            <div className="flex flex-wrap gap-1 pt-1">
              {activeAgent.tools.map((tool) => (
                <Chip key={tool}>{tool}</Chip>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Resultado final (quando concluído ou bloqueado) */}
      {status === "completed" && (
        <div className="panel-reveal space-y-1.5 rounded-xl border border-success/45 bg-success/[0.06] p-3">
          <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-success uppercase">
            <CheckCircle2 aria-hidden className="size-3.5" />
            {isPt
              ? "Resultado final registrado (simulação concluída)"
              : "Final recorded output (simulation complete)"}
          </div>
          <ul className="space-y-1 text-xs text-ink">
            {(isPt ? scenario.finalOutput.pt : scenario.finalOutput.en).map((line) => (
              <li key={line} className="flex items-start gap-2">
                <span
                  aria-hidden
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-success"
                />
                <span className="min-w-0 flex-1 break-words">{line}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {status === "rejected" && (
        <div className="panel-reveal space-y-1 rounded-xl border border-red-500/45 bg-red-500/[0.07] p-3 text-xs text-red-200">
          <p className="font-mono text-[10.5px] font-semibold uppercase">
            {isPt
              ? "Fechamento bloqueado (fail-closed)"
              : "Closure blocked (fail-closed)"}
          </p>
          <p className="leading-relaxed text-ink-secondary">
            {isPt
              ? "Como o operador HUMAN rejeitou a etapa mutável, o ApprovalCenter negou o consumo do nonce, nenhum arquivo foi alterado e o WorkOrderOrchestrator bloqueou o fechamento."
              : "Because the HUMAN operator rejected the mutating step, ApprovalCenter denied nonce consumption, no file was modified, and WorkOrderOrchestrator blocked closure."}
          </p>
        </div>
      )}

      {/* Trilha de auditoria append-only */}
      <div className="space-y-1.5 rounded-xl border border-line/55 bg-black/55 p-3">
        <div className="flex items-center gap-1.5">
          <Terminal aria-hidden className="size-3.5 text-accent" />
          <span className="font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase">
            {isPt
              ? "Trilha de auditoria & Handoff Ledger (append-only)"
              : "Audit Trail & Handoff Ledger (append-only)"}
          </span>
        </div>
        {auditEntries.length === 0 ? (
          <p className="font-mono text-[11px] text-ink-muted">
            {isPt
              ? 'Clique em "Iniciar simulação" ou "Próxima etapa" para observar os eventos governados.'
              : 'Click "Start simulation" or "Next step" to observe governed operational events.'}
          </p>
        ) : (
          <ul className="max-h-36 space-y-1 overflow-y-auto font-mono text-[10.5px]">
            {auditEntries.map((entry, idx) => (
              <li
                key={`${entry.code}-${idx}`}
                className="flex items-start gap-2 break-all text-ink-secondary"
              >
                <span className="shrink-0 text-accent">[{entry.code}]</span>
                <span className="min-w-0 flex-1">{entry.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
