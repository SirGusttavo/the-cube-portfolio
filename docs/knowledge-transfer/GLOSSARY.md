# 14 — Glossário do The Cube

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md)

Referência rápida de termos, pilares, componentes, projetos e chaves de persistência específicos do **The Cube**.

---

## 1. Pilares e Conceitos da Experiência

| Termo                         | Significado no The Cube                                                                                                                              |
| :---------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| **EXPLORE**                   | Pilar 1 — Navegação espacial via Cubo 3D (56 blocos), abertura integrada e `CubeCompass` no Header                                                   |
| **DISCOVER**                  | Pilar 2 — Camada de descoberta rápida via 4 Info Cards expansíveis (`DiscoveryDeck`) na base da tela                                                 |
| **BUILD**                     | Pilar 3 — `TerminalApp`, CLI interativa somente leitura com 28 comandos + 3 Easter eggs                                                              |
| **MANAGE**                    | Pilar 4 — `Taskbar`, `WindowLayer`, `CommandPalette` (`Ctrl/⌘+K`), `AudioPopover`, `RecruiterModal`, `ResumeModal` e `OnboardingGuide`               |
| **Digital Observatory**       | Camada de fundo atmosférica (`BackgroundGrid.tsx`) com gradientes radiais, halo reativo ao cubo, anéis orbitais SVG e parallax leve                  |
| **Paradoxo dos 30 segundos**  | Princípio de UX que equilibra exploração 3D imersiva com acesso imediato (< 30 s) para recrutadores via `RecruiterModal`, `ResumeModal` e Info Cards |
| **Project Experience System** | _(PLANEJADO)_ Arquitetura modular futura para plugar experiências `EMBEDDED`, `INTERACTIVE`, `SIMULATION` e `EXTERNAL` por projeto                   |
| **Live Demo Center**          | _(PLANEJADO)_ Evolução da aba `Live Demo` para um laboratório interativo transparente de projetos reais e simulados                                  |

---

## 2. Módulos, Stores e Componentes Específicos

| Identificador          | Arquivo                                            | Papel                                                                                                                |
| :--------------------- | :------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------- |
| `CubeSceneLoader`      | `src/components/cube/CubeSceneLoader.tsx`          | Import dinâmico `ssr: false` do `CubeScene` + detecção WebGL com `CubeWebGLFallback`                                 |
| `CubeCompass`          | `src/components/desktop/CubeCompass.tsx`           | Menu `EXPLORE · X/6 áreas` no Header que lista as 6 faces e acompanha progresso de exploração                        |
| `CubeTooltip`          | `src/components/desktop/CubeTooltip.tsx`           | Tooltip flutuante sincronizado com `interactionStore` exibindo índice e rótulo da face sob o cursor                  |
| `DiscoveryDeck`        | `src/components/desktop/DiscoveryDeck.tsx`         | Conjunto dos 4 Info Cards (`CURRENTLY`, `FEATURED`, `ACHIEVEMENTS`, `IMPACT`)                                        |
| `IntroOverlay`         | `src/components/desktop/IntroOverlay.tsx`          | Overlay tipográfico (`The Cube` + filete laranja + `EXPLORE. DISCOVER. BUILD.` + botão Pular) sincronizado à cena 3D |
| `OnboardingGuide`      | `src/components/desktop/OnboardingGuide.tsx`       | Tutorial interativo em 4 passos (um por pilar), reabrível pelo `?` na Taskbar                                        |
| `RecruiterModal`       | `src/components/desktop/RecruiterModal.tsx`        | Visão executiva escaneável para recrutadores (resumo, Suzano, formação, 4 projetos, stack, PDF e contato copiável)   |
| `ResumeModal`          | `src/components/desktop/ResumeModal.tsx`           | Visualizador embutido de currículo PDF A4 com alternância PT-BR/EN, Abrir e Baixar                                   |
| `windowLayout()`       | `src/lib/windows/reducer.ts`                       | Função pura que mantém a ordem fixa de `APP_IDS` no DOM alterando apenas `zIndex` (evita perda de `pointerCapture`)  |
| `introStore`           | `src/lib/cube/introStore.ts`                       | Singleton fora do React que coordena a abertura de 5,2 s (`pending` → `playing` → `done`)                            |
| `interactionStore`     | `src/lib/cube/interactionStore.ts`                 | Singleton ponte R3F ↔ DOM para hover emissivo, pulso de clique e face ativa por teclado                              |
| `sound`                | `src/lib/sound.ts`                                 | Motor singleton dual-deck WAV (_Quiet Worlds V2_) + SFX Web Audio fora da árvore React                               |
| `ArchitectureExplorer` | `src/components/projects/ArchitectureExplorer.tsx` | Diagrama clicável de estágios/camadas com conexões diretas e badges de status                                        |
| `FlowInteractiveDemo`  | `src/components/projects/FlowInteractiveDemo.tsx`  | Simuladores interativos estilo Tkinter para `VISCONF`, `Techlyst` e `Lot Miner` (dados fictícios)                    |
| `TechConnectionMap`    | `src/components/panels/TechApp.tsx`                | Grafo SVG bidirecional ligando tecnologias ↔ projetos com curvas Bézier                                              |

