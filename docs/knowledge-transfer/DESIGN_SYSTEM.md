# 05 — Identidade Visual e Design System Real

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Ver também: [INTERACTIONS_AND_ANIMATIONS.md](INTERACTIONS_AND_ANIMATIONS.md), [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md)

Este documento registra os **valores reais verificados no código** (`src/app/globals.css`, `src/lib/palette.ts`, `src/components/cube/*`, `src/components/interface/ui.tsx`) para garantir consistência visual absoluta em evoluções futuras.

---

## 1. Paleta de Cores Real (CSS vs. WebGL)

> **Atenção:** Há uma pequena divergência histórica entre `src/app/globals.css` (usado por toda a UI Tailwind) e `src/lib/palette.ts` (usado pelo Three.js/WebGL). Ambas as tabelas estão documentadas fielmente abaixo.

| Token Semântico                               | Valor CSS Real (`src/app/globals.css`) | Espelho JS/WebGL (`src/lib/palette.ts`) | Uso Principal                                                     |
| :-------------------------------------------- | :------------------------------------: | :-------------------------------------: | :---------------------------------------------------------------- |
| Fundo principal (`--color-bg`)                |               `#050505`                |                `#050505`                | Fundo absoluto do viewport e seleção de texto                     |
| Fundo secundário (`--color-bg-secondary`)     |               `#0b0d10`                |                `#0B0D10`                | Camadas de profundidade e gradientes                              |
| Superfície (`--color-surface`)                |               `#14171d`                |                `#171A20`                | Cards, painéis e `<option>`                                       |
| Superfície elevada (`--color-surface-raised`) |               `#1e222a`                |                `#22262D`                | Estados hover/elevados                                            |
| Borda (`--color-line`)                        |               `#343b46`                |          `#353B45` (`border`)           | Divisórias, arestas do cubo (`opacity: 0.44`)                     |
| Texto principal (`--color-ink`)               |               `#f5f6f8`                |           `#F5F5F5` (`text`)            | Títulos, labels ativos e corpo principal                          |
| Texto secundário (`--color-ink-secondary`)    |               `#adb3be`                |                `#A5AAB3`                | Parágrafos, descrições e ícones inativos                          |
| Texto atenuado (`--color-ink-muted`)          |               `#848c99`                |                `#686F7A`                | Metadados, timestamps e rótulos auxiliares                        |
| **Acento laranja (`--color-accent`)**         |             **`#ff7900`**              |              **`#FF7900`**              | Assinatura visual, foco WCAG, núcleo/blocos do cubo, abas ativas  |
| Acento claro (`--color-accent-light`)         |               `#ff9d42`                |                `#FF9D42`                | Badges, luz direcional principal, destaque `BUILD.`               |
| Brilho quente (`--color-glow`)                |               `#ffc078`                |                `#FFC078`                | Realces luminosos                                                 |
| Sucesso (`--color-success`)                   |               `#28d17c`                |                `#28D17C`                | Indicadores conectados (GitHub), etapas implementadas, workers OK |
| Informação (`--color-info`)                   |               `#56b6ff`                |             _(apenas CSS)_              | Ponto indicador de projetos pessoais no `TechApp`                 |

### Regra de Uso do Laranja (`#FF7900`)

- O laranja é **cor de sinalização e foco**, nunca fundo chapado em grandes áreas.
- Em badges e botões ativos, combina-se com baixas opacidades (`bg-accent/10` a `bg-accent/20`, `border-accent/40` a `border-accent/60`).

---

## 2. Tipografia e Escala

Todas as fontes são **auto-hospedadas localmente** via `@fontsource-variable/*` importadas em `src/app/layout.tsx` (zero dependência de CDN externo em runtime):

| Token               | Família                                                          | Uso                                                                                                                            |
| :------------------ | :--------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `--font-sans`       | `"Inter Variable", ui-sans-serif, system-ui, sans-serif`         | Texto corrido, descrições, botões e interface geral                                                                            |
| `--font-display`    | `"Space Grotesk Variable", ui-sans-serif, system-ui, sans-serif` | Títulos de marca (`The Cube`), nomes de projetos, cabeçalhos de modais e cards                                                 |
| `--font-mono`       | `"JetBrains Mono Variable", ui-monospace, monospace`             | Eyebrows uppercase, terminal, badges numéricos (`01 / PROJETOS`), `kbd`, relógio e metadados                                   |
| `.chrome` (Windows) | `"Segoe UI Variable Text", "Segoe UI", var(--font-sans)`         | Aplicado automaticamente em `[data-os="windows"]` (detectado via `usePlatform`) para dar naturalidade nativa ao chrome desktop |

### Padrões de Hierarquia

- **Eyebrow (`Eyebrow` em `ui.tsx`):** `font-mono text-[10px] tracking-[0.2em] uppercase text-accent` (ou `text-ink-muted` em subgrupos).
- **Intro Title (`IntroOverlay`):** `font-display text-3xl sm:text-5xl font-semibold tracking-[0.18em] sm:tracking-[0.24em]`.
- **Títulos de painéis/modais:** `font-display text-lg sm:text-2xl font-semibold text-ink`.
- **Corpo e leitura técnica:** `text-xs` (`12px`) a `text-sm` (`14px`) com `leading-relaxed` e `break-words` (obrigatório para evitar overflow em mobile).

---

## 3. Materiais 3D e Rig de Iluminação PBR

