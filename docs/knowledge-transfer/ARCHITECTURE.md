# 02 — Arquitetura Técnica do The Cube

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Ver também: [CODEBASE_MAP.md](CODEBASE_MAP.md), [DECISIONS_AND_ADRS.md](DECISIONS_AND_ADRS.md)

---

## 1. Visão Geral da Stack e Camadas

O **The Cube** é uma aplicação **Next.js 16 (App Router + Turbopack)** em **TypeScript (`strict: true`)** e **React 19**, combinando uma cena WebGL única (**Three.js + React Three Fiber + Drei**) com uma camada de interface desktop em **Tailwind CSS 4** e um único endpoint backend (`/api/github/repos`).

### Por que cada tecnologia é usada

| Tecnologia                | Versão (`package.json`)            | Onde é usada                                                                             | Por que foi escolhida                                                                                        |
| :------------------------ | :--------------------------------- | :--------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| **Next.js**               | `16.4.6`                           | App Router (`src/app/`), `next/dynamic`, Route Handler `/api/github/repos`, headers HTTP | Deploy nativo na Vercel, code-splitting automático, proxy server-side seguro para `GITHUB_TOKEN`             |
| **React / React DOM**     | `19.3.0`                           | Toda a UI + `useSyncExternalStore` + `useReducer`                                        | Sincronização tear-free com stores externos (R3F/Áudio/i18n) sem Redux/Zustand                               |
| **TypeScript**            | `^5`                               | Todo `src/`                                                                              | Tipagem estrita inclusive nas chaves i18n (`TKey` com `satisfies Record<Locale, Dictionary>`)                |
| **Three.js + R3F + Drei** | `0.187.0` / `9.8.2` / `10.7.9`     | `src/components/cube/*`                                                                  | Cena 3D declarativa, `<Environment>` procedural com `<Lightformer>` (zero HDR externo), `RoundedBoxGeometry` |
| **Tailwind CSS 4**        | `4.3.3` (`@tailwindcss/turbopack`) | `src/app/globals.css` (`@theme`) e todos os componentes                                  | Tokens CSS nativos, bundle mínimo e utilitários responsivos consistentes                                     |
| **Fontsource Variable**   | `5.3.0`                            | `src/app/layout.tsx`                                                                     | Auto-hospedagem local de Inter, Space Grotesk e JetBrains Mono (zero requisição a Google Fonts em runtime)   |
| **Lucide / Simple Icons** | `1.71.0` / `16.37.0`               | UI geral e ícone de marca GitHub                                                         | SVG tree-shakeable, leve e padronizado                                                                       |
| **Vitest**                | `5.1.0`                            | `src/**/*.test.ts` (ambiente `node`)                                                     | Testa física 3D, layout de 56 blocos, reducer de janelas, terminal, i18n, GitHub e áudio em ~2 s             |

> **Ausência proposital:** Não há GSAP, Framer Motion, Redux, Zustand, Axios ou banco de dados. Animações 3D rodam em `useFrame`; animações DOM usam CSS keyframes; estado global usa React Context + 4 singletons leves compatíveis com `useSyncExternalStore`.

---

## 2. Diagramas Arquiteturais (Mermaid)

### 2.1 Arquitetura Geral em Camadas

