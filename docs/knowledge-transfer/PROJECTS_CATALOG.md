# 06 — Catálogo Completo de Projetos e Experiências

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Fonte de verdade no código: `src/data/projects.ts`, `src/data/experience.ts`, `src/i18n/locales/{pt-BR,en}.json`

Todos os projetos abaixo estão registrados em `src/data/projects.ts` e enriquecidos dinamicamente na aba `Código-Fonte` / `GitHub` via `/api/github/repos`. **Nenhuma métrica ou funcionalidade foi inventada.**

---

## 1. Visão Comparativa do Catálogo

| ID              | Nome              | Tier / Tipo                | Status                          | Repositório GitHub                      | Demo / Deploy                                          | Arquitetura Interativa                   |
| :-------------- | :---------------- | :------------------------- | :------------------------------ | :-------------------------------------- | :----------------------------------------------------- | :--------------------------------------- |
| `flow`          | **FLOW**          | Destaque · Profissional    | `production` (Uso industrial)   | `SirGusttavo/python_automation_process` | Simulação conceitual (3 UIs Tkinter + 3 fluxos)        | 5 estágios (`INPUT → OUTPUT`)            |
| `visconf`       | **VISCONF**       | Destaque · Profissional    | `awarded` (5º Summit PRO+)      | `SirGusttavo/python_automation_process` | Simulação conceitual (pipeline BOM 5 etapas)           | 4 estágios BOM                           |
| `synapse`       | **SYNAPSE**       | Destaque · Ativo           | `active` (Fases 0–2 concluídas) | `SirGusttavo/synapse`                   | Somente `architecture-explorer` (CLI local)            | 6 camadas (Impl / Em Desenv / Planejado) |
| `the-cube`      | **The Cube**      | Destaque · Pessoal         | `live` (Online)                 | `SirGusttavo/the-cube-portfolio`        | `https://the-cube-portfolio.vercel.app` (`hosted-web`) | 4 pilares (telemetria da sessão)         |
| `python-course` | **Python Course** | Complementar · Aprendizado | `learning`                      | `SirGusttavo/python-course`             | `code-only` (sem demo)                                 | Não aplicável                            |

---

## 2. FLOW — Suíte de Automação e Integração de Processos Industriais

- **Vínculo real:** Desenvolvido durante a atuação como Aprendiz de Engenharia de Processos na **Suzano S.A. (unidade Mogi das Cruzes, SP)** — `Junho/2025 – Setembro/2026`.
- **Objetivo e problema resolvido:** Eliminar rotinas operacionais repetitivas na área de Controle de Produção, conectando sistemas corporativos heterogêneos (SAP GUI, relatórios SSRS internos, portais web e planilhas Excel) com validação de dados na origem e interfaces desktop simples em Tkinter.
- **Tecnologias (`projects.ts`):** `Python`, `Selenium`, `SAP GUI Scripting`, `pywin32 / COM`, `pandas`, `openpyxl`, `xlwings`, `Tkinter`, `Excel`, `PowerShell`.
- **Estado atual:** Em uso operacional (código público/documentação estruturada em `python_automation_process`, sem exposição de dados confidenciais ou caminhos internos da empresa).
- **Arquitetura no The Cube (`ArchitectureExplorer.tsx`):** 5 estágios clicáveis: `01 INPUT` → `02 DATA EXTRACTION` → `03 PROCESSING` → `04 VALIDATION` → `05 OUTPUT`.

### Os 6 Módulos do FLOW (`src/data/projects.ts` + `FlowInteractiveDemo.tsx`)

|  #  | ID         | Módulo               | Ganho / Métrica Verificada                                                                                    | Demonstração Atual no The Cube                                                                                                         |
| :-: | :--------- | :------------------- | :------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | `pgr`      | **PGR Orchestrator** | `~2 min 30 s → ~15 s` (~90% de redução) no lançamento de indicadores em portal web                            | Fluxo `INPUT → PYTHON → OUTPUT` + barra antes/depois (sem simulador Tkinter dedicado)                                                  |
| 02  | `sap`      | **SAP Bridge**       | `~1 h 30 (90 min) → < 15 min` (~83% de redução) na extração/consolidação SAP                                  | Fluxo `INPUT → PYTHON → OUTPUT` + barra antes/depois (sem simulador Tkinter dedicado)                                                  |
| 03  | `lot`      | **Lot Miner**        | `9–12 s → ~2 s/lote`; ciclos de **até 2 h → < 10 min** (2 threads × 4 abas offscreen Selenium em SSRS)        | **Simulador Tkinter interativo** em `FlowInteractiveDemo.tsx` (controle de lote fictício, workers paralelos e log)                     |
| 04  | `prod`     | **Prod Forge**       | `~10 min → ~2 min` (~80% de redução) em relatórios de produção com `xlwings`                                  | Fluxo `INPUT → PYTHON → OUTPUT` + barra antes/depois (sem simulador Tkinter dedicado)                                                  |
| 05  | `visconf`  | **VISCONF**          | `~40 min → ~2 min` (**-95%**); **5º lugar Summit PRO+** (Suzano Mogi); possui estudo de caso dedicado         | **Simulador Tkinter interativo** em `FlowInteractiveDemo.tsx` (4 insumos fictícios, seleção de linhas, 5 etapas BOM e cálculo líquido) |
| 06  | `techlyst` | **Techlyst**         | **`180+ materiais/hora`** com 4 threads paralelas (`SAP GUI + COM`); expandido para outras unidades da Suzano | **Simulador Tkinter interativo** em `FlowInteractiveDemo.tsx` (SKUs fictícios, 1–4 threads, 4 workers simultâneos e tabela validada)   |

