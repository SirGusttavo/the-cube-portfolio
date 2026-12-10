# 09 — Auditoria Técnica (Performance, Acessibilidade, Segurança e Débitos)

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Ver também: [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md), [DECISIONS_AND_ADRS.md](DECISIONS_AND_ADRS.md)

Avaliação técnica objetiva do estado atual (`0c2f875`), sem alterações corretivas nesta etapa. Prioridades classificadas como **Alta**, **Média** ou **Baixa**.

---

## 1. Performance

### Pontos Fortes Verificados

- **Cena WebGL única e enxuta:** Apenas 1 `<Canvas>`, geometria (`RoundedBoxGeometry` 4 segmentos), `EdgesGeometry`, `LineBasicMaterial` e `CanvasTexture 256×256` compartilhados entre os 56 blocos com `dispose()` explícito no unmount.
- **Zero downloads de HDR/GLB:** Iluminação usa `<Environment resolution={128} frames={1}>` procedural com `<Lightformer>` e textura de metal escovado gerada via Canvas 2D.
- **Code splitting efetivo:** `CubeScene` (`ssr: false`), `ProjectsApp` e `TerminalApp` carregam sob demanda via `next/dynamic`.
- **Zero re-renderização no loop 3D e parallax:** `CubeBlock`, `CubeCore`, `CubeBase`, `CameraRig`, `CubeController` e `CubeLighting` leem `introStore.getProgress()` direto no `useFrame`; `BackgroundGrid` atualiza `--obs-x`/`--obs-y` via `rAF` direto no DOM.
- **Sem `backdrop-filter` nas janelas flutuantes** e DPR limitado a `[1, 1.5]` em dispositivos touch (`pointer: coarse`).

### Pontos de Atenção e Débitos de Performance

| Achado                                                                                     | Severidade | Evidência no Código                                                                                       | Recomendação Futura                                                                                                                                                                 |
| :----------------------------------------------------------------------------------------- | :--------: | :-------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Trilha WAV sem compressão (~10,26 MB)**                                                  |  **Alta**  | `public/audio/the_cube_quiet_worlds_v2.wav` (`10.263.316 bytes`) com `preload="auto"` no deck A           | Avaliar servir versão comprimida de alta fidelidade (Opus/WebM ou M4A/AAC ~1 MB) mantendo o WAV como master em `assets/audio/`, preservando 100% da composição aprovada             |
| **56 instâncias de `MeshStandardMaterial` + 112 draw calls (56 meshes + 56 lineSegments)** | **Média**  | `CubeBlock.tsx` cria 1 `MeshStandardMaterial` por bloco (para `tint`, `roughnessJitter` e hover por face) | Fluido em desktops/mobile modernos hoje; caso adicione efeitos 3D mais pesados no futuro, avaliar `InstancedMesh` ou agrupar materiais por face (6 materiais)                       |
| **Loop `setInterval` para fades/crossfades de áudio**                                      | **Baixa**  | `src/lib/sound.ts` usa `setInterval` para rampas de volume em `HTMLAudioElement`                          | Funciona bem; em abas em background o navegador pode limitar `setInterval` a 1 Hz — Web Audio `GainNode.linearRampToValueAtTime` seria ainda mais preciso se futuramente refatorado |
| **Cooldown do refresh GitHub em memória de processo**                                      | **Baixa**  | `let lastForcedFetchAt = 0` em `src/app/api/github/repos/route.ts`                                        | Em funções serverless efêmeras da Vercel, o estado em memória não é compartilhado entre cold starts/instâncias                                                                      |

---

## 2. Acessibilidade (WCAG 2.2 AA)

### Pontos Fortes Verificados

- **Foco visível global:** `:focus-visible { outline: 2px solid #ff7900; outline-offset: 2px; }`.
- **Alternativa completa ao 3D:** `CubeWebGLFallback` (sem WebGL), `CubeCompass` no Header, `CommandPalette` (`Ctrl/⌘+K`), `RecruiterModal`, e teclado completo no cubo (`Arrow*`, `Enter`/`Space`, `1–6`) com região `aria-live="polite"` (`sr-only`).
- **Semântica ARIA sólida:** `role="dialog"`, `aria-modal="true"`, `role="tablist"`/`role="tab"`/`role="tabpanel"` com setas/Home/End no `ProjectsApp`, `aria-pressed`, `role="switch"` no `AudioPopover`, `inert` em janelas minimizadas.
- **`prefers-reduced-motion` respeitado em 4 frentes:** CSS (`globals.css`), física 3D (`rotation.ts` + `CubeModel.tsx` + `CubeCore.tsx`), abertura (`introStore.ts` pula automaticamente), parallax (`BackgroundGrid.tsx`) e áudio (`sound.ts` desativa autoplay automático).

### Pontos de Atenção em Acessibilidade

