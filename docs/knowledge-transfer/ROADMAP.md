# 11 — Roadmap e Visão Estratégica de Evolução

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Ver também: [ARCHITECTURE.md](ARCHITECTURE.md), [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md)

> **ATENÇÃO CRÍTICA PARA FUTUROS AGENTES:** Todos os itens abaixo representam **visão de evolução e direcionamento estratégico (`PLANEJADO`)**, **NÃO** funcionalidades já implementadas. Nunca os descreva como existentes antes de construí-los e testá-los.

---

## 1. Diretriz Central de Expansibilidade

O **The Cube** deve evoluir para comportar projetos cada vez mais complexos (em Back-end, Automação, Integração de Sistemas, Engenharia de Dados, BI, Tecnologia Industrial, DevOps, Web Interativa e 3D) **sem precisar reconstruir a interface desktop ou o Project Explorer a cada novo projeto**.

---

## 2. Três Eixos Estratégicos de Longo Prazo (`PLANEJADO`)

### 2.1 Project Experience System (`PLANEJADO`)

Evoluir o atual `src/data/projects.ts` + `ProjectDemos.tsx` (hoje acoplado por um `switch (project.demo)`) para um **registro modular de experiências por projeto**, suportando 4 modos explícitos:

| Modo de Experiência | Conceito                                                                                                  | Uso Típico                                                                                 |
| :------------------ | :-------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| **`EMBEDDED`**      | Aplicação externa incorporada em sandbox controlada (`iframe` seguro com `sandbox` e fallback)            | Ferramentas web independentes compatíveis com embed                                        |
| **`INTERACTIVE`**   | Experiência React/Canvas/WebGL implementada diretamente como módulo lazy-loaded dentro do The Cube        | Simuladores de processos, visualizadores de dados, labs interativos                        |
| **`SIMULATION`**    | Simulação funcional determinística com dados controlados e identificação explícita de ambiente simulado   | Módulos industriais (FLOW / VISCONF / Lot Miner / Techlyst) e fluxos multiagente (SYNAPSE) |
| **`EXTERNAL`**      | Aplicação independente publicada em outra rota ou domínio próprio, aberta com status de deploy verificado | Projetos fullstack pesados com backend dedicado                                            |

```mermaid
flowchart LR
  Reg["Project Experience Registry<br/>(src/experiences/registry.ts — PLANEJADO)"] --> P1["FLOW<br/>mode: SIMULATION"]
  Reg --> P2["SYNAPSE<br/>mode: SIMULATION / INTERACTIVE"]
  Reg --> P3["The Cube<br/>mode: INTERACTIVE / EXTERNAL"]
  Reg --> P4["Futuros Projetos<br/>(Data / Backend / DevOps / 3D)<br/>EMBEDDED | EXTERNAL | INTERACTIVE"]

  P1 --> Host["ProjectExperienceHost<br/>(lazy-loaded + ErrorBoundary + badge real/simulado)"]
  P2 --> Host
  P3 --> Host
  P4 --> Host
```

**Como evoluir a partir da arquitetura atual sem quebra:**

1. Manter `src/data/projects.ts` como contrato de metadados, adicionando `experience?: { mode: "embedded" | "interactive" | "simulation" | "external"; loaderKey?: string; embedUrl?: string; disclaimerKey?: TKey }`.
2. Extrair `FlowInteractiveDemo.tsx` (757 linhas) e `ProjectDemos.tsx` (540 linhas) para módulos lazy-loaded por projeto em `src/components/projects/experiences/<projectId>/`, resolvidos via `next/dynamic` por um `ProjectExperienceHost` com `ErrorBoundary`.
3. Centralizar dados do `ArchitectureExplorer.tsx` (854 linhas) em arquivos de dados por projeto (`src/data/architectures/*.ts`), desacoplando o componente visual dos textos.

---

### 2.2 Live Demo Center (`PLANEJADO`)

Transformar a aba `Live Demo` em um laboratório interativo transparente (sempre distinguindo **execução real** vs. **simulação controlada**):

