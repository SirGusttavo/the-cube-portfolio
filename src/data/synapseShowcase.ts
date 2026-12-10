/**
 * Fonte única e auditada da apresentação avançada do SYNAPSE no The Cube.
 *
 * Dados verificados diretamente no repositório público `SirGusttavo/synapse`
 * (branch `handoff/synapse-stage6.4-20261209`, commit `81751cb` — Stage 6.4,
 * além da branch base `main` em `5619d44`).
 *
 * Princípios de precisão:
 * - Diferencia explicitamente: `implemented` (implementado e testado),
 *   `partial` (parcial), `prepared` (infraestrutura pronta / opt-in no host) e
 *   `planned` (planejado).
 * - Zero caminhos privados de máquina local, zero credenciais e zero métricas inventadas.
 */

export type SynapseReadiness = "implemented" | "partial" | "prepared" | "planned";

export interface BilingualText {
  pt: string;
  en: string;
}

export interface SynapseMetric {
  id: string;
  value: string;
  label: BilingualText;
  detail: BilingualText;
}

export interface SynapseParadigm {
  id: "chatbot" | "aggregator" | "synapse";
  title: BilingualText;
  subtitle: BilingualText;
  traits: { pt: string[]; en: string[] };
  highlight?: boolean;
}

export interface SynapseArchLayer {
  id: string;
  code: string;
  name: string;
  group: "foundation" | "intelligence" | "governance";
  status: SynapseReadiness;
  statusNote: BilingualText;
  responsibility: BilingualText;
  components: readonly string[];
  examples: { pt: string[]; en: string[] };
  connectsTo: readonly string[];
}

export interface SynapseCapability {
  id: string;
  title: string;
  status: SynapseReadiness;
  summary: BilingualText;
  highlights: { pt: string[]; en: string[] };
  caveat?: BilingualText;
}

export interface SynapseEvolutionStage {
  id: string;
  stage: string;
  status: SynapseReadiness;
  title: BilingualText;
  summary: BilingualText;
  deliverables: readonly string[];
}

export interface SynapseEngineeringPrinciple {
  id: string;
  title: BilingualText;
  detail: BilingualText;
}

export interface SimulatorAgent {
  id: "planner" | "researcher" | "executor" | "reviewer";
  name: string;
  actorKind: "AGENT_INTERNAL" | "REVIEWER_INDEPENDENT";
  role: BilingualText;
  permissions: readonly string[];
  tools: readonly string[];
}

export interface SimulatorStep {
  id: string;
  index: number;
  title: string;
  label: BilingualText;
  layerId: string;
  agentId: SimulatorAgent["id"];
  component: string;
  tool: string;
  policyVerdict: "ALLOW" | "REQUIRE_HUMAN" | "VERIFIED";
  summary: BilingualText;
  technicalDetail: BilingualText;
  auditEvent: string;
  contextRef?: string;
  requiresHumanApproval?: boolean;
}

export interface SimulatorScenario {
  id: string;
  title: BilingualText;
  prompt: BilingualText;
  workOrderId: string;
  riskLevel: "MEDIUM" | "HIGH";
  approvalAction: BilingualText;
  approvalDigest: string;
  steps: readonly SimulatorStep[];
  finalOutput: {
    pt: readonly string[];
    en: readonly string[];
  };
}

export const SYNAPSE_METRICS: readonly SynapseMetric[] = [
  {
    id: "modules",
    value: "33",
    label: { pt: "Módulos acíclicos", en: "Acyclic modules" },
    detail: {
      pt: "0 ciclos em 213 arquivos (audit-deps)",
      en: "0 cycles across 213 files (audit-deps)",
    },
  },
  {
    id: "migrations",
    value: "17",
    label: { pt: "Migrations SQLite", en: "SQLite migrations" },
    detail: {
      pt: "node:sqlite WAL + FTS5 + WorkOrder links",
      en: "node:sqlite WAL + FTS5 + WorkOrder links",
    },
  },
  {
    id: "tools",
    value: "21 + 17",
    label: { pt: "Tools internas + MCP", en: "Internal + MCP tools" },
    detail: {
      pt: "21 ToolRegistry + 17 MCP STDIO auditadas",
      en: "21 ToolRegistry + 17 audited MCP STDIO",
    },
  },
  {
    id: "tests",
    value: "58 / 192",
    label: { pt: "Suítes / Testes", en: "Suites / Tests" },
    detail: {
      pt: "Unit, integração, segurança e E2E (18 ADRs)",
      en: "Unit, integration, security & E2E (18 ADRs)",
    },
  },
];

export const SYNAPSE_PARADIGMS: readonly SynapseParadigm[] = [
  {
    id: "chatbot",
    title: { pt: "Chatbot convencional", en: "Conventional chatbot" },
    subtitle: {
      pt: "Conversação isolada por prompt",
      en: "Isolated prompt-response loop",
    },
    traits: {
      pt: [
        "Gera texto sem orquestrar execução real em workspace",
        "Sem políticas de permissão ou aprovação humana formal",
        "Contexto efêmero sem trilha de auditoria persistente",
      ],
      en: [
        "Generates text without governed workspace execution",
        "No formal permission policies or human approval gates",
        "Ephemeral context with no persistent audit trail",
      ],
    },
  },
  {
    id: "aggregator",
    title: { pt: "Agregador de modelos", en: "Model aggregator" },
    subtitle: {
      pt: "Alternância de provedores em uma UI",
      en: "Multi-LLM switching in one UI",
    },
    traits: {
      pt: [
        "Conecta múltiplos LLMs, mas delega execução ao usuário",
        "Não coordena WorkOrders, handoffs ou revisão independente",
        "Foco em chat, não em ciclo operacional verificável",
      ],
      en: [
        "Connects multiple LLMs but leaves execution to the user",
        "Does not coordinate WorkOrders, handoffs, or independent review",
        "Chat-centric rather than verifiable operational lifecycle",
      ],
    },
  },
  {
    id: "synapse",
    title: {
      pt: "SYNAPSE — Autonomous AI Workspace",
      en: "SYNAPSE — Autonomous AI Workspace",
    },
    subtitle: {
      pt: "Infraestrutura governada de execução e orquestração",
      en: "Governed execution & orchestration infrastructure",
    },
    highlight: true,
    traits: {
      pt: [
        "Transforma objetivos em WorkOrders e WorkItems rastreáveis em DAG",
        "Políticas default-deny, aprovação exclusiva HUMAN e auditoria append-only",
        "MCP STDIO, Local API (79+ rotas), SSE com replay e pacotes Ed25519",
      ],
      en: [
        "Turns goals into traceable WorkOrders and DAG-planned WorkItems",
        "Default-deny policies, HUMAN-only approvals, and append-only audit trail",
        "MCP STDIO, Local API (79+ routes), replayable SSE, and Ed25519 packages",
      ],
    },
  },
];