```mermaid
flowchart TB
  subgraph Presentation["Apresentação — src/components/"]
    CubeUI["cube/<br/>CubeSceneLoader · CubeScene · CubeModel<br/>CubeBlock · CubeCore · CubeBase<br/>CubeLighting · CameraRig · CubeController"]
    DesktopUI["desktop/<br/>DesktopShell · IntroOverlay · DiscoveryDeck<br/>Taskbar · AudioPopover · CubeCompass<br/>CubeTooltip · OnboardingGuide<br/>ResumeModal · RecruiterModal"]
    WinUI["windows/ + panels/ + projects/ + terminal/<br/>WindowLayer · WindowFrame · apps.tsx<br/>AboutApp · ExperienceApp · TechApp · ContactApp<br/>ProjectsApp · ArchitectureExplorer · ProjectDemos<br/>FlowInteractiveDemo · GithubPanel · TerminalApp"]
    PaletteUI["command-palette/<br/>CommandPalette (Ctrl/⌘+K)"]
  end

  subgraph State["Estado, Contextos & Hooks"]
    WM["WindowManagerProvider<br/>(windowsReducer + modais + projeto ativo)"]
    I18nP["I18nProvider<br/>(localeStore + translate)"]
    Hooks["useGithubRepos · useGlobalShortcuts<br/>useMediaQuery · usePlatform · usePrefersReducedMotion"]
  end

  subgraph Core["Lógica Pura & Singletons — src/lib/"]
    CubeLib["cube/<br/>layout · rotation · camera · textures<br/>interactionStore · introStore"]
    WinLib["windows/reducer.ts"]
    TermLib["terminal/commands.ts"]
    PalLib["palette/{items,search,shortcuts}.ts"]
    SoundLib["sound.ts (Quiet Worlds V2 dual-deck + SFX)"]
    GHLib["github.ts (normalize + cache 1h)"]
  end

  subgraph Data["Fonte Única de Dados"]
    DataFiles["src/data/*<br/>profile.json · faces · projects · experience<br/>technologies · discovery · resume"]
    Locales["src/i18n/locales/<br/>pt-BR.json · en.json"]
  end

  subgraph Backend["Servidor Next.js & Assets"]
    ApiRoute["src/app/api/github/repos/route.ts"]
    PublicAssets["public/audio/*.wav<br/>public/resume/*.pdf"]
  end

  CubeUI <--> CubeLib
  DesktopUI <--> CubeLib
  DesktopUI <--> SoundLib
  DesktopUI <--> WM
  WinUI <--> WM
  WinUI <--> TermLib
  WinUI <--> GHLib
  PaletteUI <--> PalLib
  Hooks --> GHLib
  WM --> WinLib
  WM --> SoundLib
  I18nP --> Locales
  Core --> DataFiles
  GHLib --> ApiRoute
  SoundLib --> PublicAssets
```

---

### 2.2 Estrutura de Componentes e Fronteira R3F ↔ DOM

O React Three Fiber cria uma raiz React independente dentro de `<Canvas>`, que **não enxerga** Contexts da árvore DOM automaticamente. A ponte sem acoplamento é feita por dois singletons em `src/lib/cube/`:

```mermaid
flowchart LR
  Root["RootLayout<br/>(I18nProvider → WindowManagerProvider)"] --> Page["Home → DesktopShell"]
  Page --> BG["BackgroundGrid<br/>(Digital Observatory SVG + Parallax)"]
  Page --> Loader["CubeSceneLoader<br/>(dynamic ssr:false + WebGL detect)"]
  Page --> Intro["IntroOverlay<br/>(z-55)"]
  Page --> HUD["HUD Wrapper<br/>(oculto até intro === 'done')"]

  Loader -->|WebGL OK| Canvas["R3F Canvas<br/>(Raiz React isolada)"]
  Loader -->|Sem WebGL| Fallback["CubeWebGLFallback<br/>(grade 6 faces)"]

  Canvas --> Model["CubeModel (56 CubeBlocks + CubeCore)"]
  Canvas --> Ctrl["CubeController"]
  Canvas --> Rig["CameraRig"]
  Canvas --> Base["CubeBase + CubeLighting"]

  HUD --> Tooltip["CubeTooltip"]
  HUD --> Header["Header (CubeCompass · Recrutador · CV)"]
  HUD --> Deck["DiscoveryDeck (4 Info Cards)"]
  HUD --> WLayer["WindowLayer (6 WindowFrames)"]
  HUD --> Bar["Taskbar (AudioPopover · Help · Lang · Clock)"]

  IStore(("interactionStore<br/>singleton"))
  IntroS(("introStore<br/>singleton"))

  Model <--> IStore
  Ctrl <--> IStore
  Tooltip <--> IStore
  BG <--> IStore
  Header <--> IStore

  Model <--> IntroS
  Rig <--> IntroS
  Base <--> IntroS
  Intro <--> IntroS
  Page <--> IntroS
```

---

