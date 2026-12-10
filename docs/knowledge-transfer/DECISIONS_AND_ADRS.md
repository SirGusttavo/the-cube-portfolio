# 10 — Registro de Decisões Arquiteturais e Visuais (ADRs)

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Ver também: [ARCHITECTURE.md](ARCHITECTURE.md), [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md)

Todas as decisões abaixo estão **vigentes e comprovadas no código** (`0c2f875`). Um futuro agente deve preservá-las salvo justificativa técnica documentada.

---

### ADR-001 — Cena WebGL Única para Abertura Cinematográfica e Palco Principal

- **Contexto:** O projeto precisa de uma abertura 3D cinematográfica (~5,2 s) inspirada no ritmo geométrico de inicialização de consoles, terminando exatamente no cubo interativo principal.
- **Alternativas:** (A) Vídeo pré-renderizado + corte para cena WebGL; (B) Dois `<Canvas>` WebGL sobrepostos; (C) Um único `<Canvas>` conduzido por `introStore.ts`.
- **Decisão:** Opção **(C)** — cena WebGL única (`introStore.ts` + `useFrame` nos 6 componentes R3F).
- **Justificativa:** Evita duplicar contextos/memória GPU, elimina cortes ou saltos de escala/iluminação e sincroniza a abertura com a montagem real do WebGL.
- **Consequências / Limitações:** Toda animação da abertura precisa respeitar a posição final exata (`block.position`, `[0, 0, baseDist]`, `[TILT, INITIAL_YAW, 0]`).
- **Revisável?** Não recomendado quebrar a cena única; apenas ajustar tempos/curvas.

---

### ADR-002 — Remoção do GSAP (Uso Exclusivo de `useFrame` + CSS)

- **Contexto:** Versões iniciais consideraram bibliotecas de animação externas.
- **Alternativas:** Instalar `gsap` ou `framer-motion` vs. usar o loop nativo `useFrame` do R3F + keyframes CSS em `globals.css`.
- **Decisão:** **Zero bibliotecas de animação externas.**
- **Justificativa:** Menor bundle, zero conflito entre timelines externas e estado do R3F/React 19, e controle matemático total da física em `rotation.ts`.
- **Revisável?** Apenas se um recurso futuro (ex.: scrollytelling complexo no _Interactive World_) justificar tecnicamente o custo de bundle.

---

### ADR-003 — Ordem Estável no DOM para Janelas Flutuantes (`windowLayout`)

- **Contexto:** No commit `7744e15`, focar uma janela em segundo plano reordenava o array de filhos renderizados no React, movendo nós no DOM durante `pointerdown` e cancelando `setPointerCapture` (o 1º arraste falhava).
- **Decisão:** `windowLayout(state)` em `src/lib/windows/reducer.ts` sempre itera na ordem fixa de `APP_IDS` e aplica o empilhamento apenas via `zIndex`.
- **Consequências:** Arraste confiável desde o 1º clique, scroll interno preservado e a animação `window-in` não se repete ao focar.
- **Revisável?** **NÃO.** Invariante crítico do Window Manager.

---

### ADR-004 — Ausência de `setPointerCapture` no `CubeController`

- **Contexto:** O cubo precisa suportar tanto arraste contínuo quanto clique em blocos individuais dentro do R3F.
- **Decisão:** Listeners `pointermove`/`pointerup`/`pointercancel` são anexados à `window` durante o drag; `setPointerCapture` **não** é usado no elemento raiz.
- **Justificativa:** Capturar o ponteiro no `<div>` raiz redireciona o evento `click` para o wrapper e impede que o raycaster do R3F receba `onClick` no `CubeBlock`.
- **Revisável?** **NÃO**, salvo mudança radical de arquitetura de eventos R3F.

---

### ADR-005 — Singletons Leves (`useSyncExternalStore`) na Fronteira R3F ↔ DOM

- **Contexto:** O `<Canvas>` do R3F possui uma raiz React própria que não compartilha React Contexts do DOM sem pontes frágeis.
- **Decisão:** `interactionStore.ts`, `introStore.ts`, `sound.ts` e `localeStore` são módulos singleton compatíveis com `useSyncExternalStore` (e leitura direta sem re-render dentro de `useFrame`).
- **Consequências:** Zero dependência de Redux/Zustand, performance de 60 FPS no loop 3D e áudio imune à remontagem de janelas.