export const SYNAPSE_ARCHITECTURE_LAYERS: readonly SynapseArchLayer[] = [
  {
    id: "core-runtime",
    code: "01",
    name: "Core & Runtime",
    group: "foundation",
    status: "implemented",
    statusNote: {
      pt: "Implementado e verificado (0 imports de saída no kernel)",
      en: "Implemented & verified (zero outgoing kernel imports)",
    },
    responsibility: {
      pt: "Estrutura central desacoplada: contratos do kernel sem dependências externas, ciclo de vida no SynapseRuntime, configuração JSONC validada por Zod, registro de projetos isolados e diagnósticos de ambiente.",
      en: "Decoupled core foundation: zero-outgoing-import kernel contracts, SynapseRuntime lifecycle, Zod-validated JSONC configuration, isolated project registry, and host diagnostics.",
    },
    components: [
      "src/kernel (contracts & events)",
      "SynapseRuntime",
      "Config JSONC + Zod",
      "ProjectRegistry",
      "SystemDiagnostics",
    ],
    examples: {
      pt: [
        "Auditoria automática de DAG (audit-deps.mjs) garantindo 0 ciclos entre 33 módulos",
        "Isolamento por projectId em eventos, consultas e workspaces",
        "Diagnóstico de binários opcionais (Ollama, FFmpeg, Whisper) com degradação limpa",
      ],
      en: [
        "Automated DAG audit (audit-deps.mjs) enforcing 0 cycles across 33 modules",
        "Strict projectId isolation across events, queries, and workspaces",
        "Host binary diagnostics (Ollama, FFmpeg, Whisper) with graceful degradation",
      ],
    },
    connectsTo: [
      "ai-intelligence",
      "workflow-autonomy",
      "security-governance",
      "persistence",
    ],
  },
  {
    id: "ai-intelligence",
    code: "02",
    name: "AI Intelligence",
    group: "intelligence",
    status: "prepared",
    statusNote: {
      pt: "Gateway e router implementados · modelos locais/pagos opt-in no host",
      en: "Gateway & router implemented · local/paid providers opt-in on host",
    },
    responsibility: {
      pt: "Camada agnóstica de provedores de IA: roteamento entre adaptadores, checagem de saúde sem poluir SSE, fallback offline, bloqueio padrão de provedores pagos (allowPaidProviders: false) e pipeline audiovisual.",
      en: "Provider-agnostic AI layer: multi-adapter routing, silent health probing, offline fallback, default-blocked paid providers (allowPaidProviders: false), and audiovisual pipeline.",
    },
    components: [
      "AgentGateway",
      "ProviderRouter",
      "Ollama / OpenAI-compatible",
      "Gemini opt-in (@google/genai)",
      "AudiovisualPipeline (Whisper / FFmpeg)",
    ],
    examples: {
      pt: [
        "Política allowPaidProviders desabilitada por padrão para impedir gastos acidentais",
        "Telemetria honesta de custo (null / PARTIAL_UNKNOWN quando o provedor não informa USD)",
        "Fallback seguro quando Ollama, FFmpeg ou Whisper não estão instalados no host",
      ],
      en: [
        "allowPaidProviders disabled by default to prevent accidental API spend",
        "Honest cost telemetry (null / PARTIAL_UNKNOWN when provider omits USD pricing)",
        "Graceful fallback when Ollama, FFmpeg, or Whisper are absent on host",
      ],
    },
    connectsTo: [
      "core-runtime",
      "agent-system",
      "knowledge-memory",
      "security-governance",
    ],
  },
  {
    id: "agent-system",
    code: "03",
    name: "Agent System",
    group: "intelligence",
    status: "implemented",
    statusNote: {
      pt: "Implementado (Stage 6 / 6.2 / 6.4 — identidades, ledger e handoffs)",
      en: "Implemented (Stage 6 / 6.2 / 6.4 — identities, ledger & handoffs)",
    },
    responsibility: {
      pt: "Coordena identidades verificadas no servidor (ActorPrincipal), delegação entre agentes, recibos de execução (RunReceipt), revisão independente (anti-self-review) e pacotes portáteis de handoff assinados com Ed25519.",
      en: "Coordinates server-verified identities (ActorPrincipal), multi-agent delegation, RunReceipts, independent ReviewVerdicts (anti-self-review), and Ed25519-signed portable Handoff Packages.",
    },
    components: [
      "ActorRegistry",
      "HandoffLedgerService",
      "RunReceipt & ReviewVerdict",
      "HandoffPackageService (v2.0.0 Ed25519)",
      "3-Cycle Review Circuit Breaker",
    ],
    examples: {
      pt: [
        "Impede que o mesmo ator que executou uma tarefa aprove a própria revisão (anti-self-review)",
        "Circuit breaker após 3 ciclos de revisão escalando automaticamente para ESCALATED_TO_HUMAN",
        "Exportação/importação de Handoff Packages verificados por SHA-256 + Ed25519 + PromptInjectionGuard",
      ],
      en: [
        "Blocks executors from self-approving their own RunReceipt (anti-self-review invariant)",
        "3-cycle review circuit breaker automatically escalating to ESCALATED_TO_HUMAN",
        "SHA-256 + Ed25519 + PromptInjectionGuard verified portable Handoff Packages",
      ],
    },
    connectsTo: [
      "ai-intelligence",
      "workflow-autonomy",
      "security-governance",
      "persistence",
    ],
  },
  {
    id: "workflow-autonomy",
    code: "04",
    name: "Workflow & Autonomy",
    group: "intelligence",
    status: "implemented",
    statusNote: {
      pt: "Implementado (Stage 6.4 — WorkOrderOrchestrator + ciclo de 13 etapas)",
      en: "Implemented (Stage 6.4 — WorkOrderOrchestrator + 13-step lifecycle)",
    },
    responsibility: {
      pt: "Converte objetivos em planos DAG determinísticos, vincula WorkOrders a WorkItems persistentes (Migration 017), controla concorrência (409 em execução duplicada), recupera falhas sem reexecutar tarefas concluídas e gerencia autonomia controlada.",
      en: "Turns goals into deterministic DAG plans, links WorkOrders to persistent WorkItems (Migration 017), prevents duplicate runs (409 Conflict), recovers crashes without replaying completed tasks, and runs governed autonomy.",
    },
    components: [
      "WorkOrderOrchestrator",
      "WorkEngine & WorkRecoveryService",
      "Deterministic DAG Planner",
      "SynapseDaemon & PersistentScheduler",
      "ProcessLeaseManager & GoalManager",
    ],
    examples: {
      pt: [
        "Ciclo operacional unificado em 13 etapas: da criação idempotente ao fechamento verificável",
        "Pausa em WAITING_APPROVAL sem fabricar recibos quando há ação mutável",
        "Fechamento exige 0 aprovações pendentes, 100% WorkItems concluídos, RunReceipt válido e ReviewVerdict independente",
      ],
      en: [
        "Unified 13-step operational lifecycle from idempotent creation to verifiable closure",
        "Pauses in WAITING_APPROVAL without fabricating receipts on mutating actions",
        "Closure enforces 0 pending approvals, 100% completed WorkItems, passing RunReceipt, and independent ReviewVerdict",
      ],
    },
    connectsTo: [
      "core-runtime",
      "agent-system",
      "execution-integrations",
      "security-governance",
      "persistence",
    ],
  },
  {
    id: "knowledge-memory",
    code: "05",
    name: "Knowledge & Memory",
    group: "intelligence",
    status: "implemented",
    statusNote: {
      pt: "Implementado (FTS5 + busca híbrida vetorial + Context Bridge)",
      en: "Implemented (FTS5 + hybrid vector search + Context Bridge)",
    },
    responsibility: {
      pt: "Gerencia memória persistente, montagem contextual isolada por projeto (Context Bridge), busca híbrida (SQLite FTS5 + embeddings vetoriais), pipeline de pesquisa respeitosa, trilhas de aprendizado e briefings.",
      en: "Manages persistent memory, project-isolated context assembly (Context Bridge), hybrid search (SQLite FTS5 + vector embeddings), respectful research pipelines, learning intelligence, and daily briefings.",
    },
    components: [
      "ContextBridge",
      "MemoryStore",
      "SemanticKnowledge (FTS5 + Vectors)",
      "KnowledgePipeline & KnowledgeRadar",
      "ResearchEngine & Briefing",
    ],
    examples: {
      pt: [
        "Busca híbrida combinando lexical SQLite FTS5 e similaridade vetorial local",
        "Proveniência preservada e isolamento estrito de contexto por projeto",
        "Escaneamento contra prompt injection antes de injetar contexto externo",
      ],
      en: [
        "Hybrid retrieval combining local SQLite FTS5 lexical search and vector similarity",
        "Preserved provenance and strict per-project context isolation",
        "Prompt injection scanning prior to ingesting external context",
      ],
    },
    connectsTo: ["ai-intelligence", "workflow-autonomy", "persistence"],
  },
  {
    id: "execution-integrations",
    code: "06",
    name: "Execution & Integrations",
    group: "foundation",
    status: "implemented",
    statusNote: {
      pt: "Implementado (21 tools + 17 MCP + 79+ rotas API + 17 views UI)",
      en: "Implemented (21 tools + 17 MCP + 79+ API routes + 17 UI views)",
    },
    responsibility: {
      pt: "Executa operações governadas em arquivos, Git e processos (shell: false), expõe servidor MCP STDIO JSON-RPC 2.0, LocalApiServer estritamente em 127.0.0.1 com SSE com replay, Workspace UI zero-bloat e adaptadores (Obsidian, Computer-Use).",
      en: "Runs governed file, Git, and process operations (shell: false), exposes JSON-RPC 2.0 MCP STDIO server, loopback-only LocalApiServer (127.0.0.1) with replayable SSE, zero-bloat Workspace UI, and adapters (Obsidian, Computer-Use).",
    },
    components: [
      "ExecutionEngine & ToolRegistry (21)",
      "FileManager & GitManager",
      "MCP STDIO Server (17 tools)",
      "LocalApiServer (79+ routes) & SseBroker",
      "Workspace UI (17 views) & ObsidianBridge",
    ],
    examples: {
      pt: [
        "SSE com IDs monotônicos, buffer de 500 eventos, Last-Event-ID e resync_required por projeto",
        "View Work Orders na Workspace UI conectada ao estado real do SQLite",
        "ObsidianBridge validado em vault isolado (vault pessoal e registro global MCP são opt-in)",
      ],
      en: [
        "Monotonic-ID SSE with 500-event replay buffer, Last-Event-ID, and project-scoped resync_required",
        "Workspace UI Work Orders view wired directly to real SQLite operational state",
        "ObsidianBridge validated on isolated vault (personal vault & global IDE MCP registration are opt-in)",
      ],
    },
    connectsTo: ["workflow-autonomy", "security-governance", "persistence"],
  },
  {
    id: "security-governance",
    code: "07",
    name: "Security & Governance",
    group: "governance",
    status: "implemented",
    statusNote: {
      pt: "Implementado e auditado (Stages 6.2 e 6.3 P0/P1 + testes adversariais)",
      en: "Implemented & audited (Stages 6.2 & 6.3 P0/P1 + adversarial suites)",
    },
    responsibility: {
      pt: "Aplica segurança por padrão (default-deny) em todas as bordas: contenção canônica anti-hardlink/reparse, análise de risco de comandos, aprovação exclusiva HUMAN com nonce único, cofre de credenciais do SO, Ed25519 + Trust Store HMAC-SHA256 e auditoria append-only.",
      en: "Enforces default-deny security across all boundaries: anti-hardlink/reparse workspace confinement, command risk analysis, HUMAN-only single-use approvals, OS CredentialVault, Ed25519 + HMAC-SHA256 Trust Store, and append-only audit logging.",
    },
    components: [
      "PolicyEngine (default-deny)",
      "WorkspaceGuard & CommandAnalyzer",
      "ApprovalCenter (revalidateAndConsume)",
      "CredentialVault (Ed25519 + HMAC)",
      "AuditService & PromptInjectionGuard",
    ],
    examples: {
      pt: [
        "Servidor MCP recusa ligação como ator HUMAN e valida cada uma das 17 ferramentas com Zod",
        "Troca de token bootstrap de uso único (/auth/exchange) na Local API com resolução de principal no servidor",
        "Redação automática de segredos em logs Pino, eventos SSE e auditoria SQLite",
      ],
      en: [
        "MCP server refuses HUMAN principal binding and Zod-validates all 17 governed tools",
        "Single-use bootstrap token exchange (/auth/exchange) on Local API with server-bound actor resolution",
        "Automatic secret redaction across Pino logs, SSE frames, and SQLite audit records",
      ],
    },
    connectsTo: [
      "core-runtime",
      "agent-system",
      "workflow-autonomy",
      "execution-integrations",
      "persistence",
    ],
  },
  {
    id: "persistence",
    code: "08",
    name: "Persistence",
    group: "governance",
    status: "implemented",
    statusNote: {
      pt: "Implementado (node:sqlite WAL + 17 migrations append-only)",
      en: "Implemented (node:sqlite WAL + 17 append-only migrations)",
    },
    responsibility: {
      pt: "Armazenamento transacional local sem banco externo: node:sqlite em modo WAL com foreign keys ativas, índice full-text FTS5, 17 migrations imutáveis (001–017) e repositórios tipados para tarefas, projetos, memória, aprovações, auditoria e handoffs.",
      en: "Zero-external-DB local transactional storage: node:sqlite in WAL mode with foreign keys enabled, FTS5 full-text index, 17 immutable migrations (001–017), and typed repositories for tasks, projects, memory, approvals, audit, and handoffs.",
    },
    components: [
      "node:sqlite (DatabaseSync WAL)",
      "Migrations 001–017 (append-only)",
      "work_order_work_items (UNIQUE work_id)",
      "AuditRepository & HandoffRepository",
      "TaskRepository & MemoryRepository",
    ],
    examples: {
      pt: [
        "Migration 017 cria associação relacional persistente WorkOrder ↔ WorkItem com propriedade única",
        "Transições, recibos, veredictos e auditoria sobrevivem integralmente a reinicializações",
        "Tie-breaker determinístico por rowid DESC em consultas de recibos e veredictos",
      ],
      en: [
        "Migration 017 enforces persistent relational WorkOrder ↔ WorkItem ownership with UNIQUE(work_id)",
        "Transitions, receipts, verdicts, and audit trails survive full server restarts",
        "Deterministic rowid DESC tie-breaking for receipt and verdict history queries",
      ],
    },
    connectsTo: ["core-runtime", "agent-system", "workflow-autonomy", "knowledge-memory"],
  },
];

