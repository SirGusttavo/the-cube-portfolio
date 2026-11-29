# Arquitetura do THE CUBE

Este documento descreve a arquitetura real do **THE CUBE** em camadas, seus arquivos principais e o fluxo de dados entre a cena 3D (incluindo a abertura cinematográfica integrada), a interface desktop, o Project Explorer, o terminal, os Info Cards e o gerador de currículos.

## 1. Visão Geral das Camadas

O projeto usa **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript**, **Tailwind CSS 4**, **Three.js**, **React Three Fiber (R3F)** e **Drei**. A separação de responsabilidades segue quatro camadas independentes:

```
┌─────────────────────────────────────────────────────────────┐
│  Apresentação (src/components/*)                            │
│  ├─ cube/            Cena 3D única R3F (CubeModel, CubeCore,│
│  │                   CubeBase, CubeBlock, CameraRig) +      │
│  │                   WebGL fallback                         │
│  ├─ desktop/         DesktopShell, IntroOverlay,            │
│  │                   DiscoveryDeck, Taskbar, AudioPopover,  │
│  │                   ResumeModal, RecruiterModal,           │
│  │                   CubeCompass, CubeTooltip, Onboarding   │
│  ├─ windows/         WindowLayer, WindowFrame, apps         │
│  ├─ projects/        ProjectsApp (Project Explorer),        │
│  │                   ArchitectureExplorer, ProjectDemos,    │
│  │                   GithubPanel                            │
│  ├─ terminal/        TerminalApp (CLI interativa)           │
│  ├─ panels/          AboutApp, ExperienceApp, TechApp,      │
│  │                   ContactApp                             │
│  └─ command-palette/ CommandPalette (Ctrl/⌘+K)              │
├─────────────────────────────────────────────────────────────┤
│  Estado & Hooks (src/contexts/*, src/hooks/*, src/i18n/*)   │
│  ├─ WindowManagerProvider   Janelas, projeto/aba ativa,     │
│  │                          ResumeModal, RecruiterModal     │
│  ├─ I18nProvider            PT-BR / EN tipado e sincronizado│
│  └─ useGlobalShortcuts / useGithubRepos / usePlatform       │
├─────────────────────────────────────────────────────────────┤
│  Lógica Pura & Serviços (src/lib/*)                         │
│  ├─ cube/            layout.ts, rotation.ts, camera.ts,     │
│  │                   textures.ts, interactionStore.ts,      │
│  │                   introStore.ts                          │
│  ├─ windows/         reducer.ts (windowLayout estável)      │
│  ├─ terminal/        commands.ts (tabela fechada segura)    │
│  ├─ palette/         items.ts, search.ts, shortcuts.ts      │
│  ├─ github.ts        normalização, cache 1h, refresh manual │
│  └─ sound.ts         Trilha WAV Quiet Worlds V2 (dual-deck, │
│                      crossfade 2,2 s, autoplay 10%) + SFX   │
├─────────────────────────────────────────────────────────────┤
│  Fonte Única de Dados (src/data/* & src/i18n/locales/*)     │
│  profile.json · profile.ts · faces.ts · projects.ts         │
│  experience.ts · technologies.ts · discovery.ts · resume.ts │
└─────────────────────────────────────────────────────────────┘
```

## 2. Entrada da Aplicação (`src/app/`)

- `src/app/layout.tsx`: carrega fontes locais (`@fontsource-variable/inter`, `@fontsource-variable/space-grotesk`, `@fontsource-variable/jetbrains-mono`), define metadados e envolve a árvore com `I18nProvider` e `WindowManagerProvider`.
- `src/app/page.tsx`: renderiza `<DesktopShell />` em viewport de altura cheia (`h-dvh overflow-hidden`).
- `src/app/api/github/repos/route.ts`: Route Handler com cache padrão de 1 hora (`revalidate = 3600`) e suporte a atualização manual explícita (`?refresh=1`, com cooldown de 30 s no servidor para proteger a cota da API do GitHub). Usa `GITHUB_TOKEN` opcional apenas no servidor.
- `src/app/globals.css`: tokens de design (preto `#050505` + laranja `#ff7900`), estados de foco WCAG 2.2 AA, animações CSS de janelas (`window-in`, `window-out`, `panel-in`) e suporte a `prefers-reduced-motion`.

## 3. Fronteira entre R3F, Abertura Cinematográfica e DOM

O React Three Fiber cria uma raiz React própria dentro de `<Canvas>`. Dois singletons leves em `src/lib/cube/` coordenam a cena 3D com a interface DOM via `useSyncExternalStore` (e leitura direta no `useFrame` sem re-renderizar React):

- `src/lib/cube/interactionStore.ts`: sincroniza hover emissivo (`CubeBlock`), cursor (`CubeController`), tooltip flutuante (`CubeTooltip`) e índice de faces (`CubeCompass`).
- `src/lib/cube/introStore.ts`: coordena a abertura cinematográfica de 3,2 s em **um único `<Canvas>` WebGL** — os 56 blocos se encaixam em 4 ondas a partir da geometria real, o núcleo energético (`CubeCore`) e o colar industrial (`CubeBase`) surgem no lugar exato e a câmera (`CameraRig`) desacelera até a distância final sem salto visual nem troca de cena.

## 4. Carregamento Sob Demanda e Performance

- `src/components/cube/CubeSceneLoader.tsx`: importa `CubeScene` via `next/dynamic(..., { ssr: false })` em chunk isolado e detecta suporte a WebGL, exibindo `CubeWebGLFallback` quando indisponível (pulando a abertura automaticamente).
- `src/components/windows/apps.tsx`: `ProjectsApp` e `TerminalApp` são carregados sob demanda (`next/dynamic`) apenas quando suas janelas são abertas.
- `src/components/cube/CubeModel.tsx` e `src/lib/cube/textures.ts`: compartilham uma única `RoundedBoxGeometry` (4 segmentos), `EdgesGeometry` e textura procedural de metal escovado (`256×256 CanvasTexture`) entre os 56 blocos, com `dispose()` explícito no unmount.
- `src/components/cube/CubeLighting.tsx`: usa `<Environment>` procedural com `<Lightformer>` (Drei) sem baixar arquivos HDR externos.

## 5. Regra de Estabilidade do DOM nas Janelas

`src/lib/windows/reducer.ts` exporta `windowLayout(state)`, que ordena as janelas abertas sempre na sequência fixa de `APP_IDS` e calcula o `zIndex` a partir de `state.order`. Assim, focar uma janela altera apenas `z-index` sem mover nós no DOM — preservando captura de ponteiro durante o arraste, posição de rolagem interna e evitando repetição da animação de entrada.
