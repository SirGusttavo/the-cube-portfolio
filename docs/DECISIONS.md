# Registro de Decisões Técnicas e Pesquisa de Design

Este documento registra as decisões arquiteturais tomadas na evolução do **THE CUBE**, suas justificativas técnicas e os insights de pesquisa que orientaram o design.

---

## 1. Pesquisa de Referências e Insights de UX

Foram analisados padrões de portfólios interativos 3D, interfaces inspiradas em sistemas operacionais e a estética cinética de inicialização de hardware (incluindo o ritmo geométrico da sequência de inicialização do Nintendo GameCube, interpretado de forma 100% original sem uso de marca, melodia ou ativos protegidos):

- **Abertura em cena única (zero corte)**: criar duas cenas WebGL separadas para intro e palco principal duplica memória de GPU e provoca salto visual no encerramento.
  - _Aplicação_: `introStore.ts` conduz todos os componentes da própria cena R3F (`CubeBlock`, `CubeCore`, `CubeBase`, `CameraRig`, `CubeController`, `CubeLighting`) até a posição exata de repouso em ~3,2 s, com fade suave da interface.
- **O paradoxo dos 30 segundos**: portfólios 3D encantam na exploração, mas recrutadores precisam localizar resumo, currículo, projetos e contato em segundos.
  - _Aplicação_: **Modo Recrutador** discreto no cabeçalho, **Visualizador de Currículo** (`ResumeModal`) sem download forçado, `CubeCompass`, Info Cards e `Ctrl/⌘+K`.
- **Transparência sobre deploys e código**: fingir deploys online ou rodar shell falso quebra credibilidade técnica.
  - _Aplicação_: separação explícita entre **Código-Fonte**, **Live Demo** (apenas URLs verificadas como `https://the-cube-portfolio.vercel.app`) e **Arquitetura** (fluxos interativos clicáveis para FLOW, VISCONF, SYNAPSE e THE CUBE).

---

## 2. Decisão sobre GSAP, Áudio e Dependências

- **Zero dependências desnecessárias**: `gsap` foi removido anteriormente e não foi reintroduzido; a abertura cinematográfica usa apenas o loop nativo `useFrame` do React Three Fiber + CSS transitions.
- **Trilha sonora original `Quiet Worlds (V2)` (`src/lib/sound.ts`, zero dependências externas)**: substitui integralmente o antigo áudio sintetizado/industrial pela composição WAV original (`public/audio/the_cube_quiet_worlds_v2.wav`, preservando o MIDI de referência em `assets/audio/the_cube_quiet_worlds_v2.mid`). Implementada como singleton dual-deck `HTMLAudioElement` fora do React (streaming via HTTP Range + `Cache-Control: public, max-age=31536000, immutable` em `next.config.ts`), com crossfade equal-power de 2,2 s para loop contínuo sem cortes, fade-in/fade-out suaves, autoplay padrão em 10% com fallback na primeira interação e respeito a `prefers-reduced-motion`.
- **Textura de metal escovado procedural (`src/lib/cube/textures.ts`)**: gerada em `CanvasTexture` 256×256 no cliente (zero download de assets), aplicada como `bumpMap` e `roughnessMap` compartilhados pelos blocos escuros com `dispose()` explícito.

---

## 3. Correção da Integração com GitHub (Atualização Manual)

- **Diagnóstico anterior**: clicar em atualizar no painel GitHub reexecutava `loadRepos` sem `force: true`, retornando imediatamente o cache de 1 hora do `localStorage` sem consultar `/api/github/repos`.
- **Correção**:
  - `loadRepos({ force: true })` ignora o cache local e chama `/api/github/repos?refresh=1` com `cache: "no-store"`.
  - O Route Handler (`src/app/api/github/repos/route.ts`) aplica cooldown de 30 s no servidor para evitar esgotar a cota anônima (60 req/h) caso o usuário clique repetidamente.
  - `normalizeRepos` passou a preservar `homepage` validada (`https:`/`http:`) e o sinalizador `fork` para exibição transparente na aba GitHub, mantendo o catálogo curado (`projects.ts`) imune a forks de terceiros.

---

## 4. Redefinição dos Quatro Pilares & Decluttering Visual

- **Header**: removido o badge redundante de tagline ao lado do nome (`EXPLORE. DISCOVER. BUILD.` brilha na abertura cinematográfica), mantendo foco em identidade, `CubeCompass`, **Recrutador**, **CV** (visualizador) e links sociais.
- **Footer**: oculta a dica de arraste quando há janelas abertas para eliminar ruído visual.
- **Cubo 3D**: adicionados núcleo interno facetado com anéis mecânicos (`CubeCore`), colar metálico chanfrado (`CubeBase`) substituindo excesso de elipses, e `RoundedBoxGeometry` com 4 segmentos.

---

## 5. Fonte Única de Dados e Currículos (`build_resume.mjs`)

- Currículos PT-BR e EN gerados via `scripts/build_resume.mjs` (HTML/CSS + Chromium headless `--print-to-pdf`, Calibri, A4, 2 páginas) a partir de `src/data/profile.json`, `experience.ts` e `resume.ts`, garantindo reconciliação total com o portfólio (Suzano `Junho/2025 – Setembro/2026`, Ciência de Dados `Junho/2028`, VISCONF 5º lugar Summit PRO+ com João).
