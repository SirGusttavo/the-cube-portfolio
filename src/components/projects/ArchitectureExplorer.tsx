"use client";

import { useState } from "react";
import { Award, CheckCircle2, Clock, Cpu, Layers, ShieldCheck } from "lucide-react";
import { Chip, Eyebrow } from "@/components/interface/ui";
import { useWindows } from "@/contexts/WindowManager";
import { useI18n } from "@/i18n/I18nProvider";
import type { Project } from "@/types/content";

interface ArchitectureStage {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  whatHappens: string;
  problemSolved: string;
  technologies: readonly string[];
  myRole: string;
  outcome: string;
  status?: "implemented" | "in-progress" | "planned";
  connectsTo?: readonly string[];
}

function useFlowStages(isPt: boolean): ArchitectureStage[] {
  return isPt
    ? [
        {
          id: "input",
          code: "01",
          title: "INPUT",
          subtitle: "SAP · SSRS · Web · Excel",
          whatHappens:
            "Leitura das entradas operacionais: listas de lotes/bobinas, planilhas de indicadores, receitas técnicas (BOM) e parâmetros selecionados pela equipe em interface Tkinter.",
          problemSolved:
            "Centraliza fontes dispersas entre SAP, relatórios internos e planilhas antes de iniciar qualquer rotina.",
          technologies: ["Python", "Tkinter", "Excel", "SAP GUI"],
          myRole:
            "Mapeamento das entradas reais junto à equipe de Controle de Produção e criação das telas de configuração.",
          outcome:
            "Padronização dos arquivos de entrada e redução de erros manuais de preenchimento.",
        },
        {
          id: "extract",
          code: "02",
          title: "DATA EXTRACTION",
          subtitle: "SAP Scripting · Selenium · Multithread",
          whatHappens:
            "Coleta automatizada em transações do SAP GUI e relatórios SSRS internos usando execução paralela (2 a 4 threads) e abas offscreen do Selenium.",
          problemSolved:
            "Elimina consultas repetitivas item a item que consumiam de 40 minutos até 2 horas por ciclo.",
          technologies: ["SAP GUI Scripting", "Selenium", "Multithreading", "Excel COM"],
          myRole:
            "Implementação dos conectores de extração, controle de sessões offscreen e paralelismo seguro.",
          outcome:
            "Lot Miner: 9–12 s → ~2 s/lote (até 2 h → < 10 min); Techlyst: > 180 materiais/hora em 4 threads.",
        },
        {
          id: "process",
          code: "03",
          title: "PROCESSING",
          subtitle: "pandas · Regras de negócio",
          whatHappens:
            "Limpeza, cruzamento e consolidação de tabelas de produção, estoque, indicadores e estruturas de materiais (BOM) com regras operacionais explícitas.",
          problemSolved:
            "Substitui fórmulas frágeis e cruzamentos manuais em múltiplas planilhas por lógica reproduzível em Python.",
          technologies: ["Python", "pandas", "openpyxl", "xlwings", "VBA"],
          myRole:
            "Codificação das rotinas de transformação e modelagem conjunta das regras de negócio (ex.: VISCONF com João).",
          outcome:
            "VISCONF: análise reduzida de ~40 min para ~2 min (-95%); Relatórios de Produção: ~10 min → ~2 min.",
        },
        {
          id: "validate",
          code: "04",
          title: "VALIDATION",
          subtitle: "Integridade · Deduplicação",
          whatHappens:
            "Verificação de campos obrigatórios, remoção de duplicidades em listas BOM, validação de sintaxe e tratamento de exceções antes da gravação.",
          problemSolved:
            "Impede que falhas de rede, sessões expiradas ou inconsistências de cadastro contaminem os relatórios finais.",
          technologies: ["Python", "pandas", "Validação de dados"],
          myRole:
            "Definição de checagens de consistência e mensagens claras para o operador identificar pendências.",
          outcome:
            "Maior confiabilidade nos dados utilizados no acompanhamento diário da produção.",
        },
        {
          id: "output",
          code: "05",
          title: "OUTPUT",
          subtitle: "Excel · Portal Web · Operação",
          whatHappens:
            "Geração de planilhas consolidadas prontas para análise, atualização automática de indicadores no portal web e feedback visual imediato na interface desktop.",
          problemSolved:
            "Entrega resultados acionáveis diretamente no formato já adotado pelas áreas operacionais da fábrica.",
          technologies: ["openpyxl", "xlwings", "Selenium", "Tkinter"],
          myRole:
            "Entrega, testes em rotina real na Suzano Mogi e expansão de ferramentas (como Techlyst) para outras unidades.",
          outcome:
            "Lançamento PGR: ~2 min 30 s → ~15 s; extração SAP: ~1 h 30 → < 15 min; 5º lugar Summit PRO+ (VISCONF).",
        },
      ]
    : [
        {
          id: "input",
          code: "01",
          title: "INPUT",
          subtitle: "SAP · SSRS · Web · Excel",
          whatHappens:
            "Ingests operational inputs: lot/reel lists, indicator workbooks, technical bills of materials (BOM), and parameters chosen by operators via Tkinter.",
          problemSolved:
            "Unifies scattered inputs across SAP, internal SSRS reports, and Excel sheets before execution begins.",
          technologies: ["Python", "Tkinter", "Excel", "SAP GUI"],
          myRole:
            "Mapped real Production Control inputs with the operations team and built configuration interfaces.",
          outcome: "Standardized input structure and reduced manual entry mismatches.",
        },
        {
          id: "extract",
          code: "02",
          title: "DATA EXTRACTION",
          subtitle: "SAP Scripting · Selenium · Multithread",
          whatHappens:
            "Automated collection from SAP GUI transactions and internal SSRS reports using parallel workers (2–4 threads) and offscreen Selenium browser tabs.",
          problemSolved:
            "Removes repetitive item-by-item lookups that previously consumed 40 minutes to 2 hours per batch.",
          technologies: ["SAP GUI Scripting", "Selenium", "Multithreading", "Excel COM"],
          myRole:
            "Implemented extraction connectors, offscreen browser sessions, and safe multithreaded workers.",
          outcome:
            "Lot Miner: 9–12 s → ~2 s/lot (up to 2 h → < 10 min); Techlyst: > 180 materials/hour across 4 threads.",
        },
        {
          id: "process",
          code: "03",
          title: "PROCESSING",
          subtitle: "pandas · Business rules",
          whatHappens:
            "Cleans, joins, and consolidates production, inventory, performance indicators, and BOM structures with explicit Python business rules.",
          problemSolved:
            "Replaces fragile manual spreadsheet cross-checks with repeatable Python processing logic.",
          technologies: ["Python", "pandas", "openpyxl", "xlwings", "VBA"],
          myRole:
            "Implemented transformation routines and co-modeled business rules (including VISCONF alongside João).",
          outcome:
            "VISCONF: ~40 min reduced to ~2 min (-95%); Production Reports: ~10 min → ~2 min (~80% faster).",
        },
        {
          id: "validate",
          code: "04",
          title: "VALIDATION",
          subtitle: "Integrity · Deduplication",
          whatHappens:
            "Validates required fields, deduplicates BOM items, checks syntax integrity, and handles runtime exceptions prior to writing outputs.",
          problemSolved:
            "Prevents session timeouts, duplicates, or malformed source rows from corrupting operational reports.",
          technologies: ["Python", "pandas", "Data Validation"],
          myRole:
            "Designed integrity checks and clear operator feedback for actionable error recovery.",
          outcome: "Higher data reliability for daily production tracking.",
        },
        {
          id: "output",
          code: "05",
          title: "OUTPUT",
          subtitle: "Excel · Web Portal · Operations",
          whatHappens:
            "Generates decision-ready Excel reports, submits validated indicators to internal web portals, and reports completion status via desktop UI.",
          problemSolved:
            "Delivers ready-to-use outputs directly in the formats and portals already used on the factory floor.",
          technologies: ["openpyxl", "xlwings", "Selenium", "Tkinter"],
          myRole:
            "Deployed tools into daily routines at Suzano Mogi and supported expansion (Techlyst) to other units.",
          outcome:
            "PGR launch: ~2 min 30 s → ~15 s; SAP reports: ~1 h 30 → < 15 min; 5th place Summit PRO+ (VISCONF).",
        },
      ];
}

