# 03 — Mapa Completo da Codebase

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Ver também: [ARCHITECTURE.md](ARCHITECTURE.md), [AGENT_CONTINUITY.md](AGENT_CONTINUITY.md)

---

## 1. Árvore de Diretórios Explicada

```text
THE_CUBE/
├── AGENTS.md                           # Regras do Next.js 16 geradas automaticamente por `next dev`
├── README.md                           # Visão rápida e comandos principais
├── package.json / package-lock.json    # Dependências e scripts npm
├── next.config.ts                      # devIndicators: false, Cache-Control /audio/*, Turbopack CSS
├── tsconfig.json                       # TypeScript strict + alias `@/*` → `./src/*`
├── eslint.config.mjs                   # ESLint 9 flat config (next/core-web-vitals + typescript)
├── .prettierrc / .prettierignore       # Formatação (semi: true, printWidth: 90)
├── vitest.config.mts                   # Testes unitários em ambiente `node`
│
├── assets/audio/
│   └── the_cube_quiet_worlds_v2.mid    # MIDI de referência da trilha (1 KB, não servido ao cliente)
│
├── public/
│   ├── audio/
│   │   └── the_cube_quiet_worlds_v2.wav # Trilha ambiente principal (~10,26 MB, HTTP Range)
│   ├── resume/
│   │   ├── gustavo-morais-pt-BR.pdf    # Currículo PDF vetorial PT-BR (~117 KB)
│   │   └── gustavo-morais-en.pdf       # Currículo PDF vetorial EN (~115 KB)
│   └── {icons,images,models,projects}/.gitkeep # Diretórios reservados para assets futuros
│
├── scripts/
│   ├── build_resume.mjs                # [ATIVO] Gerador oficial de PDFs via Chromium headless (`npm run resume`)
│   ├── build_resume.py                 # [LEGADO] Gerador antigo em ReportLab (mantido apenas como histórico)
│   └── export_data.mjs                 # [LEGADO] Ponte Node→Python usada pelo script legado
│
├── docs/
│   ├── ARCHITECTURE.md / DECISIONS.md / INTERACTIONS.md / PROJECTS.md / RESUME.md
│   └── knowledge-transfer/             # [ESTE PACOTE] 15 documentos de transferência integral
│
└── src/
    ├── app/                            # Entrypoints Next.js App Router
    │   ├── layout.tsx                  # Fontsource local, metadata, I18nProvider + WindowManagerProvider
    │   ├── page.tsx                    # `<main>` + `<DesktopShell />`
    │   ├── globals.css                 # Tokens Tailwind v4 (@theme), foco WCAG, animações de janelas
    │   ├── icon.svg                    # Favicon vetorial do cubo
    │   └── api/github/repos/route.ts   # Proxy seguro GitHub API (cache 1h + refresh cooldown 30s)
    │
    ├── types/
    │   └── content.ts                  # Contratos TypeScript de domínio (FaceId, AppId, Project, Technology...)
    │
    ├── data/                           # Fonte única de dados (Single Source of Truth)
    │   ├── profile.json / profile.ts   # Dados públicos de contato, links, localização e tagline
    │   ├── faces.ts                    # Mapeamento das 6 faces do cubo → `AppId`
    │   ├── projects.ts                 # Catálogo curado (5 projetos) + módulos do FLOW
    │   ├── experience.ts               # Suzano, educação, 5 cursos e 2 idiomas falados
    │   ├── technologies.ts             # 29 tecnologias com contexto real e uso documentado
    │   ├── discovery.ts                # Configuração dos 4 Info Cards (DISCOVER)
    │   ├── resume.ts                   # Conteúdo estruturado PT-BR/EN dos PDFs (`buildResumeContent`)
    │   └── content.test.ts             # 10 testes de consistência dos dados
    │
    ├── i18n/                           # Internacionalização tipada (zero dependência externa)
    │   ├── index.ts                    # `LOCALES`, `TKey`, `translate()`, validação `satisfies`
    │   ├── store.ts                    # `localeStore` (`localStorage: the-cube.locale`)
    │   ├── I18nProvider.tsx            # Context React + atualização de `<html lang>` e `document.title`
    │   ├── locales/pt-BR.json          # Dicionário padrão em português
    │   ├── locales/en.json             # Dicionário completo em inglês
    │   └── i18n.test.ts                # 8 testes de paridade de chaves e interpolação
    │
    ├── contexts/
    │   └── WindowManager.tsx           # Provider global de janelas, projeto/aba ativa, modais e faces exploradas
    │
    ├── hooks/                          # Hooks reutilizáveis de cliente
    │   ├── useGithubRepos.ts           # Estado de fetch/cache/refresh + AbortController
    │   ├── useGlobalShortcuts.ts       # `Ctrl/⌘+K`, `Ctrl/⌘/Alt+1..4`, `Esc` seguro em inputs
    │   ├── useMediaQuery.ts            # Listener reativo de media queries (`(pointer: coarse)`)
    │   ├── usePlatform.ts              # Detecta `windows` / `mac` / `other` (tipografia e `⌘K` vs `Ctrl+K`)
    │   └── usePrefersReducedMotion.ts  # Respeita `prefers-reduced-motion: reduce`
    │
    ├── lib/                            # Lógica pura, stores singletons e serviços (testáveis em Node)
    │   ├── palette.ts                  # Espelho JS/WebGL das cores de `globals.css`
    │   ├── random.ts                   # PRNG determinístico `mulberry32`
    │   ├── sound.ts / sound.test.ts    # Motor de áudio dual-deck WAV + SFX Web Audio (6 testes)
    │   ├── github.ts / github.test.ts  # Normalização, cache 1h e resiliência (18 testes)
    │   ├── cube/
    │   │   ├── constants.ts            # Dimensões 4×4×4, velocidades, pitch limits, thresholds
    │   │   ├── layout.ts / layout.test.ts       # Geração determinística dos 56 blocos (13 testes)
    │   │   ├── rotation.ts / rotation.test.ts   # Física de arraste, inércia, roda, teclado (16 testes)
    │   │   ├── camera.ts               # Enquadramento responsivo (`cameraDistance`)
    │   │   ├── textures.ts             # Textura procedural 256×256 de metal escovado
    │   │   ├── interactionStore.ts     # Singleton R3F ↔ DOM (hover, pulse, keyboardFace)
    │   │   └── introStore.ts           # Máquina de estados da abertura 3D (`pending` → `playing` → `done`)
    │   ├── windows/
    │   │   └── reducer.ts / reducer.test.ts     # Reducer puro + `windowLayout()` estável (18 testes)
    │   ├── terminal/
    │   │   └── commands.ts / commands.test.ts   # Parser fechado de 28 comandos + 3 Easter eggs (20 testes)
    │   └── palette/
    │       ├── items.ts / search.ts / shortcuts.ts / palette.test.ts # Central Ctrl/⌘+K (11 testes)
    │
    └── components/
        ├── cube/                       # Cena 3D R3F (9 arquivos)
        ├── desktop/                    # Shell, Taskbar, Modais, Intro, Info Cards (12 arquivos)
        ├── windows/                    # WindowLayer, WindowFrame, apps.tsx (lazy loading)
        ├── panels/                     # AboutApp, ExperienceApp, TechApp, ContactApp
        ├── projects/                   # ProjectsApp, ArchitectureExplorer, ProjectDemos, FlowInteractiveDemo, GithubPanel
        ├── terminal/                   # TerminalApp
        ├── command-palette/            # CommandPalette
        ├── effects/                    # BackgroundGrid (Digital Observatory)
        └── interface/                  # Header, Logo, BrandIcon, ui.tsx (+ órfãos Footer.tsx, Instructions.tsx)
```

> **Diretórios não rastreados no workspace local (fora do código-fonte):** `launch-media/`, `launch-media.zip`, `showcase-video/` e cópias de origem `the_cube_quiet_worlds_v2.{wav,mid}` na raiz. Não fazem parte do build nem do repositório Git.

---

## 2. Arquivos Críticos (Leitura Obrigatória Antes de Modificar)

| Arquivo                                         | Por que é crítico                                                               | Risco se alterado sem cuidado                                                          |
| :---------------------------------------------- | :------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------- |
| `src/lib/windows/reducer.ts`                    | Contém `windowLayout()`, que garante ordem estável no DOM                       | Reordenar filhos por foco quebra `setPointerCapture` e reinicia animações/scroll       |
| `src/lib/cube/introStore.ts`                    | Controla `pending` → `playing` → `done` e fallback de 2,8 s                     | Pode causar flash do desktop ou travar a tela em `opacity-0`                           |
| `src/lib/cube/rotation.ts`                      | Física pura independente de FPS usada a cada frame                              | Alterar sinais/clamps pode virar o cubo de ponta-cabeça ou quebrar `frontFacePosition` |
| `src/components/cube/CubeController.tsx`        | Conecta ponteiro/roda/teclado sem `setPointerCapture`                           | Adicionar `setPointerCapture` no root impede clique nos blocos R3F                     |
| `src/lib/cube/interactionStore.ts`              | Ponte singleton entre a raiz R3F e a raiz DOM                                   | Retornar novos objetos no snapshot causa loop infinito no `useSyncExternalStore`       |
| `src/lib/sound.ts`                              | Singleton dual-deck fora do React com unlock de autoplay                        | Criar instância dentro de componente faz a música reiniciar ao abrir janelas           |
| `src/data/projects.ts` + `src/types/content.ts` | Fonte única consumida por ProjectsApp, Terminal, Recruiter, Info Cards e testes | Remover/renomear IDs sem atualizar `pt-BR.json`/`en.json` quebra TypeScript e Vitest   |
| `src/app/api/github/repos/route.ts`             | Proxy server-side da GitHub API                                                 | Expor `GITHUB_TOKEN` em código client ou remover cooldown de 30 s esgota cota          |
| `src/app/globals.css` + `src/lib/palette.ts`    | Tokens visuais CSS e espelho WebGL                                              | Adicionar `backdrop-filter` em `.window` degrada FPS sobre o `<Canvas>`                |

---

## 3. Componentes Reutilizáveis Principais

- **`src/components/interface/ui.tsx`:** `Eyebrow`, `Chip`, `ExternalLink`, `buttonClass` — primitivos visuais usados em quase todos os painéis e modais.
- **`src/components/interface/Logo.tsx` e `BrandIcon.tsx`:** logotipo geométrico do cubo e wrapper SVG para ícones do `simple-icons`.
- **`src/components/windows/WindowFrame.tsx`:** moldura genérica para qualquer `AppId` (arraste, minimizar, maximizar/restaurar, fechar animado, acessibilidade `inert` quando minimizada).
- **`src/components/projects/ArchitectureExplorer.tsx`:** motor genérico de diagrama clicável de estágios com status (`implemented` / `in-progress` / `planned`) e conexões diretas entre camadas.

---

## 4. Arquivos Órfãos / Legados Identificados (Não Removidos)

Identificados na auditoria estática (nenhuma importação ativa em `src/`):

1. `src/components/interface/Footer.tsx` — substituído pela remoção da faixa inferior de instruções; mantido no repositório sem uso ativo.
2. `src/components/interface/Instructions.tsx` — antigo componente de dicas/atalhos abaixo do cubo, removido do palco principal.
3. `scripts/build_resume.py` e `scripts/export_data.mjs` — pipeline antigo de PDF via Python/ReportLab, substituído por `scripts/build_resume.mjs`.

> **Diretriz:** Não exclua arquivos órfãos sem solicitação explícita; apenas saiba que eles não afetam a aplicação em runtime.