export const SYNAPSE_CAPABILITIES: readonly SynapseCapability[] = [
  {
    id: "multi-provider",
    title: "Multi-Provider Intelligence",
    status: "prepared",
    summary: {
      pt: "Gateway agnóstico com ProviderRouter, probes silenciosos e governança explícita de custo.",
      en: "Provider-agnostic gateway with ProviderRouter, silent health probes, and explicit cost governance.",
    },
    highlights: {
      pt: [
        "Adaptadores para Ollama local, endpoints OpenAI-compatible e Gemini opt-in (@google/genai)",
        "allowPaidProviders desabilitado por padrão (zero consumo de API sem opt-in explícito)",
        "Fallback offline limpo e telemetria honesta quando custo USD não é reportado",
      ],
      en: [
        "Adapters for local Ollama, OpenAI-compatible endpoints, and opt-in Gemini (@google/genai)",
        "allowPaidProviders disabled by default (zero accidental API spend)",
        "Clean offline fallback and honest cost status when USD pricing is unavailable",
      ],
    },
    caveat: {
      pt: "Execução local com Ollama/Whisper depende de binários opcionais instalados pelo operador.",
      en: "Local Ollama/Whisper execution requires optional host binaries installed by the operator.",
    },
  },
  {
    id: "multi-agent",
    title: "Multi-Agent Orchestration",
    status: "implemented",
    summary: {
      pt: "Identidades verificadas no servidor, ledger de handoffs e revisão independente anti-self-review.",
      en: "Server-verified identities, Handoff Ledger, and anti-self-review independent verification.",
    },
    highlights: {
      pt: [
        "ActorRegistry com papéis distintos e bloqueio de falsificação de ator (403)",
        "RunReceipt + ReviewVerdict com circuit breaker após 3 ciclos → ESCALATED_TO_HUMAN",
        "Handoff Packages portáteis v2.0.0 assinados com Ed25519 para pontes entre ambientes",
      ],
      en: [
        "ActorRegistry with distinct principal roles and actor-spoofing rejection (403)",
        "RunReceipt + ReviewVerdict with 3-cycle circuit breaker → ESCALATED_TO_HUMAN",
        "Portable Ed25519-signed v2.0.0 Handoff Packages for cross-environment bridges",
      ],
    },
  },
  {
    id: "autonomous-workflows",
    title: "Autonomous Workflows",
    status: "implemented",
    summary: {
      pt: "WorkOrderOrchestrator conectando planejamento DAG, WorkItems persistentes, recuperação e fechamento.",
      en: "WorkOrderOrchestrator bridging DAG planning, persistent WorkItems, crash recovery, and closure gates.",
    },
    highlights: {
      pt: [
        "Ciclo operacional de 13 etapas com idempotencyKey e lock contra execução duplicada (409)",
        "WorkRecoveryService retoma execuções interrompidas sem reexecutar tarefas já concluídas",
        "SynapseDaemon com PersistentScheduler, ProcessLeaseManager e metas de longo prazo",
      ],
      en: [
        "13-step operational lifecycle with idempotencyKey and duplicate-run locking (409)",
        "WorkRecoveryService resumes interrupted work without replaying completed tasks",
        "SynapseDaemon with PersistentScheduler, ProcessLeaseManager, and long-term goals",
      ],
    },
  },
  {
    id: "knowledge-intelligence",
    title: "Knowledge Intelligence",
    status: "implemented",
    summary: {
      pt: "Context Bridge, busca híbrida FTS5 + vetorial e isolamento de memória por projeto.",
      en: "Context Bridge, hybrid FTS5 + vector retrieval, and per-project memory isolation.",
    },
    highlights: {
      pt: [
        "Busca híbrida local combinando SQLite FTS5 e embeddings semânticos",
        "Context Bridge com proveniência rastreável e proteção contra prompt injection",
        "Pipelines de pesquisa, radar de conhecimento, trilhas de aprendizado e briefings",
      ],
      en: [
        "Local hybrid search combining SQLite FTS5 and semantic vector embeddings",
        "Context Bridge with traceable provenance and prompt-injection defense",
        "Research pipelines, knowledge radar, learning intelligence, and daily briefings",
      ],
    },
  },
  {
    id: "governance-security",
    title: "Governance & Security",
    status: "implemented",
    summary: {
      pt: "Segurança por padrão (default-deny), aprovações exclusivamente humanas e criptografia nativa.",
      en: "Default-deny security, HUMAN-only approval gates, and native cryptographic integrity.",
    },
    highlights: {
      pt: [
        "PolicyEngine, WorkspaceGuard (bloqueio de hardlinks/reparse), CommandAnalyzer e Redactor",
        "ApprovalCenter com revalidateAndConsume, digest SHA-256, expiração e nonce único",
        "CredentialVault (Windows Credential Manager) com chaves Ed25519 e Trust Store HMAC-SHA256",
      ],
      en: [
        "PolicyEngine, WorkspaceGuard (hardlink/reparse blocking), CommandAnalyzer, and Redactor",
        "ApprovalCenter with revalidateAndConsume, SHA-256 digest, expiry, and single-use nonce",
        "CredentialVault (Windows Credential Manager) with Ed25519 keys & HMAC-SHA256 Trust Store",
      ],
    },
  },
  {
    id: "tool-integration",
    title: "Tool & Application Integration",
    status: "implemented",
    summary: {
      pt: "MCP STDIO, Local API governada com SSE com replay, Workspace UI e adaptadores locais.",
      en: "MCP STDIO, governed Local API with replayable SSE, Workspace UI, and local adapters.",
    },
    highlights: {
      pt: [
        "Servidor MCP STDIO JSON-RPC 2.0 com 17 ferramentas auditadas, 6 recursos e 3 prompts",
        "LocalApiServer (127.0.0.1:4789) com 79+ rotas, SSE scoped por projeto e 17 views UI",
        "21 ferramentas internas de File/Git/Shell (shell: false) + ObsidianBridge validado",
      ],
      en: [
        "JSON-RPC 2.0 MCP STDIO server exposing 17 audited tools, 6 resources, and 3 prompts",
        "LocalApiServer (127.0.0.1:4789) with 79+ routes, project-scoped SSE, and 17 UI views",
        "21 internal File/Git/Shell tools (shell: false) + validated ObsidianBridge",
      ],
    },
    caveat: {
      pt: "LocalApiServer permanece estritamente em loopback (127.0.0.1); Remote HTTP MCP está adiado até modelo OAuth/RBAC/TLS.",
      en: "LocalApiServer stays strictly loopback-bound (127.0.0.1); remote HTTP MCP is deferred until OAuth/RBAC/TLS.",
    },
  },
];