function useVisconfStages(isPt: boolean): ArchitectureStage[] {
  return isPt
    ? [
        {
          id: "v-input",
          code: "01",
          title: "INPUTS",
          subtitle: "Planejamento · Produção · Estoque · BOM",
          whatHappens:
            "Carrega simultaneamente a programação de produção, o realizado, o saldo de estoque e as listas técnicas de materiais (BOM).",
          problemSolved:
            "Elimina a coleta manual em quatro bases distintas antes de calcular a necessidade de insumos.",
          technologies: ["Excel", "SAP GUI", "VBA"],
          myRole:
            "Mapeamento conjunto (com João) das fontes oficiais usadas pela equipe de planejamento da Suzano Mogi.",
          outcome:
            "Visão unificada de todas as variáveis de consumo em uma única rotina.",
        },
        {
          id: "v-extract",
          code: "02",
          title: "EXTRACTION",
          subtitle: "SAP GUI Scripting + Leitura estruturada",
          whatHappens:
            "Extrai e normaliza códigos de materiais, quantidades planejadas e estruturas BOM com chaves padronizadas.",
          problemSolved:
            "Evita divergências de código e retrabalho ao copiar dados manualmente entre SAP e planilhas.",
          technologies: ["Python", "SAP GUI Scripting", "openpyxl"],
          myRole:
            "Implementação dos leitores em Python e padronização das chaves de relacionamento.",
          outcome: "Base limpa pronta para aplicação determinística das regras.",
        },
        {
          id: "v-rules",
          code: "03",
          title: "BOM ENGINE",
          subtitle: "Abatimento de produção & saldo líquido",
          whatHappens:
            "Aplica regras de negócio para abater o volume já produzido, descontar estoque disponível e calcular a necessidade líquida real de cada insumo.",
          problemSolved:
            "Substitui 40 minutos de cruzamento manual propenso a erro por cálculo auditável em segundos.",
          technologies: ["Python", "pandas", "Regras de Negócio"],
          myRole:
            "Modelagem e implementação colaborativa do motor de cálculo junto com João.",
          outcome: "Consistência total entre planejamento, produção realizada e saldo.",
        },
        {
          id: "v-output",
          code: "04",
          title: "DECISION OUTPUT",
          subtitle: "Relatório operacional em ~2 min (-95%)",
          whatHappens:
            "Exporta a necessidade líquida de materiais formatada em Excel para tomada de decisão imediata da operação.",
          problemSolved:
            "Libera a equipe de tarefas repetitivas e acelera a reação a desvios de estoque.",
          technologies: ["openpyxl", "Excel", "VBA"],
          myRole:
            "Validação em uso real e apresentação conjunta do case no Summit PRO+ da Suzano Mogi.",
          outcome:
            "Redução de ~40 min para ~2 min (-95%) e 5º lugar no Summit PRO+ (Suzano Mogi).",
        },
      ]
    : [
        {
          id: "v-input",
          code: "01",
          title: "INPUTS",
          subtitle: "Planning · Production · Stock · BOM",
          whatHappens:
            "Loads production schedules, actual output, current stock balances, and technical bills of materials (BOM) together.",
          problemSolved:
            "Removes manual gathering across four disconnected sources before running material calculations.",
          technologies: ["Excel", "SAP GUI", "VBA"],
          myRole:
            "Co-mapped (with João) the official planning and inventory sources at Suzano Mogi.",
          outcome: "Single consolidated view of every consumption input.",
        },
        {
          id: "v-extract",
          code: "02",
          title: "EXTRACTION",
          subtitle: "SAP GUI Scripting + Structured Parsing",
          whatHappens:
            "Extracts and normalizes material IDs, planned quantities, and BOM hierarchies into clean keys.",
          problemSolved:
            "Prevents copy-paste mismatches between SAP screens and Excel workbooks.",
          technologies: ["Python", "SAP GUI Scripting", "openpyxl"],
          myRole: "Built Python parsers and key normalization routines.",
          outcome: "Clean dataset ready for deterministic business rules.",
        },
        {
          id: "v-rules",
          code: "03",
          title: "BOM ENGINE",
          subtitle: "Production deduction & net balance",
          whatHappens:
            "Applies business rules to deduct completed production, subtract available inventory, and compute net material demand.",
          problemSolved:
            "Replaces 40 minutes of error-prone spreadsheet cross-checking with repeatable logic.",
          technologies: ["Python", "pandas", "Business Rules"],
          myRole: "Co-designed and implemented the calculation engine with João.",
          outcome: "Consistent alignment across plan, actual production, and stock.",
        },
        {
          id: "v-output",
          code: "04",
          title: "DECISION OUTPUT",
          subtitle: "Operational workbook in ~2 min (-95%)",
          whatHappens:
            "Exports net material requirements formatted in Excel for immediate operations decision-making.",
          problemSolved:
            "Frees analysts from repetitive work and speeds up stock shortage detection.",
          technologies: ["openpyxl", "Excel", "VBA"],
          myRole:
            "Validated in live operations and co-presented at Suzano Mogi Summit PRO+.",
          outcome:
            "Cut analysis from ~40 min to ~2 min (-95%) and earned 5th place at Summit PRO+.",
        },
      ];
}

