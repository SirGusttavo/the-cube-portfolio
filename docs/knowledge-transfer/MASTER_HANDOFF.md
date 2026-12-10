# The Cube — Master Handoff (Transferência Integral de Conhecimento)

> **Propósito deste documento:** Ponto de entrada único para qualquer agente de IA ou engenheiro humano assumir o desenvolvimento do **The Cube** em uma nova sessão, sem depender do histórico de conversas anteriores.
>
> **Data da auditoria:** 2026-12-10 · **Branch:** `main` · **HEAD:** `0c2f875a526f244c0d6af2b2386d580109fe9122` · **Remote:** `https://github.com/SirGusttavo/the-cube-portfolio.git` · **Produção verificada:** `https://the-cube-portfolio.vercel.app`

---

## 1. Resumo Executivo

**The Cube** (`EXPLORE. DISCOVER. BUILD.`) é o portfólio interativo 3D e ambiente desktop web de **Gustavo Morais** (Técnico em Automação Industrial pela ETEC Presidente Vargas, estudante de Tecnologia em Ciência de Dados pela Universidade Cruzeiro do Sul com previsão de conclusão em **Junho/2028**, e ex/atual Aprendiz de Engenharia de Processos na **Suzano S.A.** — Mogi das Cruzes, SP, **Junho/2025 – Setembro/2026**).

Em vez de uma landing page estática, o produto organiza a experiência em **quatro pilares complementares** sobre um único `<Canvas>` WebGL (React Three Fiber) com estética industrial escura (`#050505`) e destaque laranja (`#FF7900`):

| Pilar        | Interface Principal                                                                         | Papel Exclusivo                                                                    |  Status Real   |
| :----------- | :------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------- | :------------: |
| **EXPLORE**  | Cubo 3D modular (56 blocos) + Abertura 3D integrada + `CubeCompass`                         | Navegação espacial pelas 6 áreas principais (+ fallback sem WebGL)                 | `IMPLEMENTADO` |
| **DISCOVER** | `DiscoveryDeck` (4 Info Cards)                                                              | Resumos executivos, conquistas e métricas com expansão inline                      | `IMPLEMENTADO` |
| **BUILD**    | `TerminalApp` (CLI segura somente leitura)                                                  | Consultas estruturadas, comparações, busca e atalhos (28 comandos + 3 Easter eggs) | `IMPLEMENTADO` |
| **MANAGE**   | `Taskbar`, `WindowLayer`, `CommandPalette`, `AudioPopover`, `RecruiterModal`, `ResumeModal` | Janelas flutuantes, áudio contínuo, idioma PT-BR/EN, modo recrutador e CV          | `IMPLEMENTADO` |

---

## 2. Identidade, Posicionamento e Princípios Invioláveis

- **Nome oficial na UI:** **The Cube** (padronizado em `0c2f875`; identificadores técnicos, chaves de storage `the-cube.*` e nome do pacote `the-cube` permanecem em kebab-case).
- **Direcionamento profissional de Gustavo:** Desenvolvimento Back-end · Automação de Processos · Integração de Sistemas · Banco de Dados · DevOps & Cloud.
- **Regra de ouro de conteúdo:** **Nenhuma métrica, deploy, tecnologia, nível de domínio ou resultado é inventado.** Tudo parte da fonte única em `src/data/*` e `src/i18n/locales/{pt-BR,en}.json`.
- **Diferenciação obrigatória de competências:** `professional` (experiência prática na Suzano), `project` (projetos pessoais como The Cube e SYNAPSE) e `study` (em desenvolvimento / formação) — nunca barras percentuais artificiais.
- **Transparência sobre simulações e roadmap:** Demos de `FLOW` e `VISCONF` são explicitamente marcadas como simulações conceituais com dados fictícios (sem conexão a sistemas corporativos); no `SYNAPSE`, camadas implementadas (Fases 0–2) são separadas das em desenvolvimento (Fase 2→3) e planejadas (Fases 3–5).

---

## 3. Arquitetura em 60 Segundos

```mermaid
flowchart TB
  subgraph Browser["Cliente Web (React 19 + Next.js 16 App Router)"]
    direction TB
    Shell["DesktopShell"]
    R3F["Cena 3D Única R3F<br/>CubeModel (56 blocos) · CubeCore · CubeBase · CameraRig"]
    HUD["HUD & Pilares<br/>Header · DiscoveryDeck · WindowLayer · Taskbar · Modais"]
    Stores["Singletons fora do React<br/>introStore · interactionStore · sound (dual-deck WAV) · localeStore"]
    WM["WindowManagerProvider<br/>(reducer estável via windowLayout)"]
    I18n["I18nProvider<br/>(PT-BR / EN tipado)"]
  end

  subgraph Server["Next.js Server / Vercel"]
    API["GET /api/github/repos<br/>(revalidate 3600s + ?refresh=1 cooldown 30s)"]
    Static["Assets Estáticos<br/>public/audio/*.wav · public/resume/*.pdf"]
  end

  subgraph External["Serviços Externos"]
    GH["GitHub REST API<br/>/users/SirGusttavo/repos"]
  end

  Shell --> R3F
  Shell --> HUD
  R3F <--> Stores
  HUD <--> Stores
  HUD <--> WM
  HUD <--> I18n
  HUD --> API
  API --> GH
  HUD --> Static
```