export const SYNAPSE_TECHNOLOGIES: readonly string[] = [
  "TypeScript 5.8",
  "Node.js 22+",
  "node:sqlite + FTS5",
  "MCP (JSON-RPC 2.0 STDIO)",
  "Local REST API + SSE",
  "Ed25519",
  "HMAC-SHA256",
  "Zod 4",
  "Commander",
  "Pino",
  "@google/genai (opt-in)",
  "Vitest 4",
  "Biome 2",
  "GitHub Actions CI",
];

export const SYNAPSE_ENGINEERING_PRINCIPLES: readonly SynapseEngineeringPrinciple[] = [
  {
    id: "modular-dag",
    title: { pt: "Arquitetura modular acíclica", en: "Acyclic modular architecture" },
    detail: {
      pt: "33 módulos auditados por script (0 ciclos) sobre um kernel com 0 imports de saída e apenas 4 dependências de produção.",
      en: "33 script-audited modules (0 cycles) over a zero-outgoing-import kernel with just 4 runtime dependencies.",
    },
  },
  {
    id: "default-deny",
    title: { pt: "Segurança por padrão (default-deny)", en: "Default-deny security" },
    detail: {
      pt: "Toda mutação exige política explícita, confinamento de workspace, análise de risco e redação automática de segredos.",
      en: "Every mutation requires explicit policy checks, workspace confinement, risk analysis, and automatic secret redaction.",
    },
  },
  {
    id: "transactional-cas",
    title: {
      pt: "Persistência transacional & idempotência",
      en: "Transactional persistence & idempotency",
    },
    detail: {
      pt: "SQLite WAL com 17 migrations append-only, idempotencyKey, CAS no Handoff Ledger e tie-breakers determinísticos.",
      en: "SQLite WAL with 17 append-only migrations, idempotencyKey, Handoff Ledger CAS, and deterministic ordering.",
    },
  },
  {
    id: "recovery",
    title: {
      pt: "Recuperação sem replay indevido",
      en: "Safe crash recovery without replay",
    },
    detail: {
      pt: "WorkRecoveryService retoma WorkOrders interrompidas preservando tarefas já concluídas sem reexecutar efeitos colaterais.",
      en: "WorkRecoveryService resumes interrupted WorkOrders while preserving completed tasks without replaying side effects.",
    },
  },
  {
    id: "human-governance",
    title: {
      pt: "Aprovação humana & anti-self-review",
      en: "Human governance & anti-self-review",
    },
    detail: {
      pt: "Ações de alto risco exigem principal HUMAN verificado (nonce único); executores não podem aprovar a própria revisão.",
      en: "High-risk operations require verified HUMAN principals (single-use nonce); executors cannot approve their own reviews.",
    },
  },
  {
    id: "cross-platform-ci",
    title: {
      pt: "Testes integrados & CI multiplataforma",
      en: "Integration testing & multi-OS CI",
    },
    detail: {
      pt: "58 suítes (192 testes: unit, integração, segurança adversarial e E2E) executadas em matriz Linux e Windows.",
      en: "58 test suites (192 tests: unit, integration, adversarial security, and E2E) verified on Linux & Windows CI.",
    },
  },
];