- **Limitações:** Por razões óbvias de confidencialidade e segurança industrial, nenhum módulo se conecta ao SAP real nem usa arquivos corporativos; todas as execuções no navegador são simulações ilustrativas com dados fictícios explicitamente sinalizadas.

---

## 3. VISCONF — Automação de Planejamento e Necessidade de Materiais (BOM)

- **Relação com o FLOW:** Módulo de maior destaque do ecossistema FLOW, promovido a estudo de caso próprio (`id: "visconf"`) mantendo o vínculo explícito com o repositório `python_automation_process`.
- **Colaboração obrigatória (preservar exatamente):**
  - PT-BR: _"Desenvolvido em parceria com **[João Pedro Gama](https://www.linkedin.com/in/jo%C3%A3o-pedro-53335522b/)**. Clique no nome para conhecer seu LinkedIn e descobrir mais sobre seus projetos."_
  - EN: _"Developed in collaboration with **[João Pedro Gama](https://www.linkedin.com/in/jo%C3%A3o-pedro-53335522b/)**. Click his name to visit his LinkedIn profile and explore his other projects."_
  - O nome **João Pedro Gama** deve permanecer como o próprio elemento clicável (`<a>` com destaque em cor `accent`, ícone externo e `target="_blank" rel="noopener noreferrer"`).
- **Problema e solução:** Substitui o cruzamento manual (~40 min/ciclo) entre planejamento de produção, consumo real, estoque e listas de materiais (BOM) por um motor Python (`pandas`, `openpyxl`, `Excel`, `VBA`, `SAP GUI Scripting`) com regras explícitas de abatimento e cálculo de necessidade líquida (~2 min, **-95%**).
- **Reconhecimento:** **5º lugar no Summit PRO+ da Suzano — unidade Mogi**.
- **Arquitetura no The Cube:** 4 estágios dedicados em `ArchitectureExplorer.tsx` + simulador BOM de 5 etapas reutilizado de `FlowInteractiveDemo.tsx`.

---

## 4. SYNAPSE — Universal AI Agent Execution & Orchestration Platform

> **Fronteira obrigatória:** SYNAPSE é um **projeto independente** apresentado no portfólio; ele **não** faz parte do código interno nem do runtime do The Cube.

- **Objetivo:** Plataforma/runtime seguro em TypeScript e Node.js para execução controlada de ferramentas e orquestração de agentes de IA sobre workspaces locais.
- **Tecnologias verificadas (`projects.ts`):** `TypeScript`, `Node.js`, `node:sqlite`, `Zod`, `Commander`, `Pino`, `Vitest`, `Biome`.
- **Separação rigorosa de estágio (conforme apresentado no The Cube):**
  - **IMPLEMENTADO (Fases 0–2 concluídas e testadas):**
    - Fase 0: Discovery e especificação arquitetural.
    - Fase 1: Core, validação fail-fast com Zod, `PolicyEngine` default-deny com hash SHA-256, `ContextGuard` / auditoria de segurança e persistência append-only em `node:sqlite` com migrations.
    - Fase 2: `WorkspaceLock` (FIFO RWLock contra race conditions), **File Manager** e **Git Manager** (**21 ferramentas tipadas**, incluindo `GitPreflight` e `PowerShellAdapter` isolado), validados com testes Vitest e auditoria adversarial.
  - **EM DESENVOLVIMENTO (Fase 2 → 3):** `AgentLoop` ponta a ponta e `Agent Gateway` (conectando o `WorkspaceLock` já pronto ao ciclo de decisão → execução).
  - **PLANEJADO (Fases 3–5):** `Provedores & Broker` (adapters multi-LLM, sessões persistentes e orquestração multiagente).
- **Demonstração atual no The Cube:** `ArchitectureExplorer` interativo de **6 camadas** com badges visuais diferenciando verde (Implementado) vs. âmbar (Em desenvolvimento / Planejado) e navegação por conexões diretas entre camadas. Não executa ferramentas reais nem expõe shell.
- **Evolução futura planejada (não implementada):** Sandbox demonstrativo controlado de orquestração multiagente no _Live Demo Center_ (ver [ROADMAP.md](ROADMAP.md)).

---

## 5. The Cube — Portfólio Interativo 3D & Ambiente Desktop Web

- **Objetivo:** O próprio aplicativo deste repositório apresentado como projeto de engenharia frontend/fullstack.
- **Deploy público verificado:** `https://the-cube-portfolio.vercel.app` (`deploymentStatus: "live"`, `demoType: "hosted-web"`).
- **Tecnologias (`projects.ts`):** `TypeScript`, `React`, `Next.js`, `Three.js`, `React Three Fiber`, `Drei`, `Tailwind CSS`, `Vitest`.
- **Demonstração atual:** `CubeSystemDemo` em `ProjectDemos.tsx` exibe telemetria real da sessão atual (pilares, comandos CLI disponíveis, status online e link direto) + 4 estágios no `ArchitectureExplorer`.

---

## 6. Python Course — Base de Estudos em Python

- **Tier:** `complementary` (`kind: "learning"`, `demoType: "code-only"`).
- **Repositório:** `https://github.com/SirGusttavo/python-course`.
- **Papel no portfólio:** Documentar a base de fundamentos e evolução contínua em Python, claramente separado dos 4 projetos principais em destaque.