### Stack Verificada (`package.json`)

- **Framework / Runtime:** Next.js `16.4.6` (App Router + Turbopack), React `19.3.0`, TypeScript `5` (`strict: true`), Node `22+` (validado em `v26.13.0`).
- **3D:** `three` `0.187.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`. **GSAP não é utilizado** (removido propositalmente; animações usam `useFrame` + CSS).
- **Estilos e Tipografia:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), fontes locais auto-hospedadas via `@fontsource-variable/{inter,space-grotesk,jetbrains-mono}`.
- **Ícones:** `lucide-react` `1.71.0`, `simple-icons` `16.37.0`.
- **Qualidade:** ESLint `9` (`eslint-config-next`), Prettier `3.9.10`, Vitest `5.1.0` (**9 arquivos, 120 testes passando**).

---

## 4. Estado Real do Projeto (Resumo por Status)

- **`IMPLEMENTADO`:** Cubo 3D modular de 56 blocos com física pura e inércia; abertura cinematográfica de 5,2 s em cena única (zero flash); Digital Observatory (`BackgroundGrid`); 6 janelas flutuantes estáveis (`WindowLayer` / `WindowFrame`); 4 Info Cards (`DiscoveryDeck`); Terminal CLI seguro (28 comandos + 3 Easter eggs); Command Palette (`Ctrl/⌘+K`); Project Explorer com 4 sub-abas (`overview`, `architecture`, `demo`, `source`) + aba `GitHub`; Architecture Explorer (FLOW, VISCONF, SYNAPSE, The Cube); Live Demos interativas estilo Tkinter (`VISCONF`, `Techlyst`, `Lot Miner`); Skills Explorer em modo Lista e Mapa de Conexões SVG; Modo Recrutador (`RecruiterModal`); Visualizador de Currículo embutido PT-BR/EN (`ResumeModal`); gerador single-source de PDFs (`npm run resume`); trilha original _Quiet Worlds (V2)_ em singleton dual-deck WAV com crossfade equal-power de 2,2 s + SFX Web Audio; Tutorial interativo (`OnboardingGuide`); i18n completo PT-BR/EN; fallback acessível sem WebGL.
- **`IMPLEMENTADO PARCIALMENTE`:**
  - `FlowInteractiveDemo`: apenas 3 dos 6 módulos do FLOW (`VISCONF`, `Techlyst`, `Lot Miner`) têm simuladores UI interativos completos; `PGR Orchestrator`, `SAP Bridge` e `Prod Forge` exibem o fluxo estruturado `INPUT → PYTHON → OUTPUT` + barras comparativas sem tela Tkinter própria.
  - Sincronização entre `src/app/globals.css` e `src/lib/palette.ts` (pequena divergência em tons de superfície/texto — ver [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md)).
  - Internacionalização de alguns arrays internos (`ArchitectureExplorer`, `MILESTONES` em `ExperienceApp`, `FlowInteractiveDemo`) está embutida via `isPt ? ... : ...` nos componentes em vez de centralizada em `src/i18n/locales/*.json`.
- **`PLANEJADO` (Visão Estratégica — NÃO IMPLEMENTADO):**
  - _Project Experience System_ modular (`EMBEDDED`, `INTERACTIVE`, `SIMULATION`, `EXTERNAL`).
  - _Live Demo Center_ expandido (laboratório interativo FLOW com upload de planilha demo; sandbox controlado de orquestração multiagente para SYNAPSE).
  - _Interactive World_ (transições espaciais avançadas, morphing 3D, scrollytelling).
- **`NÃO IMPLEMENTADO`:** Testes E2E automatizados (Playwright/Cypress), monitoramento/telemetria (Analytics/Sentry), CI GitHub Actions no repositório, compressão da trilha WAV de `10,26 MB` para Opus/AAC com fallback.

---

## 5. Catálogo Curado de Projetos (`src/data/projects.ts`)

| Projeto           | Tipo                       | Repositório GitHub          | Status                    | Destaque no The Cube                                                                       |
| :---------------- | :------------------------- | :-------------------------- | :------------------------ | :----------------------------------------------------------------------------------------- |
| **FLOW**          | Profissional (Suzano)      | `python_automation_process` | Uso industrial            | 6 módulos, simuladores `VISCONF`/`Techlyst`/`Lot Miner`, arquitetura 5 estágios            |
| **VISCONF**       | Profissional (Suzano)      | `python_automation_process` | Premiado · 5º Summit PRO+ | Crédito clicável para **João Pedro Gama**, redução ~40 min → ~2 min (-95%), pipeline BOM   |
| **SYNAPSE**       | Ativo (pessoal)            | `synapse`                   | Fases 0–2 concluídas      | Runtime seguro p/ agentes IA (TS/Node/SQLite/21 tools); Fases 3–5 marcadas como planejadas |
| **The Cube**      | Pessoal                    | `the-cube-portfolio`        | Online (`vercel.app`)     | O próprio portfólio 3D/desktop com arquitetura dos 4 pilares e telemetria de sessão        |
| **Python Course** | Aprendizado (complementar) | `python-course`             | Base de estudos           | Repositório público de estudos em Python                                                   |