| Achado                                                       | Severidade | Evidência                                                                                                                                               | Recomendação                                                                                                                      |
| :----------------------------------------------------------- | :--------: | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------- |
| **Ausência de focus trap estrito nos modais**                | **Média**  | `ResumeModal`, `RecruiterModal`, `OnboardingGuide` e `CommandPalette` fecham com `Esc` e clique fora, mas `Tab` pode sair do modal para elementos atrás | Adicionar focus trap leve (ou `inert` no `DesktopShell` quando um modal estiver aberto) e restaurar foco ao gatilho no fechamento |
| **Prévia de PDF via `<iframe>` em navegadores mobile**       | **Baixa**  | `ResumeModal.tsx` usa `<iframe src={pdfUrl}>`; iOS Safari/alguns browsers mobile não embutem PDF inline                                                 | Já mitigado com aviso discreto no rodapé e botões explícitos `Abrir PDF` e `Baixar PDF`                                           |
| **Contraste do texto `ink-muted` sobre fundos translúcidos** | **Baixa**  | `--color-ink-muted: #848c99` em tamanhos `9.5px–10px` (`font-mono`)                                                                                     | Bom contraste (> 5.5:1 sobre `#050505`), mas evitar reduzir ainda mais o tamanho de fonte abaixo de `10px`                        |

---

## 3. Segurança

### Pontos Fortes Verificados

- **Segredos isolados no servidor:** `GITHUB_TOKEN` é lido apenas em `src/app/api/github/repos/route.ts` (zero exposição `NEXT_PUBLIC_`).
- **Terminal seguro por design:** Tabela fechada `COMMAND_NAMES` somente leitura; zero `eval`, zero `child_process`, zero chamadas arbitrárias de rede.
- **Validação de URLs externas:** `normalizeRepos()` em `src/lib/github.ts` aceita apenas `https://github.com/...` e `homepage` estritamente `https://...`; todos os links externos usam `target="_blank" rel="noopener noreferrer"`.
- **Zero `dangerouslySetInnerHTML` na aplicação web:** Todo texto é renderizado como JSX seguro. _(Nota: `scripts/build_resume.mjs` interpola tags `<strong>`/`<em>` vindas exclusivamente de `src/data/resume.ts` em build local, fora do runtime web)._
- **Nenhuma exposição de dados confidenciais industriais:** Todos os simuladores FLOW/VISCONF usam SKUs e insumos explicitamente rotulados como fictícios.

### Pontos de Atenção em Segurança

| Achado                                                                |     Severidade     | Evidência                                                              | Recomendação                                                                                                                                                                                          |
| :-------------------------------------------------------------------- | :----------------: | :--------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Headers de segurança HTTP (CSP, X-Frame-Options, Referrer-Policy)** |     **Média**      | `next.config.ts` define apenas `Cache-Control` para `/audio/*`         | Avaliar adicionar `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` e `X-Frame-Options: SAMEORIGIN` (preservando `SAMEORIGIN` para o `<iframe>` do `ResumeModal`) |
| **Auditoria de vulnerabilidades (`npm audit`)**                       | **Não verificado** | Não executado para evitar chamadas de rede desnecessárias na auditoria | Executar `npm audit` periodicamente ao atualizar dependências                                                                                                                                         |

---

## 4. Qualidade de Código e Débitos Técnicos Consolidados

| Débito Técnico                                                            | Prioridade | Localização                                                                                                                                                    | Detalhe                                                                                                            |
| :------------------------------------------------------------------------ | :--------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------- |
| **Strings bilíngues inline fora de `src/i18n/locales/*.json`**            | **Média**  | `ArchitectureExplorer.tsx`, `FlowInteractiveDemo.tsx`, `ExperienceApp.tsx` (`MILESTONES`), `TechApp.tsx` (`TechConnectionMap`)                                 | Dificulta adicionar um 3º idioma no futuro; migrar gradualmente para `pt-BR.json` e `en.json`                      |
| **Pequena divergência de hex entre `globals.css` e `src/lib/palette.ts`** | **Baixa**  | `src/app/globals.css` vs. `src/lib/palette.ts`                                                                                                                 | `surface` (`#14171d` vs `#171A20`), `ink-muted` (`#848c99` vs `#686F7A`); alinhar comentário ou valores            |
| **Componentes e scripts órfãos**                                          | **Baixa**  | `Footer.tsx`, `Instructions.tsx`, `scripts/build_resume.py`, `scripts/export_data.mjs`                                                                         | Mantidos por histórico sem importações ativas                                                                      |
| **Docs antigos em `docs/*.md` parcialmente desatualizados**               | **Baixa**  | `docs/ARCHITECTURE.md` e `DECISIONS.md` citam intro de `3,2 s` (atual é `5,2 s`); `docs/RESUME.md` cita download imediato no Header (atual abre `ResumeModal`) | Este pacote em `docs/knowledge-transfer/` reflete o código real de `0c2f875`                                       |
| **Cobertura de testes apenas em lógica pura (Node)**                      | **Média**  | `vitest.config.mts` (`environment: "node"`) — 120 testes unitários, zero testes de componente React ou E2E                                                     | Excelente base de lógica pura; adicionar smoke E2E (Playwright) em evolução futura reduz risco de regressão visual |
| **Arquivos grandes (> 500 linhas)**                                       | **Baixa**  | `commands.ts` (895), `ArchitectureExplorer.tsx` (854), `FlowInteractiveDemo.tsx` (757), `sound.ts` (680), `ProjectsApp.tsx` (611), `ProjectDemos.tsx` (540)    | Candidatos naturais à modularização por domínio quando o _Project Experience System_ for construído                |