function useSynapseStages(isPt: boolean): ArchitectureStage[] {
  return isPt
    ? [
        {
          id: "s-task-engine",
          code: "01",
          title: "TASK ENGINE & CORE",
          subtitle: "Implementado · Fases 1–2",
          status: "implemented",
          connectsTo: ["s-context", "s-orchestration", "s-tools", "s-memory"],
          whatHappens:
            "Carrega configuração JSON/JSONC validada por Zod, aplica a política default-deny (PolicyEngine com SHA-256) e despacha execuções tipadas de forma determinística.",
          problemSolved:
            "Impede que agentes executem ações não autorizadas ou inicializem o runtime com regras malformadas.",
          technologies: ["TypeScript", "Zod", "PolicyEngine (SHA-256)", "Node.js"],
          myRole:
            "Design dos schemas fail-fast, políticas default-deny e testes unitários/adversariais.",
          outcome: "Núcleo validado e auditado antes de conectar modelos externos.",
        },
        {
          id: "s-context",
          code: "02",
          title: "CONTEXTO & GUARD",
          subtitle: "Implementado · Fase 1",
          status: "implemented",
          connectsTo: ["s-task-engine", "s-tools", "s-memory"],
          whatHappens:
            "Confinamento canônico do workspace (WorkspaceGuard), limpeza de variáveis de ambiente (EnvSanitizer), Redactor de segredos e análise de comandos (CommandAnalyzer).",
          problemSolved:
            "Bloqueia vazamento de credenciais, path traversal, symlinks escapando do diretório e comandos destrutivos.",
          technologies: ["WorkspaceGuard", "EnvSanitizer", "Redactor", "CommandAnalyzer"],
          myRole: "Especificação de segurança e bateria completa de testes adversariais.",
          outcome: "Security Baseline concluída com cobertura automatizada em Vitest.",
        },
        {
          id: "s-memory",
          code: "03",
          title: "MEMÓRIA & SQLITE",
          subtitle: "Implementado (Auditoria) · Sessões Fase 3",
          status: "implemented",
          connectsTo: ["s-task-engine", "s-context", "s-orchestration"],
          whatHappens:
            "Trilha append-only em node:sqlite e logs estruturados Pino JSON com redação automática já entregues; persistência de sessões multi-turno planejada para a Fase 3.",
          problemSolved:
            "Garante rastreabilidade imutável de cada decisão, aprovação ou bloqueio sem exigir banco externo.",
          technologies: ["node:sqlite", "Pino JSON", "TypeScript"],
          myRole: "Modelagem do schema SQLite local e integração com Redactor.",
          outcome:
            "Auditoria persistente ativa nas Fases 1–2; memória de sessão no roadmap.",
        },
        {
          id: "s-tools",
          code: "04",
          title: "FERRAMENTAS (21)",
          subtitle: "Implementado · Fase 2",
          status: "implemented",
          connectsTo: ["s-task-engine", "s-context", "s-orchestration"],
          whatHappens:
            "7 ferramentas tipadas de arquivo e 13 de Git executadas sem shell (shell: false + GitPreflight anti-hooks), todas registradas com contratos rígidos.",
          problemSolved:
            "Elimina shell.exec arbitrário, forçando toda leitura ou mutação a passar por validação de contexto.",
          technologies: [
            "File Manager (7)",
            "Git Manager (13)",
            "GitPreflight",
            "shell: false",
          ],
          myRole:
            "Implementação integral das 21 ferramentas e defesas contra hooks maliciosos.",
          outcome:
            "Fases 0–2 concluídas com testes unitários, de integração e adversariais.",
        },
        {
          id: "s-orchestration",
          code: "05",
          title: "ORQUESTRAÇÃO & LOCK",
          subtitle: "Em desenvolvimento · Lock Fase 2 / Loop Fase 3",
          status: "in-progress",
          connectsTo: ["s-task-engine", "s-tools", "s-memory", "s-providers"],
          whatHappens:
            "WorkspaceLock (FIFO RWLock justo) já está implementado e testado na Fase 2; o AgentLoop ponta a ponta para encadear chamadas de ferramentas está em foco para a Fase 3.",
          problemSolved:
            "Evita race conditions em escritas concorrentes e coordena ciclos controlados de decisão → execução.",
          technologies: ["WorkspaceLock (FIFO RWLock)", "AgentLoop (Fase 3)", "CLI"],
          myRole:
            "WorkspaceLock implementado; arquitetura do AgentLoop especificada nos docs.",
          outcome:
            "Concorrência resolvida na Fase 2; ciclo de agente em evolução para a Fase 3.",
        },
        {
          id: "s-providers",
          code: "06",
          title: "PROVEDORES & BROKER",
          subtitle: "Planejado · Fases 3–5",
          status: "planned",
          connectsTo: ["s-orchestration", "s-task-engine"],
          whatHappens:
            "Marcos planejados: Agent Gateway (IAgentProvider), ApprovalBroker interativo (Fase 4) e conectores Multi-Provider (Anthropic, OpenAI, Gemini, Ollama) + MCP (Fase 5).",
          problemSolved:
            "Permitirá trocar provedores de IA mantendo exatamente a mesma camada de segurança e auditoria.",
          technologies: ["IAgentProvider", "ApprovalBroker", "Multi-Provider", "MCP"],
          myRole: "Especificação documentada nos 8 arquivos técnicos do repositório.",
          outcome: "Claramente separado no roadmap — não apresentado como já disponível.",
        },
      ]
    : [
        {
          id: "s-task-engine",
          code: "01",
          title: "TASK ENGINE & CORE",
          subtitle: "Implemented · Phases 1–2",
          status: "implemented",
          connectsTo: ["s-context", "s-orchestration", "s-tools", "s-memory"],
          whatHappens:
            "Loads Zod-validated JSON/JSONC configs, enforces default-deny rules (SHA-256 PolicyEngine), and dispatches typed executions deterministically.",
          problemSolved:
            "Prevents unauthorized agent actions or starting the runtime with malformed policies.",
          technologies: ["TypeScript", "Zod", "PolicyEngine (SHA-256)", "Node.js"],
          myRole:
            "Designed fail-fast schemas, default-deny policies, and adversarial test suites.",
          outcome: "Core runtime audited before attaching external LLM providers.",
        },
        {
          id: "s-context",
          code: "02",
          title: "CONTEXT & GUARD",
          subtitle: "Implemented · Phase 1",
          status: "implemented",
          connectsTo: ["s-task-engine", "s-tools", "s-memory"],
          whatHappens:
            "Canonical workspace confinement (WorkspaceGuard), isolated environment scrubbing (EnvSanitizer), secret Redactor, and CommandAnalyzer.",
          problemSolved:
            "Blocks credential leaks, path traversal, symlink escapes, and destructive invocations.",
          technologies: ["WorkspaceGuard", "EnvSanitizer", "Redactor", "CommandAnalyzer"],
          myRole:
            "Authored security baseline specification and adversarial Vitest coverage.",
          outcome: "Security Baseline delivered and verified prior to tool exposure.",
        },
        {
          id: "s-memory",
          code: "03",
          title: "MEMORY & SQLITE",
          subtitle: "Implemented (Audit) · Sessions Phase 3",
          status: "implemented",
          connectsTo: ["s-task-engine", "s-context", "s-orchestration"],
          whatHappens:
            "Append-only node:sqlite audit trail and redacted Pino JSON logs are delivered; multi-turn session memory is planned for Phase 3.",
          problemSolved:
            "Guarantees immutable traceability for every approval, execution, or denial with zero external DB.",
          technologies: ["node:sqlite", "Pino JSON", "TypeScript"],
          myRole: "Designed local SQLite persistence and automatic secret redaction.",
          outcome:
            "Audit persistence live in Phases 1–2; session state mapped for Phase 3.",
        },
        {
          id: "s-tools",
          code: "04",
          title: "TYPED TOOLS (21)",
          subtitle: "Implemented · Phase 2",
          status: "implemented",
          connectsTo: ["s-task-engine", "s-context", "s-orchestration"],
          whatHappens:
            "7 typed file tools and 13 typed Git tools executed without a shell (shell: false + GitPreflight hook defense) under strict schemas.",
          problemSolved:
            "Eliminates arbitrary shell.exec, forcing every read or mutation through validated contracts.",
          technologies: [
            "File Manager (7)",
            "Git Manager (13)",
            "GitPreflight",
            "shell: false",
          ],
          myRole: "Built all 21 tools and GitPreflight hook defenses.",
          outcome: "Phases 0–2 complete with unit, integration, and adversarial tests.",
        },
        {
          id: "s-orchestration",
          code: "05",
          title: "ORCHESTRATION & LOCK",
          subtitle: "In progress · Lock Phase 2 / Loop Phase 3",
          status: "in-progress",
          connectsTo: ["s-task-engine", "s-tools", "s-memory", "s-providers"],
          whatHappens:
            "Fair FIFO WorkspaceLock (RWLock) is implemented and tested in Phase 2; the end-to-end AgentLoop coordinating multi-step tool calls is next in Phase 3.",
          problemSolved:
            "Prevents concurrent write corruption and structures controlled plan → execute cycles.",
          technologies: ["WorkspaceLock (FIFO RWLock)", "AgentLoop (Phase 3)", "CLI"],
          myRole:
            "Delivered WorkspaceLock; authored AgentLoop architecture specification.",
          outcome: "Concurrency safety complete; agent loop currently in roadmap focus.",
        },
        {
          id: "s-providers",
          code: "06",
          title: "PROVIDERS & BROKER",
          subtitle: "Planned · Phases 3–5",
          status: "planned",
          connectsTo: ["s-orchestration", "s-task-engine"],
          whatHappens:
            "Planned roadmap milestones: Agent Gateway (IAgentProvider), rich interactive ApprovalBroker (Phase 4), and Multi-Provider (Anthropic, OpenAI, Gemini, Ollama) + MCP (Phase 5).",
          problemSolved:
            "Enables swapping AI providers while preserving identical security and audit boundaries.",
          technologies: ["IAgentProvider", "ApprovalBroker", "Multi-Provider", "MCP"],
          myRole: "Documented across 8 technical specification files in the repository.",
          outcome: "Transparently separated from delivered Phases 0–2.",
        },
      ];
}