export const SYNAPSE_EVOLUTION: readonly SynapseEvolutionStage[] = [
  {
    id: "stage-0-1",
    stage: "Stages 0–1",
    status: "implemented",
    title: {
      pt: "Fundação Core, Runtime e Security Baseline",
      en: "Core Foundation, Runtime & Security Baseline",
    },
    summary: {
      pt: "Contratos do kernel, configuração JSONC + Zod, SQLite local, PolicyEngine default-deny, WorkspaceGuard, Redactor e AuditService.",
      en: "Kernel contracts, JSONC + Zod config, local SQLite, default-deny PolicyEngine, WorkspaceGuard, Redactor, and AuditService.",
    },
    deliverables: ["Kernel", "PolicyEngine", "AuditService", "node:sqlite"],
  },
  {
    id: "stage-2",
    stage: "Stage 2",
    status: "implemented",
    title: {
      pt: "WorkspaceLock e 21 ferramentas tipadas (File & Git)",
      en: "WorkspaceLock & 21 Typed Tools (File & Git)",
    },
    summary: {
      pt: "FIFO RWLock contra escritas concorrentes, 7 ferramentas de arquivo confinadas (anti-hardlink/reparse) e 13 ferramentas Git com GitPreflight.",
      en: "Fair FIFO RWLock preventing concurrent corruption, 7 confined file tools (anti-hardlink/reparse), and 13 Git tools with GitPreflight.",
    },
    deliverables: [
      "WorkspaceLock",
      "FileManager (7)",
      "GitManager (13)",
      "Phase 2 Audit",
    ],
  },
  {
    id: "stage-3",
    stage: "Stage 3",
    status: "implemented",
    title: {
      pt: "WorkEngine, Provider Gateway, Local API e Workspace UI",
      en: "WorkEngine, Provider Gateway, Local API & Workspace UI",
    },
    summary: {
      pt: "Planejador DAG determinístico, WorkEngine com recuperação, ProviderRouter agnóstico, LocalApiServer (127.0.0.1) e interface web local.",
      en: "Deterministic DAG planner, recoverable WorkEngine, provider-agnostic router, loopback LocalApiServer, and local web workspace UI.",
    },
    deliverables: ["WorkEngine", "ProviderRouter", "LocalApiServer", "Workspace UI"],
  },
  {
    id: "stage-4-5",
    stage: "Stages 4–5",
    status: "implemented",
    title: {
      pt: "Autonomia, Conhecimento Híbrido e Diagnósticos",
      en: "Autonomy, Hybrid Knowledge & Diagnostics",
    },
    summary: {
      pt: "SynapseDaemon + agendador persistente, base de conhecimento FTS5 + busca híbrida vetorial, briefings, computer-use governado e diagnósticos de host.",
      en: "SynapseDaemon + persistent scheduler, FTS5 + hybrid semantic search, briefings, governed computer-use, and host diagnostics.",
    },
    deliverables: ["SynapseDaemon", "FTS5 + Vectors", "ContextBridge", "Computer-Use"],
  },
  {
    id: "stage-6-0-3",
    stage: "Stages 6.0–6.3",
    status: "implemented",
    title: {
      pt: "Multiagente, MCP STDIO, Ed25519 e Hardening P0/P1",
      en: "Multi-Agent, MCP STDIO, Ed25519 & P0/P1 Hardening",
    },
    summary: {
      pt: "ActorRegistry, Handoff Ledger, servidor MCP STDIO (17 tools), pacotes Ed25519 + Trust Store HMAC, ObsidianBridge, CI multi-OS e remediações P0/P1.",
      en: "ActorRegistry, Handoff Ledger, 17-tool MCP STDIO server, Ed25519 + Trust Store HMAC packages, ObsidianBridge, multi-OS CI, and P0/P1 hardening.",
    },
    deliverables: ["MCP STDIO (17)", "Ed25519 + HMAC", "ActorRegistry", "GitHub CI"],
  },
  {
    id: "stage-6-4",
    stage: "Stage 6.4",
    status: "implemented",
    title: {
      pt: "WorkOrderOrchestrator, Migration 017 e SSE com Replay",
      en: "WorkOrderOrchestrator, Migration 017 & Replayable SSE",
    },
    summary: {
      pt: "Integração operacional ponta a ponta entre WorkOrder e WorkItem (ciclo de 13 etapas), 79+ rotas API, SSE scoped com Last-Event-ID e view Work Orders (branch stage6.4).",
      en: "End-to-end WorkOrder ↔ WorkItem orchestration (13-step lifecycle), 79+ API routes, project-scoped replayable SSE, and Work Orders UI (stage6.4 branch).",
    },
    deliverables: [
      "WorkOrderOrchestrator",
      "Migration 017",
      "Replay SSE",
      "58 Test Suites",
    ],
  },
  {
    id: "stage-next",
    stage: "Next",
    status: "planned",
    title: {
      pt: "Consolidação na main e extensões futuras controladas",
      en: "Main-Branch Consolidation & Future Controlled Extensions",
    },
    summary: {
      pt: "Merge da branch Stage 6.4 após revisão final, integração opt-in com binários locais (Ollama/Whisper) e vault Obsidian pessoal, e avaliação futura de MCP HTTP remoto com OAuth/RBAC/TLS.",
      en: "Merging Stage 6.4 into main after final review, opt-in host binaries (Ollama/Whisper) & personal Obsidian vault, and future remote HTTP MCP under full OAuth/RBAC/TLS.",
    },
    deliverables: ["Merge Stage 6.4", "Opt-in Host Tools", "Remote MCP (OAuth/TLS)"],
  },
];