---

### ADR-006 — Proibição de `backdrop-filter` em `.window`

- **Contexto:** Janelas flutuam sobre uma cena WebGL animada continuamente.
- **Decisão:** `.window` usa fundo denso `rgba(12,14,18,0.96)` e profundidade por sombra/borda, sem `backdrop-filter`.
- **Justificativa:** `backdrop-filter` sobre WebGL força cópia de framebuffer a cada quadro, degradando FPS em GPUs integradas e mobile.
- **Revisável?** Apenas para popovers pequenos e transitórios (como `AudioPopover.tsx`).

---

### ADR-007 — Física do Cubo e Geometria Isoladas em TypeScript Puro

- **Contexto:** Testar física 3D e layout no navegador é lento e frágil.
- **Decisão:** `src/lib/cube/layout.ts`, `rotation.ts` e `camera.ts` não importam React nem Three.js.
- **Consequências:** 29 testes unitários (`layout.test.ts` + `rotation.test.ts`) executam em < 60 ms no Vitest (ambiente Node).

---

### ADR-008 — Textura Procedural e `<Environment>` Procedural (Zero Assets 3D Externos)

- **Contexto:** Modelos GLB e HDRIs pesam megabytes e atrasam o primeiro frame da abertura.
- **Decisão:** `RoundedBoxGeometry` compartilhada, `CanvasTexture` 256×256 procedural (`textures.ts`) e `<Environment>` com `<Lightformer>` (`CubeLighting.tsx`).
- **Limitação:** Detalhe geométrico é puramente paramétrico (sem malhas esculpidas no Blender).
- **Revisável?** Sim, se futuramente algum projeto específico demandar um asset GLB lazy-loaded.

---

### ADR-009 — Trilha Sonora _Quiet Worlds (V2)_ em Singleton Dual-Deck WAV

- **Contexto:** O antigo drone industrial sintetizado em 55/82 Hz foi rejeitado pelo autor em favor da composição original _Quiet Worlds (V2)_.
- **Decisão:** `src/lib/sound.ts` usa dois `HTMLAudioElement` fora do React com crossfade equal-power de `2,2 s`, autoplay padrão em `10%`, fallback de desbloqueio na 1ª interação e respeito a `prefers-reduced-motion`.
- **Limitação:** O arquivo WAV tem `10,26 MB` (mitigado por HTTP Range e `Cache-Control: immutable`).
- **Revisável?** Formato de compressão (Opus/AAC com fallback) pode ser revisado preservando intacta a composição V2.

---

### ADR-010 — Separação Estrita entre Catálogo Curado e API do GitHub

- **Contexto:** Repositórios públicos no GitHub incluem forks, repo de perfil (`SirGusttavo`) e descrições curtas que não substituem estudos de caso técnicos.
- **Decisão:** `src/data/projects.ts` é a fonte curada de projetos em destaque; `/api/github/repos` (cache 1 h + `?refresh=1` com cooldown 30 s) apenas enriquece metadados e alimenta a aba `GitHub`. `GITHUB_TOKEN` existe exclusivamente no servidor.

---

### ADR-011 — Terminal Somente Leitura com Tabela Fechada

- **Contexto:** O terminal precisa ser expressivo para visitantes técnicos sem criar superfície de ataque XSS/injeção ou fingir acesso ao SO.
- **Decisão:** `COMMAND_NAMES` (28 comandos) + 3 Easter eggs em `src/lib/terminal/commands.ts` sem `eval`, sem shell e com ações tipadas (`TerminalAction`).

---

### ADR-012 — Geração Single-Source de PDFs via HTML/CSS + Chromium Headless

- **Contexto:** O gerador antigo em Python/ReportLab exigia dependências Python e divergia tipograficamente do currículo original em Calibri.
- **Decisão:** `scripts/build_resume.mjs` consome `profile.json`, `experience.ts` e `resume.ts` e gera PDFs vetoriais selecionáveis com links clicáveis via Chrome/Edge `--print-to-pdf`.
- **Revisável?** Apenas em ambientes CI Linux sem Chromium instalado (basta instalar `chromium` ou definir `CHROME_PATH`).