### 2.3 Fluxo de Inicialização (Zero Flash + Abertura 5,2 s + Autoplay)

```mermaid
sequenceDiagram
  participant SSR as Next.js SSR / Hidratação
  participant Shell as DesktopShell
  participant Intro as introStore
  participant Audio as sound.ts
  participant Loader as CubeSceneLoader
  participant Canvas as CubeScene (R3F)

  SSR->>Shell: Renderiza introSnap = { phase: "pending" } (HUD opacity-0)
  Shell->>Intro: useEffect → introStore.resolveInitial()
  Shell->>Audio: useEffect → sound.initAutoplay()
  alt Já vista na sessão OU prefers-reduced-motion
    Intro-->>Shell: phase = "done" (libera HUD imediatamente)
  else Primeira visita da sessão
    Note over Intro: Guarda de segurança 2,8 s caso WebGL falhe silenciosamente
    Loader->>Canvas: Import dinâmico (ssr: false) + checa WebGL
    alt Sem WebGL
      Loader->>Intro: CubeWebGLFallback chama introStore.finish()
    else WebGL disponível
      Canvas->>Intro: useEffect → introStore.initOnMount() → phase = "playing"
      Note over Canvas,Intro: 5,2 s em cena única (5 tempos: núcleo → 56 blocos → pulso → marca → transição)
      Intro-->>Shell: progress >= 1 (ou Skip/Esc/Espaço) → phase = "done"
    end
  end
  Shell-->>Shell: HUD aparece com transition-opacity duration-700
  alt Navegador permite autoplay
    Audio-->>Audio: Fade-in 1,8 s em volume 10% (Quiet Worlds V2)
  else Autoplay bloqueado pelo navegador
    Audio-->>Audio: Arma listeners de 1ª interação (pointerdown/keydown/touchstart)
  end
```

---

### 2.4 Fluxo de Navegação Entre os Quatro Pilares

```mermaid
flowchart LR
  User(("Visitante"))

  User -->|Arrasta / Clica face / 1–6 / Enter| Cube["EXPLORE<br/>Cubo 3D / CubeCompass"]
  User -->|Expande card| Cards["DISCOVER<br/>DiscoveryDeck (4 Cards)"]
  User -->|Digita comando| Term["BUILD<br/>TerminalApp"]
  User -->|Ctrl/⌘+K / Taskbar / Header| Manage["MANAGE<br/>Taskbar · CommandPalette · Header"]

  Cube -->|onSelectFace → markExplored + open| WM["WindowManagerProvider"]
  Cards -->|openProject / open / openResume| WM
  Term -->|TerminalAction: open / openProject / resume / recruiter / intro| WM
  Manage -->|toggle / focus / minimize / openResume / openRecruiter| WM

  WM --> WL["WindowLayer<br/>(6 apps em ordem fixa de APP_IDS)"]
  WM --> Modals["Modais Dedicados<br/>ResumeModal · RecruiterModal · OnboardingGuide"]
```

---

### 2.5 Integrações Externas e Persistência Local

```mermaid
flowchart LR
  subgraph Client["Navegador"]
    UI["GithubPanel & Source Tab"]
    Hook["useGithubRepos()"]
    Cache[("localStorage<br/>the-cube.github.repos<br/>TTL 1h")]
    Prefs[("localStorage / sessionStorage<br/>locale · audio.v3<br/>onboarding.seen · intro.seen")]
  end

  subgraph NextServer["Next.js Route Handler"]
    Route["GET /api/github/repos<br/>revalidate = 3600s<br/>?refresh=1 (cooldown 30s)"]
    Env["Env (Server Only)<br/>GITHUB_TOKEN (opcional)<br/>GITHUB_API_URL (teste)"]
  end

  subgraph GH["GitHub REST API"]
    Endpoint["GET /users/SirGusttavo/repos<br/>?per_page=100&sort=pushed"]
  end

  UI --> Hook
  Hook -->|Leitura padrão| Cache
  Hook -->|Cache expirado ou force=true| Route
  Env --> Route
  Route --> Endpoint
  Endpoint -->|JSON normalizado| Route
  Route -->|200 repos + fetchedAt| Hook
  Hook --> Cache
  Hook -.->|Falha de rede/429| Fallback["Cache antigo (stale) ou<br/>localFallback (projects.ts)"]
```

