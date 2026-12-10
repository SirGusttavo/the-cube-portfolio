# 12 — Limitações Conhecidas, Riscos e Divergências

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Ver também: [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md), [FEATURE_INVENTORY.md](FEATURE_INVENTORY.md)

Registro honesto de tudo que é incompleto, limitado ou exige atenção especial no estado atual (`0c2f875`).

---

## 1. Limitações Funcionais Conhecidas

1. **Simuladores Tkinter cobrem 3 de 6 módulos do FLOW:**
   - `VISCONF`, `Techlyst` e `Lot Miner` possuem interfaces interativas simuladas em `FlowInteractiveDemo.tsx`.
   - `PGR Orchestrator`, `SAP Bridge` e `Prod Forge` apresentam apenas o fluxo estruturado `INPUT → PYTHON → OUTPUT` e barras comparativas antes/depois (não possuem simulador desktop dedicado).
2. **Sem execução real de sistemas industriais ou IA no navegador:**
   - `FLOW` / `VISCONF` não se conectam ao SAP, SSRS ou Excel real da Suzano (por segurança e confidencialidade corporativa).
   - `SYNAPSE` não executa ferramentas de filesystem/Git/PowerShell nem chama LLMs no portfólio; sua representação é exclusivamente arquitetural (`ArchitectureExplorer`).
3. **Janelas sem redimensionamento livre e sem persistência entre reloads:**
   - `WindowFrame.tsx` suporta apenas tamanho padrão (`max 620×600 px`) e modo maximizado (desktop); recarregar a página reseta todas as janelas abertas e `exploredFaces`.
4. **Visualização embutida de PDF depende do suporte do navegador:**
   - `ResumeModal.tsx` usa `<iframe src={pdfUrl}>`. Em alguns navegadores mobile (especialmente iOS Safari), o PDF pode não renderizar inline; o modal já oferece botões diretos `Abrir PDF` e `Baixar PDF` como fallback.
5. **Trilha sonora `the_cube_quiet_worlds_v2.wav` (~10,26 MB):**
   - Por ser PCM WAV sem compressão, o download integral consome ~10 MB em conexões móveis (embora transmitido via HTTP Range com `Cache-Control: immutable`).
6. **Internacionalização parcialmente distribuída:**
   - A maior parte da UI está em `src/i18n/locales/{pt-BR,en}.json`, mas textos internos de `ArchitectureExplorer.tsx`, `FlowInteractiveDemo.tsx`, `MILESTONES` (`ExperienceApp.tsx`) e rótulos de `TechConnectionMap` (`TechApp.tsx`) estão codificados com ternário `isPt ? ... : ...` nos componentes — funcional para PT-BR e EN hoje, mas exigirá extração antes de suportar um 3º idioma.
7. **Ausência de focus trap completo em modais:**
   - `ResumeModal`, `RecruiterModal`, `OnboardingGuide` e `CommandPalette` fecham via `Esc` e clique fora, porém a tecla `Tab` ainda pode circular para elementos por trás do overlay.
8. **Rate limit da GitHub API sem `GITHUB_TOKEN`:**
   - Sem `GITHUB_TOKEN` configurado no ambiente de servidor (Vercel), a cota pública da GitHub API é de `60 req/h` por IP compartilhado. O cooldown de `30 s` (`lastForcedFetchAt`) vive em memória da instância serverless e reinicia em cold starts.

---

## 2. Divergências Encontradas em Documentos Antigos (`docs/*.md`)

Durante a auditoria de `0c2f875`, foram detectadas divergências entre os documentos anteriores em `docs/` e o código real vigente (não editados nesta etapa para preservar arquivos existentes):

| Documento Anterior                           | O que afirma                                                                  | Estado Real no Código (`0c2f875`)                                                                              |
| :------------------------------------------- | :---------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| `docs/ARCHITECTURE.md` e `docs/DECISIONS.md` | Abertura cinematográfica dura `3,2 s`                                         | `INTRO_DURATION_MS = 5200` (`5,2 s`) em `src/lib/cube/introStore.ts`                                           |
| `docs/RESUME.md`                             | Botão `CV` no Header faz download imediato                                    | `Header.tsx` chama `openResume()`, abrindo o modal `ResumeModal` sem download forçado                          |
| `src/lib/palette.ts` (comentário)            | Afirma espelhar exatamente `app/globals.css`                                  | Pequenos desvios nos neutros (`#171A20` vs `#14171d`, `#686F7A` vs `#848c99`); `#050505` e `#FF7900` coincidem |
| `ProjectsApp` (nota de simulação VISCONF)    | Bloco de simulação exibe nota curta `"Desenvolvido em colaboração com João."` | Cabeçalho principal do VISCONF exibe o crédito completo com link clicável `"João Pedro Gama ↗"`                |

---

## 3. Arquivos Legados / Não Utilizados no Repositório

- `src/components/interface/Footer.tsx` — sem importação em `src/`.
- `src/components/interface/Instructions.tsx` — sem importação em `src/`.
- `scripts/build_resume.py` e `scripts/export_data.mjs` — pipeline antigo de currículo em Python; `npm run resume` usa `scripts/build_resume.mjs`.
- `npm run format:check` reporta 3 arquivos markdown não rastreados pelo Git (`launch-media/RELATORIO-CAPTURAS.md`, `showcase-video/RELATORIO-VIDEO.md`, `showcase-video/RELATORIO-IMMERSIVE-SHOWCASE.md`) que ficam fora do código-fonte.

---

## 4. Riscos de Regressão (Zonas Sensíveis)

| Zona                                | Risco Principal                                                    | Como Evitar                                                                                               |
| :---------------------------------- | :----------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| **WindowManager / WindowLayer**     | Quebrar arraste de janela ou resetar scroll ao focar               | Nunca alterar a ordenação estável de `windowLayout()` em `src/lib/windows/reducer.ts`                     |
| **CubeController / CubeBlock**      | Impedir cliques nos blocos ao mexer no arraste                     | Nunca adicionar `setPointerCapture` no `<div>` raiz do cubo                                               |
| **IntroOverlay / DesktopShell**     | Flash do desktop antes da abertura ou tela presa em `opacity-0`    | Manter estado inicial `pending`, fallback timer de `2,8 s` e `introStore.finish()` no `CubeWebGLFallback` |
| **sound.ts**                        | Múltiplas instâncias tocando ao mesmo tempo ou reinício ao navegar | Manter `decks` como singleton fora de componentes React e preservar `data-audio-control` nos botões       |
| **i18n (`pt-BR.json` / `en.json`)** | Chave faltando em um dos idiomas                                   | Rodar sempre `npm run typecheck` e `npm test` (`i18n.test.ts` falha imediatamente)                        |
| **Mobile (360–430 px)**             | Overflow horizontal em cards/modais                                | Manter `min-w-0`, `break-words`, `overflow-x-hidden` nos containers e testar em `360px` / `390px`         |