---

## 3. Projetos e Módulos do Portfólio

| Termo                 | Definição Verificada                                                                                                                                                                              |
| :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **FLOW**              | Suíte de 6 automações industriais em Python desenvolvida na Suzano Mogi (`PGR Orchestrator`, `SAP Bridge`, `Lot Miner`, `Prod Forge`, `VISCONF`, `Techlyst`)                                      |
| **VISCONF**           | Módulo premiado do FLOW (**5º lugar Summit PRO+ — Suzano Mogi**), desenvolvido em parceria com **João Pedro Gama**, para consolidação de planejamento/estoque/BOM (`~40 min → ~2 min`, `-95%`)    |
| **Techlyst**          | Módulo do FLOW para extração paralela (4 threads, SAP GUI + COM) de receitas/BOM (`>180 materiais/hora`), expandido para outras unidades da Suzano                                                |
| **Lot Miner**         | Módulo do FLOW para extração offscreen paralela (2 threads × 4 abas Selenium) de relatórios SSRS (`9–12 s → ~2 s/lote`, até `2 h → < 10 min`)                                                     |
| **SYNAPSE**           | Projeto independente de runtime seguro para agentes de IA (TypeScript, Node.js, `node:sqlite`, Zod); Fases 0–2 concluídas (21 ferramentas, `PolicyEngine`, `WorkspaceLock`), Fases 3–5 planejadas |
| **Quiet Worlds (V2)** | Composição instrumental original utilizada como trilha ambiente oficial do The Cube (`public/audio/the_cube_quiet_worlds_v2.wav`, MIDI em `assets/audio/`)                                        |

---

## 4. Chaves de Armazenamento no Navegador (`Storage Keys`)

| Chave                      |     Storage      | Formato / Uso                                                           |
| :------------------------- | :--------------: | :---------------------------------------------------------------------- |
| `the-cube.intro.seen`      | `sessionStorage` | `"1"` — impede repetir a abertura de 5,2 s na mesma sessão              |
| `the-cube.onboarding.seen` |  `localStorage`  | `"1"` — oculta o banner de boas-vindas após dispensado ou concluído     |
| `the-cube.locale`          |  `localStorage`  | `"pt-BR"` ou `"en"` — preferência de idioma                             |
| `the-cube.audio.v3`        |  `localStorage`  | JSON `{ enabled, sfx, ambient, volume }` — preferências da trilha e SFX |
| `the-cube.github.repos`    |  `localStorage`  | JSON `{ repos, fetchedAt }` — cache cliente da GitHub API (TTL 1 hora)  |