---

### 2.6 Fluxo de Carregamento de Projetos (Curado vs. GitHub)

```mermaid
flowchart TD
  Catalog["src/data/projects.ts<br/>(Fonte Única Curada: 5 projetos)"] --> Filter["featuredProjects (4) +<br/>complementaryProjects (1)"]
  Locales["src/i18n/locales/{pt-BR,en}.json"] --> ProjectsApp["ProjectsApp (lazy-loaded)"]
  Filter --> ProjectsApp
  ProjectsApp --> TabOverview["Sub-aba Visão Geral<br/>(narrativa, métricas, créditos)"]
  ProjectsApp --> TabArch["Sub-aba Arquitetura<br/>(ArchitectureExplorer)"]
  ProjectsApp --> TabDemo["Sub-aba Live Demo<br/>(ProjectDemo + FlowInteractiveDemo)"]
  ProjectsApp --> TabSource["Sub-aba Código-Fonte<br/>(enriquece repoName via useGithubRepos)"]
  ProjectsApp --> TabGH["Aba GitHub<br/>(GithubPanel: lista todos os repos públicos)"]
```

---

### 2.7 Fluxo das Demonstrações Interativas (`ProjectDemos` + `FlowInteractiveDemo`)

```mermaid
flowchart TD
  PD["ProjectDemo(project)"] -->|flow-pipeline| FPD["FlowPipelineDemo<br/>Seletor dos 6 módulos do FLOW"]
  PD -->|visconf-bom| VBD["VisconfBomDemo<br/>(reaproveita simulador VISCONF)"]
  PD -->|synapse-arch| SAD["SynapseArchDemo<br/>(camadas Fases 0–2 vs 3–5)"]
  PD -->|cube-system| CSD["CubeSystemDemo<br/>(telemetria real da sessão + URL live)"]

  FPD --> FID["FlowInteractiveDemo(moduleId)"]
  FID -->|visconf| SimV["Simulador Tkinter VISCONF<br/>(4 insumos fictícios + 5 etapas BOM)"]
  FID -->|techlyst| SimT["Simulador Tkinter Techlyst<br/>(1–4 threads + 4 workers + tabela C203)"]
  FID -->|lot| SimL["Simulador Tkinter Lot Miner<br/>(2 threads × 4 abas SSRS + log)"]
  FID -->|pgr / sap / prod| StaticFlow["Fluxo visual estruturado<br/>INPUT → PYTHON → OUTPUT + barra antes/depois"]
```

---

## 3. Estratégia de Renderização, Cache e Code-Splitting

- **Renderização:** Página raiz (`src/app/page.tsx`) é Server Component leve que monta `<DesktopShell />` (Client Component). O `<Canvas>` 3D é importado via `next/dynamic(..., { ssr: false })` em `CubeSceneLoader.tsx`, evitando qualquer referência a WebGL durante SSR.
- **Lazy loading de janelas pesadas (`src/components/windows/apps.tsx`):** `ProjectsApp` e `TerminalApp` usam `next/dynamic` e só baixam seus chunks quando o visitante abre essas janelas.
- **Cache HTTP e Local:**
  - `/audio/*`: `Cache-Control: public, max-age=31536000, immutable` (`next.config.ts`).
  - `/api/github/repos`: `revalidate = 3600` (1 h) no Next.js + `localStorage` com TTL de 1 h no cliente; `?refresh=1` envia `Cache-Control: no-store` protegido por cooldown de 30 s em memória do servidor.
- **Responsividade:** Breakpoint principal de desktop/mobile definido em `MOBILE_BREAKPOINT = 768` (`md:` no Tailwind). No mobile (`< 768px`), janelas ocupam área útil completa (`inset-x-2 top-14 bottom-[4.5rem]`) sem drag, DPR WebGL limitado a `[1, 1.5]` em telas touch (`pointer: coarse`), e `CameraRig` garante que o cubo nunca ultrapasse ~75% da largura em retrato.
