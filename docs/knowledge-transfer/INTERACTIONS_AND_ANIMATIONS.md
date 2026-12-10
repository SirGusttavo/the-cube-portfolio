# 07 — Interações, Física, Animações e Identidade Sonora

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Ver também: [FEATURE_INVENTORY.md](FEATURE_INVENTORY.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)

---

## 1. Abertura Cinematográfica 3D (`5,2 s` em Cena Única)

Controlada por `src/lib/cube/introStore.ts` (`INTRO_DURATION_MS = 5200`, `sessionStorage: the-cube.intro.seen`) e consumida sem re-renderizar React dentro do `useFrame` de 6 componentes R3F simultaneamente:

```mermaid
flowchart LR
  T1["Tempo 1 (0,0–0,83 s · p 0..0.16)<br/>Ignição do núcleo âmbar<br/>+ wireframe construtivo"] --> T2["Tempo 2 (0,83–2,70 s · p 0.15..0.52)<br/>Montagem dos 56 blocos<br/>em 4 ondas radiais"]
  T2 --> T3["Tempo 3 (2,70–3,40 s · p 0.45..0.68)<br/>Recuo mecânico + pulso 6 faces<br/>+ ascensão do CubeBase"]
  T3 --> T4["Tempo 4 (2,80–4,68 s · p 0.54..0.90)<br/>Marca 'The Cube' + filete laranja<br/>+ 'EXPLORE. DISCOVER. BUILD.'"]
  T4 --> T5["Tempo 5 (4,68–5,20 s · p 0.88..1.0)<br/>Repouso exato da câmera<br/>+ fade-in 700 ms do Desktop HUD"]
```

### Detalhes Técnicos por Componente na Abertura

- **Anti-Flash (`pending`):** SSR e primeiro render montam com `introStore.phase = "pending"`, mantendo o wrapper do HUD em `opacity-0 pointer-events-none`. No `useEffect` de `DesktopShell`, `resolveInitial()` verifica `sessionStorage` e `prefers-reduced-motion`; se já vista ou movimento reduzido, libera imediatamente para `done`. Há um timer de segurança de **`2,8 s`** caso WebGL falhe silenciosamente.
- **Ondas de montagem (`CubeBlock.tsx` → `introWindow`):**
  - Onda 1 (`0.15–0.35`): 8 vértices (`faces.length === 3`).
  - Onda 2 (`0.23–0.43`): 24 arestas (`faces.length === 2`).
  - Onda 3 (`0.30–0.48`): 18 centros escuros (`faces.length === 1`).
  - Onda 4 (`0.37–0.52`): 6 destaques laranja (`kind === "accent"`).
  - Cada bloco usa `easeOutBackSoft` com deslocamento radial de `2.25×` até `1.0×` (`block.position`) e micro-flash laranja no encaixe (`localT ∈ 0.82..1`).
- **Controles do usuário:** Botão `Pular abertura`, teclas `Esc` ou `Espaço` chamam `introStore.skip()`. Replay disponível em `AudioPopover` (`Rever abertura 3D`), Command Palette (`Ctrl/⌘+K`) ou comando `intro` no Terminal.

---

## 2. Física e Interação do Cubo 3D (`src/lib/cube/rotation.ts` + `CubeController.tsx`)

- **Auto-rotação:** `0,22 rad/s` (~29 s por volta completa; `0` com `prefers-reduced-motion`).
- **Flutuação senoidal:** `±0,08 u` com período de `4 s` (`CubeModel.tsx`, ativa após `p >= 0.82`, desativada em `reducedMotion`).
- **Arraste (mouse e toque):** `DRAG_SENSITIVITY = 0.0065 rad/px`, limites verticais `PITCH_MIN = -1.1 rad` e `PITCH_MAX = 1.3 rad`. Velocidade de arremesso suavizada por média móvel exponencial (`τ = 50 ms`, clamp `±7 rad/s`). Se o ponteiro ficar parado `> 100 ms` antes de soltar, a velocidade é zerada (sem arremesso acidental).
- **Inércia e retorno suave:** Decaimento exponencial independente de FPS (`exp(-damping * dt)`, `damping = 2.2` ou `10` em `reducedMotion`). Após `resumeDelay = 1.2 s` parado, `autoWeight` retorna suavemente (`resumeTime = 0.7 s`).
- **Distinção clique vs. arraste:** `CLICK_THRESHOLD_MOUSE = 5 px`, `CLICK_THRESHOLD_TOUCH = 10 px`.
- **Teclado no cubo focado (`tabIndex={0}`):**
  - `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown`: aceleração `7 rad/s²` até `1,8 rad/s`.
  - `Enter` ou `Space`: calcula a face mais voltada à câmera (`frontFacePosition(pitch, yaw)`) e abre a janela correspondente com pulso visual.
  - Teclas `1` a `6`: abrem diretamente as faces `01` (`projects`) a `06` (`contact`).
- **Hover e clique em blocos:** Apenas fora de `touch`, fora de `dragging` e após `p >= 1`. Dispara brilho emissivo (`0.36`), atualiza `CubeTooltip` na posição do ponteiro, e no clique dispara som `"face"` + pulso emissivo (`0.78`, `380 ms`) + `onSelectFace`.