| Elemento 3D                                             | Geometria                                                                                                                                                                                     | Material / Parâmetros Reais                                                                                                                                                                                                                                                         |
| :------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Blocos escuros (50 unidades)**                        | `RoundedBoxGeometry(0.84, 0.84, 0.84, 4, 0.045)` compartilhada                                                                                                                                | `MeshStandardMaterial`, cor base `#414854` com variação HSL (`tint * 0.022`), `metalness: 0.74`, `roughness: 0.34 ± 0.07`, `bumpMap` + `roughnessMap` = `CanvasTexture 256×256` procedural de metal escovado (`bumpScale: 0.012`), `emissive: #FF7900` (hover `0.36`, pulso `0.78`) |
| **Blocos de destaque laranja (6 unidades, 1 por face)** | Mesma `RoundedBoxGeometry` recuada `-0.14 u` na normal                                                                                                                                        | `MeshStandardMaterial`, cor `#FF7900 × 0.2`, `metalness: 0.55`, `roughness: 0.30`, `emissive: #FF7900`, `emissiveIntensity: 0.85` (+ pulso)                                                                                                                                         |
| **Arestas metálicas**                                   | `EdgesGeometry(BoxGeometry(0.84))` compartilhada                                                                                                                                              | `LineBasicMaterial({ color: #353B45, transparent: true, opacity: 0.44 })`                                                                                                                                                                                                           |
| **Núcleo interno (`CubeCore`)**                         | `OctahedronGeometry(1, 0)` + 2 `TorusGeometry` (`r=0.92` e `r=0.78`)                                                                                                                          | Cristal `#2b1200` com `emissive: #FF7900`, `emissiveIntensity: 1.45 ± 0.25` (pico `2.55` no Tempo 3 da abertura)                                                                                                                                                                    |
| **Base industrial (`CubeBase`)**                        | Halo `CircleGeometry(3.4)` + colar `RingGeometry(2.18, 2.52)` + anel laranja `RingGeometry(2.32, 2.36)` + 8 ticks `BoxGeometry`                                                               | Colar `#1d222b` (`metalness: 0.82`, `roughness: 0.36`), anel `#FF7900` (`opacity: 0.62`), halo `AdditiveBlending`                                                                                                                                                                   |
| **Iluminação (`CubeLighting`)**                         | 1 `ambientLight` (`0.72`), 3 `directionalLight` (`key #FF9D42 @ 4.2`, `fill #d1d7e2 @ 2.6`, `rim #919aa8 @ 1.8`), 1 `pointLight` central (`#FF7900`, `15 ± 4.5`, `distance: 9.5`, `decay: 2`) | `<Environment resolution={128} frames={1} environmentIntensity={1.35}>` com 3 `<Lightformer>` retangulares (sem HDR externo)                                                                                                                                                        |

> **Nota técnica importante (`CubeBlock.tsx`):** Em PBR, `#171A20` (~1% de refletância linear) renderizaria praticamente preto sem reflexo metálico; por isso o metal dos blocos usa `#414854` enquanto `#14171d` / `#171A20` permanece na UI 2D.

---

## 4. Superfícies, Sombras, Bordas e Regra Anti-Blur

- **Janelas (`.window` em `globals.css`):**
  - Fundo translúcido denso `bg-[rgba(12,14,18,0.96)]`, `rounded-xl`, `border`.
  - **SEM `backdrop-filter`** nas janelas flutuantes (decisão intencional: o `<Canvas>` WebGL anima continuamente atrás e `backdrop-filter` causaria quedas de FPS).
  - Foco ativo (`data-focused="true"`): borda `rgb(255 121 0 / 0.42)` + brilho âmbar contido (`0 0 42px -18px rgb(255 121 0 / 0.45)`).
  - _Exceção controlada:_ `AudioPopover.tsx` usa `backdrop-blur-xl` por ser um popover pequeno e transitório.
- **Modais (`ResumeModal`, `RecruiterModal`, `OnboardingGuide`, `CommandPalette`):**
  - Scrim `bg-black/65` a `bg-black/75`, container `rounded-2xl border-accent/45 bg-[rgba(12,14,18,0.98)]`, `z-[65]` a `z-[70]`.
- **Foco acessível global (WCAG 2.2 AA):** `:focus-visible { outline: 2px solid #ff7900; outline-offset: 2px; border-radius: 6px; }`.

---

## 5. Breakpoints e Padrões Responsivos

- **Tailwind padrão:** `sm` (`640px`), `md` (`768px` — coincide com `MOBILE_BREAKPOINT = 768` em `reducer.ts`), `lg` (`1024px`).
- **Desktop (`>= 768px`):** janelas flutuantes em cascata à direita (`620×600 px` máx., deixando o cubo visível à esquerda) ou maximizadas (`inset-x-4 top-16 bottom-[4.8rem]`).
- **Mobile (`< 768px`):** janelas ocupam `inset-x-2 top-14 bottom-[4.5rem]`, botão maximizar oculto (`hidden md:grid`), `overflow-x-hidden` nos corpos roláveis, `min-w-0` + `break-words` em cards e badges, e rolagem horizontal restrita apenas a faixas específicas (abas do `ProjectsApp`, barra de `Taskbar`).

---

## 6. Componentes Base que NÃO Devem Ser Recriados

Reutilize sempre os primitivos já consolidados em `src/components/interface/ui.tsx` e `src/components/windows/WindowFrame.tsx`:

- `Eyebrow`, `Chip`, `ExternalLink`, `buttonClass`
- `Logo`, `BrandIcon`
- `WindowFrame` (para qualquer novo aplicativo desktop)
- `ArchitectureExplorer` (para novos diagramas de camadas/estágios de projetos)