function useCubeStages(
  isPt: boolean,
  exploredCount: number,
  openCount: number,
): ArchitectureStage[] {
  return isPt
    ? [
        {
          id: "c-explore",
          code: "01",
          title: "EXPLORE · 3D CUBE",
          subtitle: `${exploredCount}/6 áreas visitadas`,
          whatHappens:
            "Cena única em React Three Fiber com 56 blocos modulares (casca 4×4×4 com miolo oco), núcleo energético, abertura cinematográfica integrada e fallback sem WebGL.",
          problemSolved:
            "Une navegação 3D memorável com acessibilidade completa (setas + Enter, teclas 1–6 e índice superior).",
          technologies: ["Three.js", "React Three Fiber", "Drei", "TypeScript"],
          myRole: "Direção visual preto e laranja, física de rotação e integração 3D.",
          outcome:
            "Transição 100% contínua da abertura ao cubo interativo em um único Canvas.",
        },
        {
          id: "c-discover",
          code: "02",
          title: "DISCOVER · INFO CARDS",
          subtitle: "4 cartões expansíveis",
          whatHappens:
            "Superfície rápida para destaques (SYNAPSE, FLOW, Summit PRO+ e impacto) sem exigir que o visitante abra múltiplas janelas.",
          problemSolved:
            "Dá leitura imediata de provas concretas nos primeiros segundos da visita.",
          technologies: ["React 19", "Tailwind CSS 4", "i18n"],
          myRole: "Arquitetura de informação anti-redundância entre os 4 pilares.",
          outcome:
            "Zero duplicação de textos longos com atalho direto para estudos de caso.",
        },
        {
          id: "c-build",
          code: "03",
          title: "BUILD · TERMINAL CLI",
          subtitle: "Comandos somente leitura",
          whatHappens:
            "Interpretador seguro (tabela fechada de comandos, sem eval) com autocomplete no Tab, histórico, compare, find, architecture, demo, source e resume.",
          problemSolved:
            "Permite que perfis técnicos explorem projetos, métricas e arquitetura em segundos via teclado.",
          technologies: ["TypeScript", "Vitest", "CLI Parser"],
          myRole: "Especificação dos comandos, sugestões clicáveis e suíte de testes.",
          outcome:
            "Experiência inspirada em sistema operacional sem abrir brechas de segurança.",
        },
        {
          id: "c-manage",
          code: "04",
          title: "MANAGE · DESKTOP & CV",
          subtitle: `${openCount} janela(s) aberta(s)`,
          whatHappens:
            "Gerenciador de janelas (reducer com ordem DOM estável), Taskbar, Ctrl/⌘+K, Modo Recrutador, áudio Web Audio API opcional e visualizador de PDF PT-BR/EN.",
          problemSolved:
            "Garante que recrutadores acessem currículo, experiência e projetos em poucos cliques.",
          technologies: ["Next.js 16", "Web Audio API", "HTML → PDF"],
          myRole:
            "Coordenação da arquitetura de estado, gerador de PDF único e QA visual.",
          outcome:
            "Currículos PDF fiéis ao original e experiência consistente em desktop e mobile.",
        },
      ]
    : [
        {
          id: "c-explore",
          code: "01",
          title: "EXPLORE · 3D CUBE",
          subtitle: `${exploredCount}/6 areas visited`,
          whatHappens:
            "Single React Three Fiber canvas with 56 modular blocks (4×4×4 hollow-core shell), inner energy core, seamless cinematic startup, and accessible WebGL fallback.",
          problemSolved:
            "Combines memorable 3D spatial exploration with full keyboard accessibility (arrows + Enter, keys 1–6, top index).",
          technologies: ["Three.js", "React Three Fiber", "Drei", "TypeScript"],
          myRole:
            "Black-and-orange visual direction, inertia physics, and 3D scene engineering.",
          outcome:
            "Zero-jump transition from intro sequence into the live interactive cube.",
        },
        {
          id: "c-discover",
          code: "02",
          title: "DISCOVER · INFO CARDS",
          subtitle: "4 expandable highlights",
          whatHappens:
            "Fast surface for core proof points (SYNAPSE, FLOW, Summit PRO+, impact) without requiring full windows first.",
          problemSolved:
            "Surfaces verified outcomes within seconds of landing on the portfolio.",
          technologies: ["React 19", "Tailwind CSS 4", "i18n"],
          myRole: "Anti-redundancy information architecture across all four pillars.",
          outcome: "Zero duplicated long copy with one-click jumps into case studies.",
        },
        {
          id: "c-build",
          code: "03",
          title: "BUILD · TERMINAL CLI",
          subtitle: "Read-only safe commands",
          whatHappens:
            "Closed-table command parser (no eval) featuring Tab autocomplete, history, compare, find, architecture, demo, source, and resume.",
          problemSolved:
            "Lets technical visitors inspect architecture, stack, and verified metrics directly from the keyboard.",
          technologies: ["TypeScript", "Vitest", "CLI Parser"],
          myRole: "Command specification, clickable suggestions, and unit tests.",
          outcome: "OS-inspired CLI experience with strict read-only safety.",
        },
        {
          id: "c-manage",
          code: "04",
          title: "MANAGE · DESKTOP & CV",
          subtitle: `${openCount} active window(s)`,
          whatHappens:
            "Window manager (stable DOM order reducer), Taskbar, Ctrl/⌘+K palette, Recruiter Mode, optional Web Audio API synth, and built-in PT-BR/EN PDF viewer.",
          problemSolved:
            "Ensures recruiters reach the resume, experience, and featured projects in seconds.",
          technologies: ["Next.js 16", "Web Audio API", "HTML → PDF"],
          myRole: "State architecture, single-source PDF generator, and visual QA.",
          outcome: "Layout-faithful PDF resumes and smooth desktop/mobile workflows.",
        },
      ];
}