---

## 3. Interações do Ambiente Desktop, Cards e Mapas

- **Digital Observatory (`BackgroundGrid.tsx`):** Parallax sutil via CSS custom properties (`--obs-x`, `--obs-y`) interpoladas por `requestAnimationFrame` (`lerp 0.08`, amplitude máx. `-16px × -12px`, zero re-render React). Desativado em `prefers-reduced-motion` e `pointer: coarse`. Aumenta sutilmente a opacidade do halo e dos arcos SVG quando o usuário interage com o cubo (`engaged`).
- **Janelas (`WindowFrame.tsx`):** Entrada `window-in` (`180 ms`), saída `window-out` (`140 ms`, com fallback de `320 ms` caso `animationend` não dispare), minimização por transform (`translateY(28px) scale(0.94)` + `inert`). Duplo clique na barra de título alterna maximizar no desktop.
- **Atalhos globais (`useGlobalShortcuts.ts`):**
  - `Ctrl+K` / `⌘+K`: abre/fecha `CommandPalette`.
  - `Ctrl/⌘/Alt + 1..4`: abre `projects`, `tech`, `experience`, `terminal`.
  - `Esc`: dentro de input/textarea/select apenas faz `.blur()`; fora de campos fecha a janela focada (ou fecha modais/popovers abertos).
- **Info Cards (`DiscoveryDeck.tsx`):** 4 cards na base (`CURRENTLY`, `FEATURED`, `ACHIEVEMENTS`, `IMPACT`) com expansão inline (`panel-reveal`), fechamento por `Esc`, e CTA direto para estudo de caso ou `ResumeModal`.
- **Mapa de Conexões (`TechApp.tsx`):** Grafo SVG bidirecional ligando as 29 tecnologias filtráveis aos projetos (`FLOW`, `VISCONF`, `SYNAPSE`, `The Cube`, `Python Course`) por curvas Bézier; clicar em uma tecnologia ou projeto destaca as arestas ativas em `#FF7900` e permite saltar direto ao projeto.
- **Linha do Tempo (`ExperienceApp.tsx`):** 7 marcos clicáveis (`2022–2024 ETEC` → `2026 SYNAPSE`) exibindo contexto detalhado e botão de salto para o projeto associado.

---

## 4. Terminal CLI (`src/lib/terminal/commands.ts` + `TerminalApp.tsx`)

- **28 comandos oficiais:**
  - _Consulta:_ `whoami`, `about`, `projects`, `project <id>`, `architecture <id>`, `demo <id>`, `source <id>`, `stack`, `skills`, `experience`, `education`, `timeline`, `achievements`, `impact`, `compare <a b>`, `resume`, `find <termo>`, `contact`, `github`.
  - _Sistema:_ `open <app>`, `recruiter`, `intro`, `tutorial`, `lang <pt|en>`, `history`, `date`, `clear`, `help`.
- **3 Easter eggs seguros:** `cube` (ASCII art do cubo 4×4×4), `motto`, `status` (telemetria resumida do portfólio).
- **Usabilidade:** Autocomplete com `Tab`, histórico com `↑`/`↓`, limpeza com `Ctrl+L`, sugestão inteligente via distância de Levenshtein (`<= 2` edições) para erros de digitação, chips clicáveis abaixo da saída e URLs clicáveis automáticas.

---

## 5. Motor de Áudio — Quiet Worlds V2 + SFX (`src/lib/sound.ts`)

- **Arquitetura:** Módulo singleton fora do React — sobrevive à abertura/fechamento de qualquer janela ou modal sem reiniciar a música nem duplicar instâncias.
- **Trilha ambiente:** `/audio/the_cube_quiet_worlds_v2.wav` reproduzida por **dois `HTMLAudioElement` (`decks = [a, b]`)** com **crossfade equal-power de `2,2 s`** antes do fim de cada faixa (loop contínuo sem silêncio nem clique).
- **Envelopes:** `FADE_IN_MS = 1800`, `FADE_OUT_MS = 600`, `DEFAULT_VOLUME = 0.1` (`10%`).
- **Autoplay e políticas de navegador:** Tenta iniciar em `DesktopShell` (`sound.initAutoplay()`). Se o navegador rejeitar com `NotAllowedError`, marca `autoplayBlocked = true` e instala listeners únicos (`pointerdown`, `keydown`, `touchstart`, ignorando cliques em `[data-audio-control]`) para iniciar suavemente na primeira interação. Com `prefers-reduced-motion: reduce`, não faz autoplay automático (mantendo Play manual).
- **Efeitos sonoros (`sfx`):** 7 tipos (`open`, `close`, `discover`, `command`, `click`, `copy`, `face`) sintetizados discretamente via Web Audio API (`AudioContext` criado sob demanda), controláveis independentemente da trilha no `AudioPopover`.
- **Persistência:** `localStorage` chave `the-cube.audio.v3` (`{ enabled, sfx, ambient, volume }`).