---

## 6. Comandos Operacionais Essenciais

```bash
npm ci                 # instala dependências exatas
npm run dev            # servidor local http://localhost:3000
npm run typecheck      # tsc --noEmit (0 erros)
npm run lint           # eslint (0 erros)
npm run format:check   # prettier --check .
npm test               # vitest run (9 suites, 120 testes)
npm run build          # build de produção (Next.js 16 Turbopack)
npm run resume         # regenera public/resume/gustavo-morais-{pt-BR,en}.pdf via Chromium headless
```

---

## 7. Decisões Críticas que DEVEM Ser Preservadas

1. **Cena WebGL única (`introStore.ts`):** Nunca crie um segundo `<Canvas>` para a abertura.
2. **Estabilidade de DOM das janelas (`windowLayout` em `src/lib/windows/reducer.ts`):** Renderize janelas na ordem fixa de `APP_IDS` alterando apenas `z-index` — reordenar filhos no React quebra `setPointerCapture` no primeiro arraste.
3. **Sem `backdrop-filter` nas janelas (`.window`):** Evita recomposição custosa sobre o WebGL animado a 60 FPS.
4. **Sem `setPointerCapture` no `CubeController`:** Capturar no wrapper raiz bloqueia `onClick` nos blocos R3F; por isso os listeners de drag ficam na `window`.
5. **Segurança no servidor:** `GITHUB_TOKEN` é opcional e **exclusivo de servidor** (`src/app/api/github/repos/route.ts`). O terminal é tabela fechada somente leitura (sem `eval`, sem shell real).

---

## 8. Mapa Completo do Pacote de Transferência

Leia primeiro este documento e [AGENT_CONTINUITY.md](AGENT_CONTINUITY.md); consulte os demais sob demanda:

|  #  | Documento                                                            | Escopo                                                                            |
| :-: | :------------------------------------------------------------------- | :-------------------------------------------------------------------------------- |
| 00  | [MASTER_HANDOFF.md](MASTER_HANDOFF.md)                               | Visão executiva consolidada (este arquivo)                                        |
| 01  | [PROJECT_IDENTITY.md](PROJECT_IDENTITY.md)                           | Propósito, posicionamento, histórico Git e linha do tempo                         |
| 02  | [ARCHITECTURE.md](ARCHITECTURE.md)                                   | Arquitetura técnica completa + 7 diagramas Mermaid                                |
| 03  | [CODEBASE_MAP.md](CODEBASE_MAP.md)                                   | Árvore de diretórios comentada, módulos críticos e arquivos órfãos                |
| 04  | [FEATURE_INVENTORY.md](FEATURE_INVENTORY.md)                         | Inventário exaustivo de funcionalidades com status verificado                     |
| 05  | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)                                 | Cores, tipografia, materiais 3D, iluminação, componentes e motion                 |
| 06  | [PROJECTS_CATALOG.md](PROJECTS_CATALOG.md)                           | Catálogo profundo de FLOW (6 módulos), VISCONF, SYNAPSE, The Cube e Python Course |
| 07  | [INTERACTIONS_AND_ANIMATIONS.md](INTERACTIONS_AND_ANIMATIONS.md)     | Física do cubo, abertura 5 tempos, janelas, terminal, áudio e atalhos             |
| 08  | [INFRASTRUCTURE_AND_DEPLOYMENT.md](INFRASTRUCTURE_AND_DEPLOYMENT.md) | Setup, scripts, variáveis de ambiente, Vercel, GitHub API e PDFs                  |
| 09  | [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md)                             | Performance, acessibilidade, segurança, qualidade e débitos técnicos              |
| 10  | [DECISIONS_AND_ADRS.md](DECISIONS_AND_ADRS.md)                       | Registro formal de ADRs (ADR-001 a ADR-012)                                       |
| 11  | [ROADMAP.md](ROADMAP.md)                                             | Visão de evolução: Project Experience System, Live Demo Center, Interactive World |
| 12  | [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md)                         | Limitações conhecidas, riscos de regressão e divergências documentais             |
| 13  | [AGENT_CONTINUITY.md](AGENT_CONTINUITY.md)                           | Playbook prático passo a passo para o próximo agente                              |
| 14  | [GLOSSARY.md](GLOSSARY.md)                                           | Glossário de termos, módulos, chaves de storage e conceitos                       |
