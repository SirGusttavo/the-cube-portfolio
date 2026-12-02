# Interações, Abertura Cinematográfica e Quatro Pilares

O **The Cube** separa sua experiência em quatro camadas complementares, precedidas por uma abertura cinematográfica 3D integrada à mesma cena principal:

| Pilar        | Interface                                    | Responsabilidade                                                                  |
| ------------ | -------------------------------------------- | --------------------------------------------------------------------------------- |
| **EXPLORE**  | Cubo 3D + Abertura integrada + `CubeCompass` | Navegação espacial pelas 6 grandes áreas do portfólio                             |
| **DISCOVER** | `DiscoveryDeck` (Info Cards)                 | Descoberta rápida de destaques, conquistas e métricas sem abrir janelas completas |
| **BUILD**    | `TerminalApp` (CLI segura)                   | Consulta estruturada, arquitetura, demos, código-fonte e comandos controlados     |
| **MANAGE**   | `Taskbar`, `AudioPopover`, `CommandPalette`  | Janelas abertas, áudio, replay da abertura, Modo Recrutador, CV e idioma          |

---

## 1. Abertura Cinematográfica 3D (5,2 s · Zero Flash)

- **Arquivos**: `src/lib/cube/introStore.ts`, `src/components/desktop/IntroOverlay.tsx`, `src/components/cube/CubeBlock.tsx`, `CubeCore.tsx`, `CubeBase.tsx`, `CameraRig.tsx`, `CubeController.tsx`, `CubeLighting.tsx`.
- **Sequência de 5 tempos (~5,2 s em cena única)**:
  1. **Tempo 1 — Ignição do núcleo (`0,0–0,83 s`)**: núcleo âmbar acende com anéis mecânicos e malha construtiva; a interface principal permanece em `pending` (zero flash do desktop).
  2. **Tempo 2 — Montagem modular (`0,83–2,70 s`)**: 56 blocos se encaixam em 4 ondas (vértices → arestas → centros → 6 destaques laranja) com aproximação orbital.
  3. **Tempo 3 — Consolidação (`2,70–3,40 s`)**: micro-recuo tátil, pulso coletivo das 6 faces e ascensão do colar metálico inferior.
  4. **Tempo 4 — Marca & Assinatura (`2,80–4,68 s`)**: apresentação teatral de `The Cube`, filete luminoso e revelação escalonada de `EXPLORE. DISCOVER. BUILD.` com tempo confortável de leitura.
  5. **Tempo 5 — Transição contínua (`4,68–5,20 s`)**: câmera e cubo atingem o repouso exato enquanto o HUD principal surge por fade suave (`duration-700`).
- **Regras de UX**:
  - Primeira visita da sessão (`sessionStorage: the-cube.intro.seen`); sempre ignorável (`Pular abertura`, `Esc` ou `Espaço`); respeita `prefers-reduced-motion` e ausência de WebGL; reexecutável no painel de áudio, `Ctrl/⌘+K` ou comando `intro`.

## 2. Cubo 3D, Digital Observatory e Palco Limpo (`EXPLORE`)

- `BackgroundGrid.tsx` cria o **Digital Observatory** (gradientes radiais, halo central atrás do cubo, anéis orbitais SVG, parallax leve sem re-renderizar React e resposta sutil ao hover do cubo).
- A faixa visual permanente de atalhos abaixo do cubo foi removida para manter a composição limpa, preservando totalmente o teclado (`Arrow*`, `Enter`/`Space`, `1`–`6`) e anúncios `sr-only` (`aria-live="polite"`).
- `CubeCompass` no cabeçalho lista as 6 faces com progresso (`X/6 áreas`).

## 3. Info Cards (`DISCOVER`)

- Quatro cards na base da tela (`CURRENTLY`, `FEATURED`, `ACHIEVEMENTS`, `IMPACT`) com expansão inline, fecháveis por `Esc` e atalho direto para estudos de caso e Visualizador de Currículo.

## 4. Terminal Interativo (`BUILD`)

- Tabela fechada somente leitura (`COMMAND_NAMES`, 28 comandos + Easter eggs seguros `cube`, `motto`, `status`), incluindo `architecture`, `demo`, `source`, `resume`, `recruiter` e `intro`.

## 5. Visualizador de Currículo, Modo Recrutador e Atmosfera Sonora (`MANAGE`)

- **Visualizador de Currículo (`ResumeModal`)**: pré-visualização embutida em largura total (`PT-BR | EN`), **Abrir PDF** e **Baixar PDF** (sem download forçado).
- **Modo Recrutador (`RecruiterModal`)**: resumo objetivo com Suzano, formação, 4 projetos, stack, PDF e contato copiável.
- **Trilha Sonora Ambiente — Quiet Worlds (V2) (`src/lib/sound.ts` + `AudioPopover.tsx`)**:
  - Usa a composição original intacta em `public/audio/the_cube_quiet_worlds_v2.wav` (com MIDI complementar preservado em `assets/audio/the_cube_quiet_worlds_v2.mid`), substituindo completamente o antigo áudio industrial/sintetizado.
  - Motor singleton dual-deck fora da árvore React (sem recarregamento ou instâncias duplicadas ao navegar entre janelas), com **crossfade equal-power de 2,2 s** para loop contínuo sem cortes nem silêncio, **fade-in de 1,8 s** e **fade-out de 0,6 s**.
  - **Autoplay ativo por padrão em 10% (`0.10`)**: respeita políticas de autoplay dos navegadores (inicia automaticamente na 1ª interação caso bloqueado) e `prefers-reduced-motion` (sem autoplay automático, permitindo Play manual).
  - Controles na **Taskbar** refletem o estado real de reprodução (`Reproduzir/Pausar`, `Silenciar/Reativar`, slider `0%–100%` e SFX opcionais), com preferências persistidas em `localStorage` (`the-cube.audio.v3`).
- **Indicador de desenvolvimento Next.js**: desativado oficialmente via `devIndicators: false` em `next.config.ts`.
