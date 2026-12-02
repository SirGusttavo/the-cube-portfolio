"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Play,
  RotateCcw,
  Square,
  Terminal,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import type { FlowModuleId } from "@/types/content";

interface VisconfRow {
  line: "Linha A1" | "Linha A2" | "Linha B1";
  code: string;
  material: string;
  planned: number;
  produced: number;
  stock: number;
  unit: string;
}

const VISCONF_SAMPLE: readonly VisconfRow[] = [
  {
    line: "Linha A1",
    code: "MAT-1001",
    material: "Filme BOPP 30µ (Fictício)",
    planned: 1400,
    produced: 420,
    stock: 310,
    unit: "kg",
  },
  {
    line: "Linha A1",
    code: "MAT-1004",
    material: "Tubete Papelão 45mm (Fictício)",
    planned: 8200,
    produced: 2600,
    stock: 4100,
    unit: "un",
  },
  {
    line: "Linha A2",
    code: "MAT-2012",
    material: "Adesivo Hotmelt H2 (Fictício)",
    planned: 560,
    produced: 180,
    stock: 420,
    unit: "kg",
  },
  {
    line: "Linha B1",
    code: "MAT-3008",
    material: "Caixa Coletiva C-12 (Fictício)",
    planned: 3400,
    produced: 950,
    stock: 800,
    unit: "un",
  },
];

const VISCONF_STEPS_PT = [
  "Plan Reader · Lendo plano_producao_simulado.xlsx",
  "Desconto · Abatendo produção realizada por linha",
  "Explosão · Cruzando estruturas técnicas (BOM)",
  "Pallets · Calculando saldo líquido e estoque",
  "Relatório · Gerando planilha consolidada (~2 min reais)",
] as const;

const VISCONF_STEPS_EN = [
  "Plan Reader · Parsing simulated_production_plan.xlsx",
  "Deduction · Subtracting completed line output",
  "Explosion · Expanding technical BOM structures",
  "Pallets · Computing stock balance & net requirements",
  "Report · Exporting consolidated workbook (~2 min real)",
] as const;

interface LotRow {
  lot: string;
  article: string;
  estWeight: string;
  scaleWeight: string;
  status: "ok" | "review";
}

const LOT_SAMPLE: readonly LotRow[] = [
  {
    lot: "LOT-A101",
    article: "TISSUE-240",
    estWeight: "482.5 kg",
    scaleWeight: "481.9 kg",
    status: "ok",
  },
  {
    lot: "LOT-A102",
    article: "TISSUE-240",
    estWeight: "490.0 kg",
    scaleWeight: "489.4 kg",
    status: "ok",
  },
  {
    lot: "LOT-A103",
    article: "TISSUE-310",
    estWeight: "515.0 kg",
    scaleWeight: "498.2 kg",
    status: "review",
  },
  {
    lot: "LOT-A104",
    article: "TISSUE-240",
    estWeight: "476.0 kg",
    scaleWeight: "475.8 kg",
    status: "ok",
  },
  {
    lot: "LOT-A105",
    article: "TISSUE-310",
    estWeight: "508.4 kg",
    scaleWeight: "508.1 kg",
    status: "ok",
  },
  {
    lot: "LOT-A106",
    article: "TISSUE-180",
    estWeight: "410.2 kg",
    scaleWeight: "392.0 kg",
    status: "review",
  },
  {
    lot: "LOT-A107",
    article: "TISSUE-180",
    estWeight: "412.0 kg",
    scaleWeight: "411.7 kg",
    status: "ok",
  },
  {
    lot: "LOT-A108",
    article: "TISSUE-240",
    estWeight: "488.0 kg",
    scaleWeight: "487.5 kg",
    status: "ok",
  },
];

/**
 * Simulador interativo fiel às interfaces desktop Python/Tkinter do FLOW.
 * Prioriza os 3 módulos de maior impacto visual (VISCONF, Techlyst e Lot Miner)
 * usando exclusivamente dados fictícios e ambiente isolado no navegador.
 */