export const SIMULATOR_AGENTS: readonly SimulatorAgent[] = [
  {
    id: "planner",
    name: "Planner Agent",
    actorKind: "AGENT_INTERNAL",
    role: {
      pt: "Interpreta o objetivo, valida escopo do projeto e decompõe a WorkOrder em WorkItems determinísticos em DAG.",
      en: "Interprets the request, validates project scope, and decomposes the WorkOrder into deterministic DAG WorkItems.",
    },
    permissions: ["workorder.create", "work.plan", "context.read"],
    tools: ["planner.decompose", "project.resolve"],
  },
  {
    id: "researcher",
    name: "Context Agent",
    actorKind: "AGENT_INTERNAL",
    role: {
      pt: "Consulta o Context Bridge e a busca híbrida (SQLite FTS5 + vetores) preservando proveniência e bloqueando prompt injection.",
      en: "Queries Context Bridge and hybrid search (SQLite FTS5 + vectors) while preserving provenance and scanning for prompt injection.",
    },
    permissions: ["knowledge.search", "memory.read", "file.read"],
    tools: ["context.bridge", "semantic.hybrid_search", "file.list"],
  },
  {
    id: "executor",
    name: "Execution Agent",
    actorKind: "AGENT_INTERNAL",
    role: {
      pt: "Aciona ferramentas tipadas sob WorkspaceLock e PolicyEngine; pausa automaticamente quando uma escrita requer aprovação HUMAN.",
      en: "Invokes typed tools under WorkspaceLock and PolicyEngine; pauses automatically whenever a mutation requires HUMAN approval.",
    },
    permissions: ["file.read", "file.write (gated)", "git.status"],
    tools: ["file.read", "file.create", "workspace.lock"],
  },
  {
    id: "reviewer",
    name: "Independent Reviewer",
    actorKind: "REVIEWER_INDEPENDENT",
    role: {
      pt: "Principal distinto do executor (anti-self-review) que valida evidências do RunReceipt e emite o ReviewVerdict antes do fechamento.",
      en: "Distinct principal from the executor (anti-self-review) that validates RunReceipt evidence and issues ReviewVerdict prior to closure.",
    },
    permissions: ["receipt.inspect", "review.verdict", "audit.read"],
    tools: ["handoff.verify_receipt", "handoff.submit_verdict"],
  },
];