- **FLOW (`PLANEJADO`):**
  - Completar simuladores interativos para os 3 módulos restantes (`PGR Orchestrator`, `SAP Bridge`, `Prod Forge`).
  - Permitir carregar planilhas CSV/JSON demonstrativas (client-side, zero upload corporativo) para ver validação, deduplicação e cálculo de ganhos operacionais em tempo real.
- **SYNAPSE (`PLANEJADO`):**
  - Sandbox visual de orquestração multiagente: visualização de agentes, decomposição de tarefas, execução controlada de workflow simulado, trilha de auditoria SQLite simulada, aprovações e revisões — sempre deixando explícito o que já está implementado no repositório real vs. o que é demonstração conceitual.
- **Outros projetos futuros (`PLANEJADO`):**
  - Suporte nativo para APIs interativas, playgrounds de queries SQL/BI, visualizadores de pipelines de dados e ferramentas DevOps.

---

### 2.3 Interactive World (`PLANEJADO`)

Elevar a camada espacial sem comprometer performance (60 FPS), mobile ou acessibilidade:

- Micro-transições espaciais da câmera ao focar cada face/área.
- Mini-experiências contextuais e Easter eggs adicionais no cubo/terminal.
- Efeitos sutis de profundidade, tipografia cinética e desktop mais funcional (ex.: redimensionamento opcional de janelas ou presets de layout).
- Preservar integralmente `prefers-reduced-motion` e `CubeWebGLFallback`.

---

## 3. Roadmap Priorizado por Ondas

```mermaid
flowchart TB
  W1["Onda 1 — Hardening & Higienização<br/>(Curto Prazo · Baixo Risco)"] --> W2["Onda 2 — Modularização de Experiências<br/>(Médio Prazo · Arquitetura)"]
  W2 --> W3["Onda 3 — Live Demo Center & Novos Projetos<br/>(Médio/Longo Prazo · Conteúdo)"]
  W3 --> W4["Onda 4 — Interactive World<br/>(Longo Prazo · Experiência 3D)"]
```

| Prioridade | Onda   | Iniciativa                                                                                                                                                                          | Dependências                                | Impacto                                                             |
| :--------: | :----- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------ | :------------------------------------------------------------------ |
|   **P1**   | Onda 1 | Otimizar entrega da trilha _Quiet Worlds V2_ (Opus/M4A ~1 MB mantendo WAV como master)                                                                                              | Aprovação do autor sobre qualidade de áudio | Reduz ~90% do tráfego de áudio inicial (`10,26 MB → ~1 MB`)         |
|   **P1**   | Onda 1 | Focus trap estrito nos modais (`ResumeModal`, `RecruiterModal`, `OnboardingGuide`, `CommandPalette`) + headers de segurança HTTP em `next.config.ts`                                | Nenhuma                                     | Fecha últimos gaps de acessibilidade e hardening                    |
|   **P1**   | Onda 1 | Unificar strings bilíngues inline (`ArchitectureExplorer`, `FlowInteractiveDemo`, `ExperienceApp`, `TechApp`) nos JSONs de `src/i18n/locales/` + alinhar `globals.css`/`palette.ts` | Nenhuma                                     | Prepara i18n para 3º idioma e elimina drift de tokens               |
|   **P2**   | Onda 1 | Adicionar CI (GitHub Actions: `typecheck`, `lint`, `test`, `build`) e smoke E2E (Playwright)                                                                                        | Repositório GitHub                          | Previne regressões visuais e de interação                           |
|   **P2**   | Onda 2 | Extrair _Project Experience System_ modular (`ProjectExperienceHost` + lazy modules por projeto + dados de arquitetura desacoplados)                                                | Onda 1 opcional                             | Permite escalar para 10+ projetos sem inflar `ProjectsApp`          |
|   **P2**   | Onda 3 | Expandir _Live Demo Center_ (módulos restantes do FLOW + sandbox visual controlado do SYNAPSE)                                                                                      | Onda 2                                      | Aumenta profundidade prática e retenção de recrutadores/engenheiros |
|   **P3**   | Onda 4 | Evoluções de _Interactive World_ (transições de câmera por face, redimensionamento de janelas, novos projetos em Dados/Cloud/DevOps)                                                | Ondas 2 e 3                                 | Diferenciação contínua sem perder leveza                            |