export function FlowInteractiveDemo({ moduleId }: { moduleId: FlowModuleId }) {
  if (moduleId === "visconf") return <VisconfSimulator />;
  if (moduleId === "techlyst") return <TechlystSimulator />;
  if (moduleId === "lot") return <LotMinerSimulator />;
  return null;
}

function VisconfSimulator() {
  const { locale } = useI18n();
  const isPt = locale === "pt-BR";
  const steps = isPt ? VISCONF_STEPS_PT : VISCONF_STEPS_EN;
  const [datePreset, setDatePreset] = useState<"2d" | "fds">("2d");
  const [lines, setLines] = useState<Record<VisconfRow["line"], boolean>>({
    "Linha A1": true,
    "Linha A2": true,
    "Linha B1": true,
  });
  const [stepIdx, setStepIdx] = useState<number>(-1);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    },
    [],
  );

  const toggleLine = (line: VisconfRow["line"]) => {
    setLines((prev) => ({ ...prev, [line]: !prev[line] }));
  };

  const runPipeline = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    setRunning(true);
    setStepIdx(0);
    let current = 0;
    timerRef.current = window.setInterval(() => {
      current += 1;
      if (current >= steps.length) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setStepIdx(steps.length);
        setRunning(false);
      } else {
        setStepIdx(current);
      }
    }, 340);
  };

  const reset = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setRunning(false);
    setStepIdx(-1);
  };

  const activeRows = VISCONF_SAMPLE.filter((r) => lines[r.line]);
  const completed = stepIdx >= steps.length;

  return (
    <div className="min-w-0 max-w-full space-y-3 rounded-xl border border-accent/35 bg-[#0c0e13] p-3 sm:p-3.5">
      {/* Barra superior estilo janela Tkinter do VISCONF */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/50 pb-2.5">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-semibold break-words text-accent">
            VISCONF · Plan Reader · Desconto · Explosão · Pallets · Relatório
          </p>
          <p className="text-[10px] break-words text-ink-muted">
            {isPt
              ? "Simulação ilustrativa da interface Tkinter (dados fictícios, sem conexão ao SAP)"
              : "Illustrative Tkinter interface simulation (fictional data, no SAP connection)"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={running || activeRows.length === 0}
            onClick={runPipeline}
            className="inline-flex items-center gap-1.5 rounded-lg border border-accent/65 bg-accent/18 px-2.5 py-1 font-mono text-[11px] font-medium text-ink transition-colors hover:bg-accent/28 disabled:opacity-50"
          >
            <Play aria-hidden className="size-3 shrink-0 text-accent" />
            {isPt ? "Executar Pipeline" : "Run Pipeline"}
          </button>
          {stepIdx >= 0 && (
            <button
              type="button"
              onClick={reset}
              aria-label={isPt ? "Reiniciar simulação" : "Reset simulation"}
              className="grid size-7 place-items-center rounded-lg border border-line/60 text-ink-muted hover:border-accent hover:text-ink"
            >
              <RotateCcw aria-hidden className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Controles inspirados nas 3 seções reais do VISCONF */}
      <div className="grid min-w-0 gap-2.5 sm:grid-cols-3">
        <div className="min-w-0 rounded-lg border border-line/45 bg-black/35 p-2.5">
          <span className="block font-mono text-[9.5px] text-accent uppercase">
            1 · {isPt ? "Fonte do Plano" : "Plan Source"}
          </span>
          <p className="mt-1 truncate font-mono text-[11px] text-ink">
            plano_simulado.xlsx
          </p>
          <span className="text-[10px] text-ink-muted">
            {isPt ? "Modo local isolado" : "Isolated local mode"}
          </span>
        </div>

        <div className="min-w-0 rounded-lg border border-line/45 bg-black/35 p-2.5">
          <span className="block font-mono text-[9.5px] text-accent uppercase">
            2 · {isPt ? "Datas de Interesse" : "Target Dates"}
          </span>
          <div className="mt-1.5 flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setDatePreset("2d")}
              className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                datePreset === "2d"
                  ? "border-accent bg-accent/18 text-ink"
                  : "border-line/60 text-ink-muted hover:text-ink"
              }`}
            >
              {isPt ? "Hoje + amanhã" : "Today + 1d"}
            </button>
            <button
              type="button"
              onClick={() => setDatePreset("fds")}
              className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                datePreset === "fds"
                  ? "border-accent bg-accent/18 text-ink"
                  : "border-line/60 text-ink-muted hover:text-ink"
              }`}
            >
              {isPt ? "Sex → Seg" : "Fri → Mon"}
            </button>
          </div>
        </div>

        <div className="min-w-0 rounded-lg border border-line/45 bg-black/35 p-2.5">
          <span className="block font-mono text-[9.5px] text-accent uppercase">
            3 · {isPt ? "Linhas Ativas" : "Active Lines"}
          </span>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {(Object.keys(lines) as Array<VisconfRow["line"]>).map((ln) => (
              <label
                key={ln}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] text-ink-secondary"
              >
                <input
                  type="checkbox"
                  checked={lines[ln]}
                  onChange={() => toggleLine(ln)}
                  className="accent-[#ff7900]"
                />
                <span>{ln}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Progresso e log das 5 etapas */}
      {stepIdx >= 0 && (
        <div className="min-w-0 space-y-1.5 rounded-lg border border-line/50 bg-black/50 p-2.5 font-mono text-[11px]">
          {steps.map((label, idx) => {
            const done = stepIdx > idx;
            const active = stepIdx === idx && running;
            return (
              <div
                key={label}
                className={`flex items-start gap-2 ${
                  done
                    ? "text-success"
                    : active
                      ? "text-accent-light"
                      : "text-ink-muted/60"
                }`}
              >
                <CheckCircle2 aria-hidden className="mt-0.5 size-3 shrink-0" />
                <span className="min-w-0 flex-1 break-words">{label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Tabela de Necessidade Líquida de Insumos */}
      <div className="max-w-full overflow-x-auto rounded-lg border border-line/50 bg-black/35">
        <table className="w-full text-left font-mono text-[11px]">
          <thead className="border-b border-line/50 bg-white/[0.03] text-[10px] text-ink-muted uppercase">
            <tr>
              <th className="px-2.5 py-1.5">{isPt ? "Insumo" : "Material"}</th>
              <th className="px-2 py-1.5 text-right">{isPt ? "Plan." : "Plan"}</th>
              <th className="px-2 py-1.5 text-right">{isPt ? "Abatido" : "Deduct."}</th>
              <th className="px-2 py-1.5 text-right">{isPt ? "Estoque" : "Stock"}</th>
              <th className="px-2.5 py-1.5 text-right text-accent">
                {isPt ? "Necessidade" : "Net Need"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/35 text-ink-secondary">
            {activeRows.map((row) => {
              const mult = datePreset === "fds" ? 1.5 : 1;
              const planned = Math.round(row.planned * mult);
              const net = Math.max(0, planned - row.produced - row.stock);
              return (
                <tr key={row.code}>
                  <td className="px-2.5 py-1.5 text-ink">
                    <span className="text-accent-light">{row.code}</span> · {row.material}
                  </td>
                  <td className="px-2 py-1.5 text-right whitespace-nowrap">{planned}</td>
                  <td className="px-2 py-1.5 text-right whitespace-nowrap">
                    -{row.produced}
                  </td>
                  <td className="px-2 py-1.5 text-right whitespace-nowrap">
                    -{row.stock}
                  </td>
                  <td className="px-2.5 py-1.5 text-right font-semibold whitespace-nowrap">
                    <span className={net > 0 ? "text-accent-light" : "text-success"}>
                      {completed ? `${net} ${row.unit}` : "—"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TechlystSimulator() {
  const { locale } = useI18n();
  const isPt = locale === "pt-BR";
  const [skusText, setSkusText] = useState("20104418\n20104425\n20104439\n20104452");
  const [plant, setPlant] = useState("1000 - Plant-A");
  const [threads, setThreads] = useState<1 | 2 | 3 | 4>(4);
  const [processed, setProcessed] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    },
    [],
  );

  const skuList = skusText
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 6);

  const startExtraction = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    if (skuList.length === 0) return;
    setProcessed([]);
    setRunning(true);
    let idx = 0;
    const intervalMs = Math.max(180, Math.round(720 / threads));
    timerRef.current = window.setInterval(() => {
      const batch = skuList.slice(idx, idx + Math.min(threads, 2));
      idx += batch.length;
      setProcessed((prev) => [...prev, ...batch]);
      if (idx >= skuList.length) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setRunning(false);
      }
    }, intervalMs);
  };

  const throughputLabel =
    threads === 4
      ? "> 180 mat/h (4 threads)"
      : `~${threads * 45} mat/h (${threads} thread${threads > 1 ? "s" : ""})`;

  return (
    <div className="min-w-0 max-w-full space-y-3 rounded-xl border border-accent/35 bg-[#0c0e13] p-3 sm:p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/50 pb-2.5">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-semibold break-words text-accent">
            TECHLYST ·{" "}
            {isPt
              ? "Extração e Tratamento (BOM) — C203"
              : "BOM Extraction & Cleaning — C203"}
          </p>
          <p className="text-[10px] break-words text-ink-muted">
            {isPt
              ? "Simulação ilustrativa da interface Tkinter + paralelismo C203/MM03 (SKUs fictícios)"
              : "Illustrative Tkinter UI + parallel C203/MM03 simulation (fictional SKUs)"}
          </p>
        </div>
        <button
          type="button"
          disabled={running || skuList.length === 0}
          onClick={startExtraction}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-accent/65 bg-accent/18 px-2.5 py-1 font-mono text-[11px] font-medium text-ink transition-colors hover:bg-accent/28 disabled:opacity-50"
        >
          <Play aria-hidden className="size-3 shrink-0 text-accent" />
          {isPt ? "Iniciar Extração" : "Start Extraction"}
        </button>
      </div>

      {/* Formulário fiel ao techlyst.py */}
      <div className="grid min-w-0 gap-2.5 sm:grid-cols-[1.2fr_1fr]">
        <label className="block min-w-0 space-y-1">
          <span className="font-mono text-[9.5px] text-accent uppercase">
            {isPt ? "SKUs (um por linha — fictícios)" : "SKUs (one per line — fictional)"}
          </span>
          <textarea
            rows={3}
            value={skusText}
            onChange={(e) => setSkusText(e.target.value)}
            className="w-full rounded-lg border border-line/60 bg-black/50 p-2 font-mono text-[11px] text-ink outline-none focus:border-accent"
          />
        </label>

        <div className="min-w-0 space-y-2 rounded-lg border border-line/50 bg-black/35 p-2.5">
          <label className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-mono text-[10px] text-accent">CENTRO:</span>
            <select
              value={plant}
              onChange={(e) => setPlant(e.target.value)}
              className="max-w-full rounded border border-line/60 bg-[#12151d] px-2 py-0.5 font-mono text-[11px] text-ink"
            >
              <option>1000 - Plant-A</option>
              <option>2000 - Plant-B</option>
              <option>3000 - Plant-C</option>
            </select>
          </label>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-mono text-[10px] text-accent">THREADS:</span>
            <div className="flex gap-1">
              {([1, 2, 3, 4] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setThreads(n)}
                  className={`size-6 rounded border font-mono text-[11px] ${
                    threads === n
                      ? "border-accent bg-accent/20 text-ink"
                      : "border-line/60 text-ink-muted hover:text-ink"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <p className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-ink-muted">
            <span>BASE INSUMOS: v1.0</span>
            <span className="text-accent-light">{throughputLabel}</span>
          </p>
        </div>
      </div>

      {/* Lanes paralelas de workers */}
      <div className="grid min-w-0 grid-cols-2 gap-1.5 sm:grid-cols-4">
        {Array.from({ length: threads }, (_, i) => (
          <div
            key={i}
            className={`min-w-0 rounded-lg border px-2 py-1.5 font-mono text-[10px] ${
              running
                ? "border-accent/55 bg-accent/10 text-ink"
                : processed.length > 0
                  ? "border-success/40 bg-success/[0.06] text-success"
                  : "border-line/50 bg-black/35 text-ink-muted"
            }`}
          >
            <span className="flex items-center gap-1 truncate">
              <Cpu aria-hidden className="size-3 shrink-0" />
              Worker 0{i + 1}
            </span>
            <span className="block truncate text-[9.5px] opacity-80">
              {running
                ? "C203 → MM03…"
                : processed.length > 0
                  ? "OK"
                  : isPt
                    ? "Aguardando"
                    : "Idle"}
            </span>
          </div>
        ))}
      </div>

      {/* Tabela Excel formatada de saída */}
      {processed.length > 0 && (
        <div className="max-w-full overflow-x-auto rounded-lg border border-line/50 bg-black/40">
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="border-b border-line/50 bg-white/[0.03] text-[10px] text-ink-muted uppercase">
              <tr>
                <th className="px-2.5 py-1.5">SKU</th>
                <th className="px-2 py-1.5">{isPt ? "Centro" : "Plant"}</th>
                <th className="px-2 py-1.5">{isPt ? "Classificação" : "Category"}</th>
                <th className="px-2.5 py-1.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/35 text-ink-secondary">
              {processed.map((sku, i) => (
                <tr key={`${sku}-${i}`}>
                  <td className="px-2.5 py-1.5 whitespace-nowrap text-ink">{sku}</td>
                  <td className="px-2 py-1.5 whitespace-nowrap">{plant.split(" ")[0]}</td>
                  <td className="px-2 py-1.5 whitespace-nowrap">
                    MATERIAL-{String.fromCharCode(65 + (i % 5))}
                  </td>
                  <td className="px-2.5 py-1.5 text-right whitespace-nowrap text-success">
                    {isPt ? "Validado" : "Validated"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function LotMinerSimulator() {
  const { locale } = useI18n();
  const isPt = locale === "pt-BR";
  const [count, setCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [stoppedPartial, setStoppedPartial] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    },
    [],
  );

  const start = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    setCount(0);
    setStoppedPartial(false);
    setRunning(true);
    let cur = 0;
    timerRef.current = window.setInterval(() => {
      cur += 1;
      setCount(cur);
      if (cur >= LOT_SAMPLE.length) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setRunning(false);
      }
    }, 280);
  };

  const stopPartial = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setRunning(false);
    setStoppedPartial(true);
  };

  const processed = LOT_SAMPLE.slice(0, count);
  const okCount = processed.filter((r) => r.status === "ok").length;
  const revCount = processed.filter((r) => r.status === "review").length;
  const pct = Math.round((count / LOT_SAMPLE.length) * 100);
  const last = processed[processed.length - 1];

  return (
    <div className="min-w-0 max-w-full space-y-3 rounded-xl border border-accent/35 bg-[#0c0e13] p-3 sm:p-3.5">
      {/* Cabeçalho fiel à JanelaProgresso do Lot Miner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/50 pb-2.5">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-semibold break-words text-accent">
            LOT MINER ·{" "}
            {isPt
              ? "Auditoria SSRS (2 Edges × 4 abas offscreen)"
              : "SSRS Audit (2 Edges × 4 offscreen tabs)"}
          </p>
          <p className="text-[10px] break-words text-ink-muted">
            {isPt
              ? "Simulação ilustrativa da JanelaProgresso (lotes fictícios, sem conexão ao SSRS)"
              : "Illustrative JanelaProgresso simulation (fictional lots, no SSRS connection)"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={running}
            onClick={start}
            className="inline-flex items-center gap-1.5 rounded-lg border border-accent/65 bg-accent/18 px-2.5 py-1 font-mono text-[11px] font-medium text-ink transition-colors hover:bg-accent/28 disabled:opacity-50"
          >
            <Play aria-hidden className="size-3 shrink-0 text-accent" />
            {isPt ? "Iniciar Extração" : "Start Extraction"}
          </button>
          {running && (
            <button
              type="button"
              onClick={stopPartial}
              className="inline-flex items-center gap-1 rounded-lg border border-red-500/60 bg-red-500/15 px-2 py-1 font-mono text-[10px] text-red-300 hover:bg-red-500/25"
            >
              <Square aria-hidden className="size-2.5 shrink-0" />
              {isPt ? "Parar e Salvar Parcial" : "Stop & Save Partial"}
            </button>
          )}
        </div>
      </div>

      {/* Barra de progresso + métricas da JanelaProgresso */}
      <div className="min-w-0 space-y-2 rounded-lg border border-line/50 bg-black/40 p-3">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="font-semibold text-ink">
            {count} / {LOT_SAMPLE.length} {isPt ? "lotes" : "lots"}
          </span>
          <span className="text-accent-light">{pct}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-accent transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-2 pt-1 font-mono text-[10px] sm:grid-cols-3">
          <div className="min-w-0 rounded bg-white/[0.03] px-2 py-1">
            <span className="block truncate text-ink-muted">
              {isPt ? "Média/lote" : "Avg/lot"}
            </span>
            <span className="text-ink">{count > 0 ? "~2.0 s" : "—"}</span>
          </div>
          <div className="min-w-0 rounded bg-white/[0.03] px-2 py-1">
            <span className="block truncate text-ink-muted">
              OK / {isPt ? "Revisar" : "Review"}
            </span>
            <span className="text-ink">
              <span className="text-success">{okCount}</span> /{" "}
              <span className="text-accent-light">{revCount}</span>
            </span>
          </div>
          <div className="col-span-2 min-w-0 rounded bg-white/[0.03] px-2 py-1 sm:col-span-1">
            <span className="block truncate text-ink-muted">
              {isPt ? "Último lote" : "Last lot"}
            </span>
            <span className="text-ink">{last ? last.lot : "—"}</span>
          </div>
        </div>

        {stoppedPartial && (
          <p className="flex items-start gap-1.5 font-mono text-[10px] break-words text-accent-light">
            <Terminal aria-hidden className="mt-0.5 size-3 shrink-0" />
            <span>
              {isPt
                ? `Execução interrompida com segurança: ${count} lotes salvos parcialmente.`
                : `Safely stopped: ${count} lots saved partially.`}
            </span>
          </p>
        )}
      </div>

      {/* Tabela de auditoria de bobinas */}
      {processed.length > 0 && (
        <div className="max-h-40 overflow-auto rounded-lg border border-line/50 bg-black/35">
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="border-b border-line/50 bg-white/[0.03] text-[10px] text-ink-muted uppercase">
              <tr>
                <th className="px-2.5 py-1.5">{isPt ? "Lote" : "Lot"}</th>
                <th className="px-2 py-1.5">{isPt ? "Peso Est." : "Est. Wt"}</th>
                <th className="px-2 py-1.5">{isPt ? "Balança" : "Scale"}</th>
                <th className="px-2.5 py-1.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/35">
              {processed.map((row) => (
                <tr
                  key={row.lot}
                  className={
                    row.status === "review"
                      ? "bg-accent/[0.07] text-ink"
                      : "text-ink-secondary"
                  }
                >
                  <td className="px-2.5 py-1 text-ink">{row.lot}</td>
                  <td className="px-2 py-1">{row.estWeight}</td>
                  <td className="px-2 py-1">{row.scaleWeight}</td>
                  <td className="px-2.5 py-1 text-right">
                    {row.status === "ok" ? (
                      <span className="text-success">OK</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-accent-light">
                        <AlertTriangle aria-hidden className="size-3" />
                        {isPt ? "Revisar" : "Review"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