/**
 * Explorador interativo de arquitetura (camada ARCHITECTURE do Project Explorer).
 * Permite clicar em cada etapa do pipeline ou camada para inspecionar detalhes reais.
 */
export function ArchitectureExplorer({ project }: { project: Project }) {
  const { t, locale } = useI18n();
  const { exploredFaces, state } = useWindows();
  const isPt = locale === "pt-BR";
  const openCount = state.order.filter(
    (id) => state.windows[id] && !state.windows[id]!.closing,
  ).length;

  const flowStages = useFlowStages(isPt);
  const visconfStages = useVisconfStages(isPt);
  const synapseStages = useSynapseStages(isPt);
  const cubeStages = useCubeStages(isPt, exploredFaces.length, openCount);

  const stages =
    project.id === "flow"
      ? flowStages
      : project.id === "visconf"
        ? visconfStages
        : project.id === "synapse"
          ? synapseStages
          : project.id === "the-cube"
            ? cubeStages
            : [];

  const [selectedId, setSelectedId] = useState<string>("");
  const current = stages.find((s) => s.id === selectedId) ?? stages[0];

  if (!current) return null;

  const badgeIcon =
    project.id === "synapse"
      ? ShieldCheck
      : project.id === "visconf"
        ? Award
        : project.id === "the-cube"
          ? Cpu
          : Layers;
  const BadgeIcon = badgeIcon;

  const provenanceLabel =
    project.id === "synapse"
      ? t("projects.labels.demoVerified")
      : project.id === "the-cube"
        ? t("projects.labels.demoLive")
        : t("projects.labels.demoConceptual");

  return (
    <section
      aria-label={t("projects.architecture.title")}
      className="min-w-0 space-y-4 rounded-xl border border-line/60 bg-white/[0.02] p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BadgeIcon aria-hidden className="size-4 shrink-0 text-accent" />
          <Eyebrow>{t("projects.architecture.title")}</Eyebrow>
        </div>
        <span className="font-mono text-[10px] break-words text-ink-muted">
          {provenanceLabel}
        </span>
      </div>

      <p className="text-xs break-words text-ink-secondary">
        {t("projects.architecture.selectStage")}
      </p>

      {/* Fluxo clicável de etapas */}
      <div className="grid min-w-0 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {stages.map((stage) => {
          const active = stage.id === current.id;
          const isRelated = current.connectsTo?.includes(stage.id) ?? false;
          const isPlanned = stage.status === "planned";
          const isInProgress = stage.status === "in-progress";
          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedId(stage.id)}
              className={`flex min-w-0 flex-col rounded-lg border px-3 py-2.5 text-left transition-all active:scale-[0.985] ${
                active
                  ? "border-accent bg-accent/14 text-ink shadow-[0_0_20px_-10px_rgba(255,121,0,0.65)]"
                  : isRelated
                    ? "border-accent/55 bg-accent/[0.06] text-ink"
                    : isPlanned
                      ? "border-dashed border-line/70 bg-black/30 text-ink-secondary hover:border-accent/50 hover:text-ink"
                      : isInProgress
                        ? "border-accent/40 bg-black/35 text-ink-secondary hover:border-accent/65 hover:text-ink"
                        : "border-line/55 bg-black/35 text-ink-secondary hover:border-accent/55 hover:text-ink"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] text-accent">
                  {stage.code}
                  {isRelated && !active ? " · ⇄" : ""}
                </span>
                {stage.status === "implemented" && (
                  <CheckCircle2 aria-hidden className="size-3 shrink-0 text-success" />
                )}
                {stage.status === "in-progress" && (
                  <Clock aria-hidden className="size-3 shrink-0 text-accent-light" />
                )}
                {stage.status === "planned" && (
                  <Clock aria-hidden className="size-3 shrink-0 text-ink-muted" />
                )}
              </div>
              <span className="mt-1 font-mono text-[11px] font-semibold tracking-wider break-words text-ink">
                {stage.title}
              </span>
              <span className="mt-0.5 text-[10px] leading-snug break-words text-ink-muted">
                {stage.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Detalhe da etapa selecionada */}
      <div
        aria-live="polite"
        className="min-w-0 space-y-3 rounded-xl border border-line/55 bg-black/40 p-3 sm:p-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <span className="block font-mono text-[10px] tracking-[0.16em] break-words text-accent uppercase sm:tracking-[0.2em]">
              STAGE {current.code} · {current.subtitle}
            </span>
            <h4 className="font-display text-base font-semibold break-words text-ink sm:text-lg">
              {current.title}
            </h4>
          </div>
          {current.status && (
            <span
              className={`max-w-full rounded-md border px-2 py-0.5 font-mono text-[10px] leading-tight break-words ${
                current.status === "implemented"
                  ? "border-success/40 bg-success/10 text-success"
                  : current.status === "in-progress"
                    ? "border-accent/50 bg-accent/14 text-accent-light"
                    : "border-line/70 bg-white/[0.04] text-ink-secondary"
              }`}
            >
              {current.status === "implemented"
                ? t("projects.labels.implemented")
                : current.status === "in-progress"
                  ? isPt
                    ? "Em desenvolvimento (Fase 2 → 3)"
                    : "In development (Phase 2 → 3)"
                  : t("projects.labels.planned")}
            </span>
          )}
        </div>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <div className="min-w-0 space-y-1 rounded-lg border border-line/45 bg-white/[0.02] p-3">
            <Eyebrow>{t("projects.architecture.whatHappens")}</Eyebrow>
            <p className="text-xs leading-relaxed break-words text-ink">
              {current.whatHappens}
            </p>
          </div>
          <div className="min-w-0 space-y-1 rounded-lg border border-line/45 bg-white/[0.02] p-3">
            <Eyebrow>{t("projects.architecture.problemSolved")}</Eyebrow>
            <p className="text-xs leading-relaxed break-words text-ink-secondary">
              {current.problemSolved}
            </p>
          </div>
          <div className="min-w-0 space-y-1 rounded-lg border border-line/45 bg-white/[0.02] p-3">
            <Eyebrow>{t("projects.architecture.myRole")}</Eyebrow>
            <p className="text-xs leading-relaxed break-words text-ink-secondary">
              {current.myRole}
            </p>
          </div>
          <div className="min-w-0 space-y-1 rounded-lg border border-accent/35 bg-accent/[0.04] p-3">
            <Eyebrow>{t("projects.architecture.outcome")}</Eyebrow>
            <p className="text-xs leading-relaxed break-words text-ink">
              {current.outcome}
            </p>
          </div>
        </div>

        {/* Relações interativas entre módulos (especialmente no SYNAPSE) */}
        {current.connectsTo && current.connectsTo.length > 0 && (
          <div className="min-w-0 space-y-1.5">
            <Eyebrow>
              {isPt
                ? "Conexões diretas na arquitetura"
                : "Direct architecture connections"}
            </Eyebrow>
            <div className="flex flex-wrap gap-1.5">
              {current.connectsTo.map((targetId) => {
                const target = stages.find((s) => s.id === targetId);
                if (!target) return null;
                return (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => setSelectedId(target.id)}
                    className="max-w-full rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1 text-left font-mono text-[10.5px] break-words text-ink transition-colors hover:bg-accent/20"
                  >
                    ⇄ {target.code} · {target.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="min-w-0 space-y-1.5">
          <Eyebrow>{t("projects.architecture.technologies")}</Eyebrow>
          <ul className="flex flex-wrap gap-1.5">
            {current.technologies.map((tech) => (
              <li key={tech}>
                <Chip>{tech}</Chip>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