export const SYNAPSE_SIMULATOR_SCENARIOS: readonly SimulatorScenario[] = [
  {
    id: "file-report",
    title: {
      pt: "Análise de arquivos e relatório estruturado",
      en: "Workspace file analysis & structured report",
    },
    prompt: {
      pt: "Analise um conjunto de arquivos do projeto, organize as informações e produza um relatório técnico.",
      en: "Analyze a set of project files, organize the findings, and produce a structured technical report.",
    },
    workOrderId: "WO-2026-041",
    riskLevel: "MEDIUM",
    approvalAction: {
      pt: "Gravar relatório consolidado em reports/architecture-summary.md dentro do workspace confinado",
      en: "Write consolidated report to reports/architecture-summary.md inside the confined workspace",
    },
    approvalDigest: "sha256:9f4c…e81b",
    steps: [
      {
        id: "request",
        index: 1,
        title: "Request Received",
        label: { pt: "Solicitação recebida", en: "Request received" },
        layerId: "execution-integrations",
        agentId: "planner",
        component: "LocalApiServer / WorkOrderOrchestrator",
        tool: "POST /api/workorders",
        policyVerdict: "ALLOW",
        summary: {
          pt: "WorkOrder WO-2026-041 registrada com idempotencyKey e principal autenticado no servidor.",
          en: "WorkOrder WO-2026-041 registered with idempotencyKey and server-bound actor principal.",
        },
        technicalDetail: {
          pt: "Payload validado por Zod; projectId isolado e evento WORKORDER_CREATED emitido no SynapseEventBus.",
          en: "Zod-validated payload; projectId isolated and WORKORDER_CREATED emitted to SynapseEventBus.",
        },
        auditEvent: "WORKORDER_CREATED · actor=human-owner · scope=project:demo",
      },
      {
        id: "intent",
        index: 2,
        title: "Intent Analysis",
        label: { pt: "Análise de intenção", en: "Intent analysis" },
        layerId: "core-runtime",
        agentId: "planner",
        component: "CommandAnalyzer + PolicyEngine",
        tool: "policy.evaluate",
        policyVerdict: "ALLOW",
        summary: {
          pt: "Objetivo classificado em leitura de arquivos (LOW) + geração de relatório escrito (MEDIUM — requer gate).",
          en: "Goal classified into file inspection (LOW) + report write mutation (MEDIUM — requires approval gate).",
        },
        technicalDetail: {
          pt: "PromptInjectionGuard inspeciona entrada; PolicyEngine fixa piso de risco MEDIUM no servidor.",
          en: "PromptInjectionGuard scans input; PolicyEngine enforces server-side MEDIUM risk floor.",
        },
        auditEvent: "POLICY_EVALUATED · riskFloor=MEDIUM · mutatingWrite=true",
      },
      {
        id: "planning",
        index: 3,
        title: "Task Planning",
        label: { pt: "Planejamento em DAG", en: "DAG task planning" },
        layerId: "workflow-autonomy",
        agentId: "planner",
        component: "Planner + WorkEngine",
        tool: "workEngine.planWork",
        policyVerdict: "ALLOW",
        summary: {
          pt: "Objetivo decomposto em 3 WorkItems encadeados (leitura → contexto → síntese) vinculados na Migration 017.",
          en: "Goal decomposed into 3 chained WorkItems (scan → context → synthesis) linked via Migration 017.",
        },
        technicalDetail: {
          pt: "Tabela work_order_work_items garante propriedade única UNIQUE(work_id) no mesmo projeto.",
          en: "work_order_work_items enforces UNIQUE(work_id) ownership within the same project scope.",
        },
        auditEvent: "PLANNING_COMPLETED · workItems=3 · dagMode=deterministic",
      },
      {
        id: "assignment",
        index: 4,
        title: "Agent Assignment",
        label: { pt: "Atribuição de agentes", en: "Agent assignment" },
        layerId: "agent-system",
        agentId: "planner",
        component: "ActorRegistry + HandoffLedger",
        tool: "handoff.assign",
        policyVerdict: "ALLOW",
        summary: {
          pt: "Responsabilidades atribuídas a Context Agent (leitura), Execution Agent (escrita) e Independent Reviewer.",
          en: "Responsibilities assigned to Context Agent (retrieval), Execution Agent (write), and Independent Reviewer.",
        },
        technicalDetail: {
          pt: "Revisor independente registrado com principal distinto para preservar invariante anti-self-review.",
          en: "Independent reviewer bound to a distinct principal to enforce anti-self-review invariants.",
        },
        auditEvent: "HANDOFF_ASSIGNED · executor=agent-exec · reviewer=agent-rev",
      },
      {
        id: "execution",
        index: 5,
        title: "Execution",
        label: { pt: "Execução governada", en: "Governed execution" },
        layerId: "execution-integrations",
        agentId: "executor",
        component: "FileManager + WorkspaceLock",
        tool: "file.list + file.read (shell: false)",
        policyVerdict: "ALLOW",
        summary: {
          pt: "WorkspaceGuard valida caminhos canônicos (anti-symlink/hardlink); 12 arquivos lidos sob trava compartilhada.",
          en: "WorkspaceGuard validates canonical paths (anti-symlink/hardlink); 12 files read under shared lock.",
        },
        technicalDetail: {
          pt: "Nenhuma invocação de shell; Redactor mascara automaticamente qualquer padrão sensível detectado.",
          en: "Zero shell invocation; Redactor automatically scrubs any sensitive pattern detected.",
        },
        auditEvent: "TOOL_EXECUTED · file.read ×12 · lock=WorkspaceLock(SHARED)",
      },
      {
        id: "knowledge",
        index: 6,
        title: "Knowledge Retrieval",
        label: { pt: "Recuperação contextual", en: "Knowledge retrieval" },
        layerId: "knowledge-memory",
        agentId: "researcher",
        component: "ContextBridge + SemanticKnowledge",
        tool: "semantic.hybrid_search (FTS5 + Vectors)",
        policyVerdict: "ALLOW",
        summary: {
          pt: "Busca híbrida recupera ADRs e histórico do projeto com proveniência explícita para enriquecer o relatório.",
          en: "Hybrid search retrieves matching project ADRs and history with explicit provenance to enrich the report.",
        },
        technicalDetail: {
          pt: "Isolado por projectId; 4 referências verificadas anexadas ao pacote de contexto sem dados externos.",
          en: "Project-scoped query; 4 verified references attached to context bundle without cross-project bleed.",
        },
        auditEvent: "CONTEXT_ASSEMBLED · fts5Hits=4 · provenance=verified",
        contextRef: "ADR-001 · ADR-004 · ADR-016 · PROJECT_STATE",
      },
      {
        id: "verification",
        index: 7,
        title: "Verification",
        label: { pt: "Verificação e recibo", en: "Verification & receipt" },
        layerId: "agent-system",
        agentId: "reviewer",
        component: "Independent Reviewer + HandoffLedger",
        tool: "handoff.verify_receipt",
        policyVerdict: "VERIFIED",
        summary: {
          pt: "Rascunho do relatório validado quanto à estrutura, redação de segredos e coerência com os arquivos lidos.",
          en: "Draft report verified for structure, secret redaction, and fidelity against inspected source files.",
        },
        technicalDetail: {
          pt: "RunReceipt preliminar gerado com evidências rastreáveis; escrita final aguarda aprovação humana.",
          en: "Preliminary RunReceipt assembled with traceable evidence; final file write awaits human approval.",
        },
        auditEvent: "VERIFICATION_COMPLETED · checksPassed=true · redactionClean=true",
      },
      {
        id: "approval",
        index: 8,
        title: "Human Approval",
        label: { pt: "Aprovação humana", en: "Human approval" },
        layerId: "security-governance",
        agentId: "executor",
        component: "ApprovalCenter (HUMAN-Only Gate)",
        tool: "POST /api/approvals/:id/decide",
        policyVerdict: "REQUIRE_HUMAN",
        requiresHumanApproval: true,
        summary: {
          pt: "Execução pausada em WAITING_APPROVAL: gravar reports/architecture-summary.md requer decisão de principal HUMAN.",
          en: "Execution paused in WAITING_APPROVAL: writing reports/architecture-summary.md requires a verified HUMAN decision.",
        },
        technicalDetail: {
          pt: "ApprovalCenter valida digest SHA-256 dos parâmetros, expiração e nonce único (revalidateAndConsume).",
          en: "ApprovalCenter validates parameter SHA-256 digest, expiry, and single-use nonce (revalidateAndConsume).",
        },
        auditEvent: "APPROVAL_REQUESTED · requiredActor=HUMAN · digest=sha256:9f4c…e81b",
      },
      {
        id: "completion",
        index: 9,
        title: "Completion",
        label: { pt: "Conclusão auditada", en: "Audited completion" },
        layerId: "persistence",
        agentId: "reviewer",
        component: "WorkOrderOrchestrator + SQLite WAL",
        tool: "POST /api/workorders/:id/close",
        policyVerdict: "VERIFIED",
        summary: {
          pt: "Relatório gravado, RunReceipt + ReviewVerdict independente registrados e WorkOrder encerrada no SQLite.",
          en: "Report written, RunReceipt + independent ReviewVerdict recorded, and WorkOrder closed in SQLite.",
        },
        technicalDetail: {
          pt: "Gate de fechamento confirmou 0 aprovações pendentes, 100% WorkItems COMPLETED e trilha append-only íntegra.",
          en: "Closure gate verified 0 pending approvals, 100% COMPLETED WorkItems, and intact append-only audit trail.",
        },
        auditEvent: "WORKORDER_CLOSED · receipt=PASSED · verdict=APPROVED",
      },
    ],
    finalOutput: {
      pt: [
        "Artefato simulado: reports/architecture-summary.md (gerado após aprovação HUMAN)",
        "12 arquivos agrupados em 3 domínios · 4 referências de contexto (FTS5 + vetores) vinculadas",
        "RunReceipt + ReviewVerdict independente + 9 eventos append-only registrados em SQLite WAL",
      ],
      en: [
        "Simulated artifact: reports/architecture-summary.md (written after HUMAN approval)",
        "12 files organized into 3 domains · 4 verified context references (FTS5 + vectors) linked",
        "RunReceipt + independent ReviewVerdict + 9 append-only events recorded in SQLite WAL",
      ],
    },
  },
  {
    id: "handoff-package",
    title: {
      pt: "Auditoria de repositório e Handoff Package Ed25519",
      en: "Repository check & Ed25519 Handoff Package",
    },
    prompt: {
      pt: "Verifique o estado do repositório Git, consolide o diagnóstico técnico e exporte um Handoff Package assinado.",
      en: "Inspect Git repository state, consolidate technical diagnostics, and export a signed Handoff Package.",
    },
    workOrderId: "WO-2026-042",
    riskLevel: "HIGH",
    approvalAction: {
      pt: "Assinar Handoff Package v2.0.0 com chave Ed25519 do CredentialVault e exportar pacote redigido",
      en: "Sign v2.0.0 Handoff Package with CredentialVault Ed25519 key and export redacted bundle",
    },
    approvalDigest: "sha256:3a71…c04d",
    steps: [
      {
        id: "request",
        index: 1,
        title: "Request Received",
        label: { pt: "Solicitação recebida", en: "Request received" },
        layerId: "execution-integrations",
        agentId: "planner",
        component: "MCP STDIO / LocalApiServer",
        tool: "workorder.create",
        policyVerdict: "ALLOW",
        summary: {
          pt: "WorkOrder WO-2026-042 aberta com nível de risco HIGH para auditoria e exportação assinada.",
          en: "WorkOrder WO-2026-042 created with HIGH risk floor for repository check and signed export.",
        },
        technicalDetail: {
          pt: "Servidor MCP valida esquema Zod e bloqueia qualquer tentativa de binding como ator HUMAN.",
          en: "MCP server enforces Zod schema validation and refuses HUMAN actor binding from external clients.",
        },
        auditEvent: "WORKORDER_CREATED · risk=HIGH · idempotency=verified",
      },
      {
        id: "intent",
        index: 2,
        title: "Intent Analysis",
        label: { pt: "Análise de intenção", en: "Intent analysis" },
        layerId: "security-governance",
        agentId: "planner",
        component: "PolicyEngine + CommandAnalyzer",
        tool: "policy.evaluate",
        policyVerdict: "ALLOW",
        summary: {
          pt: "Separa inspeção somente leitura de Git (LOW) da assinatura criptográfica Ed25519 (HIGH).",
          en: "Separates read-only Git inspection (LOW) from Ed25519 cryptographic signing (HIGH).",
        },
        technicalDetail: {
          pt: "Exige GitPreflight com diretório externo de hooks e aprovação humana obrigatória no encerramento HIGH.",
          en: "Enforces GitPreflight with isolated hooks dir and mandatory HUMAN approval for HIGH-risk closure.",
        },
        auditEvent: "POLICY_EVALUATED · gitPreflight=ON · cryptoSignGate=HUMAN",
      },
      {
        id: "planning",
        index: 3,
        title: "Task Planning",
        label: { pt: "Planejamento em DAG", en: "DAG task planning" },
        layerId: "workflow-autonomy",
        agentId: "planner",
        component: "Planner + WorkOrderOrchestrator",
        tool: "workEngine.planWork",
        policyVerdict: "ALLOW",
        summary: {
          pt: "Cria DAG de 3 tarefas: git.status/diff → montagem de evidências → empacotamento assinado v2.0.0.",
          en: "Builds 3-step DAG: git.status/diff → evidence assembly → signed v2.0.0 package export.",
        },
        technicalDetail: {
          pt: "Estado persistido em SQLite WAL permitindo recuperação via WorkRecoveryService em caso de queda.",
          en: "Persisted to SQLite WAL enabling WorkRecoveryService resumption without replaying completed steps.",
        },
        auditEvent: "PLANNING_COMPLETED · stages=3 · persistence=SQLite(WAL)",
      },
      {
        id: "assignment",
        index: 4,
        title: "Agent Assignment",
        label: { pt: "Atribuição de agentes", en: "Agent assignment" },
        layerId: "agent-system",
        agentId: "planner",
        component: "ActorRegistry",
        tool: "handoff.assign",
        policyVerdict: "ALLOW",
        summary: {
          pt: "Execution Agent recebe leitura Git; Context Agent monta project-state; Reviewer valida manifesto.",
          en: "Execution Agent handles Git reads; Context Agent builds project-state; Reviewer validates manifest.",
        },
        technicalDetail: {
          pt: "Permissões mínimas aplicadas por escopo de cada agente registrado.",
          en: "Least-privilege scopes enforced per registered actor principal.",
        },
        auditEvent: "HANDOFF_ASSIGNED · roles=3 · antiSelfReview=enforced",
      },
      {
        id: "execution",
        index: 5,
        title: "Execution",
        label: { pt: "Inspeção Git segura", en: "Safe Git inspection" },
        layerId: "execution-integrations",
        agentId: "executor",
        component: "GitManager + GitPreflight",
        tool: "git.status + git.log (shell: false)",
        policyVerdict: "ALLOW",
        summary: {
          pt: "GitManager executa consultas sem interpolação de shell e bloqueia injeção de hooks/config local.",
          en: "GitManager runs status/log with shell: false while blocking local git config or hook injection.",
        },
        technicalDetail: {
          pt: "NodeProcessRunner isola variáveis de ambiente via EnvSanitizer.",
          en: "NodeProcessRunner strips sensitive variables via EnvSanitizer.",
        },
        auditEvent: "TOOL_EXECUTED · git.status + git.log · hooksContained=true",
      },
      {
        id: "knowledge",
        index: 6,
        title: "Knowledge Retrieval",
        label: { pt: "Montagem de continuidade", en: "Continuity assembly" },
        layerId: "knowledge-memory",
        agentId: "researcher",
        component: "ContextBridge + HandoffPackage",
        tool: "context.assemble_continuity",
        policyVerdict: "ALLOW",
        summary: {
          pt: "Compila manifest.json, project-state.json e session-handoff.md com redação de segredos e scan de injeção.",
          en: "Compiles manifest.json, project-state.json, and session-handoff.md with redaction and injection scan.",
        },
        technicalDetail: {
          pt: "Hashes SHA-256 calculados para cada artefato incluído no pacote portátil.",
          en: "SHA-256 digests computed for every artifact bundled into the portable package.",
        },
        auditEvent: "CONTEXT_ASSEMBLED · schema=v2.0.0 · injectionScan=CLEAN",
        contextRef: "manifest.json · workorder.json · evidence.json",
      },
      {
        id: "verification",
        index: 7,
        title: "Verification",
        label: { pt: "Revisão de integridade", en: "Integrity review" },
        layerId: "agent-system",
        agentId: "reviewer",
        component: "Independent Reviewer + Trust Store HMAC",
        tool: "handoff.verify_manifest",
        policyVerdict: "VERIFIED",
        summary: {
          pt: "Revisor independente valida ausência de segredos, integridade dos hashes e conformidade com Trust Store.",
          en: "Independent reviewer validates zero leaked secrets, hash integrity, and Trust Store compliance.",
        },
        technicalDetail: {
          pt: "Fail-closed contra downgrade para pacotes v1.0.0 não assinados.",
          en: "Fail-closed against downgrade to unsigned v1.0.0 legacy packages.",
        },
        auditEvent: "VERIFICATION_COMPLETED · trustStoreHmac=VALID · secrets=0",
      },
      {
        id: "approval",
        index: 8,
        title: "Human Approval",
        label: { pt: "Aprovação humana (HIGH)", en: "Human approval (HIGH)" },
        layerId: "security-governance",
        agentId: "executor",
        component: "ApprovalCenter + CredentialVault",
        tool: "POST /api/approvals/:id/decide",
        policyVerdict: "REQUIRE_HUMAN",
        requiresHumanApproval: true,
        summary: {
          pt: "Operação HIGH pausada: assinar o pacote com chave privada Ed25519 no CredentialVault exige aprovação HUMAN.",
          en: "HIGH-risk action paused: signing with the CredentialVault Ed25519 private key requires HUMAN approval.",
        },
        technicalDetail: {
          pt: "Chave privada nunca sai do cofre do SO; ApprovalCenter consome nonce único antes da assinatura.",
          en: "Private key never leaves the OS vault; ApprovalCenter consumes single-use nonce prior to signing.",
        },
        auditEvent: "APPROVAL_REQUESTED · risk=HIGH · keyBackend=CredentialVault",
      },
      {
        id: "completion",
        index: 9,
        title: "Completion",
        label: { pt: "Pacote assinado e registrado", en: "Signed & recorded" },
        layerId: "persistence",
        agentId: "reviewer",
        component: "HandoffPackageService + AuditService",
        tool: "synapse handoff export --signed",
        policyVerdict: "VERIFIED",
        summary: {
          pt: "Handoff Package v2.0.0 assinado com Ed25519, veredicto registrado e WorkOrder encerrada com trilha completa.",
          en: "Ed25519-signed v2.0.0 Handoff Package exported, verdict recorded, and WorkOrder closed with full trail.",
        },
        technicalDetail: {
          pt: "Pacote pronto para transporte seguro entre agentes ou sessões sem expor a Local API.",
          en: "Bundle ready for safe transport across agents or sessions without exposing the Local API.",
        },
        auditEvent: "WORKORDER_CLOSED · signature=Ed25519 · status=VERIFIED",
      },
    ],
    finalOutput: {
      pt: [
        "Artefato simulado: handoff-WO-2026-042.bundle (Schema v2.0.0 · Ed25519 + SHA-256)",
        "GitPreflight + Redactor + PromptInjectionGuard aprovados com 0 segredos expostos",
        "WorkOrder encerrada com RunReceipt válido, ReviewVerdict independente e auditoria SQLite",
      ],
      en: [
        "Simulated artifact: handoff-WO-2026-042.bundle (Schema v2.0.0 · Ed25519 + SHA-256)",
        "GitPreflight + Redactor + PromptInjectionGuard passed with 0 exposed secrets",
        "WorkOrder closed with passing RunReceipt, independent ReviewVerdict, and SQLite audit",
      ],
    },
  },
];
