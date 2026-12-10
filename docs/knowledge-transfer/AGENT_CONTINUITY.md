# 13 — Guia Prático de Continuidade para o Próximo Agente

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md)

Este é o **playbook operacional** para assumir o desenvolvimento do **The Cube** em uma nova conversa ou repositório limpo sem perda de contexto.

---

## 1. Protocolo de Entrada (O que Fazer nos Primeiros 5 Minutos)

1. **Leia nesta ordem:**
   - [MASTER_HANDOFF.md](MASTER_HANDOFF.md) (visão geral)
   - Este arquivo (`AGENT_CONTINUITY.md`)
   - Consulte os documentos temáticos conforme a demanda ([ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [PROJECTS_CATALOG.md](PROJECTS_CATALOG.md), [ROADMAP.md](ROADMAP.md)).
2. **Inspecione o estado real do workspace ANTES de qualquer edição:**
   ```bash
   git status --short
   git log --oneline -n 10
   ```
   Nunca presuma que um relatório antigo substitui o estado atual do working tree.
3. **Verifique o baseline local:**
   ```bash
   npm ci          # apenas se node_modules não existir
   npm run typecheck && npm run lint && npm test
   ```
4. **Suba o servidor local quando precisar validar visualmente:**
   ```bash
   npm run dev     # http://localhost:3000
   ```

---

## 2. Arquivos que Você DEVE Entender Antes de Tocar em Código

| Se a tarefa envolve...             | Leia primeiro estes arquivos                                                                                                                                           |
| :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cubo 3D / Abertura / Física**    | `src/lib/cube/{constants,layout,rotation,introStore,interactionStore}.ts`, `src/components/cube/{CubeScene,CubeModel,CubeBlock,CubeController,CameraRig}.tsx`          |
| **Janelas / Taskbar / Modais**     | `src/lib/windows/reducer.ts`, `src/contexts/WindowManager.tsx`, `src/components/windows/{WindowLayer,WindowFrame,apps}.tsx`, `src/components/desktop/DesktopShell.tsx` |
| **Projetos / Arquitetura / Demos** | `src/types/content.ts`, `src/data/projects.ts`, `src/components/projects/{ProjectsApp,ArchitectureExplorer,ProjectDemos,FlowInteractiveDemo,GithubPanel}.tsx`          |
| **Terminal CLI**                   | `src/lib/terminal/commands.ts`, `src/components/terminal/TerminalApp.tsx`                                                                                              |
| **Skills / Experiência / Sobre**   | `src/data/{technologies,experience,profile.json}`, `src/components/panels/{TechApp,ExperienceApp,AboutApp,ContactApp}.tsx`                                             |
| **Currículos PDF**                 | `src/data/resume.ts`, `scripts/build_resume.mjs`, `src/components/desktop/ResumeModal.tsx`                                                                             |
| **Áudio / Trilha Sonora**          | `src/lib/sound.ts`, `src/components/desktop/AudioPopover.tsx`, `next.config.ts`                                                                                        |
| **Traduções (PT-BR / EN)**         | `src/i18n/index.ts`, `src/i18n/locales/{pt-BR,en}.json`                                                                                                                |

---

## 3. O que NÃO Modificar Sem Investigação Profunda

- **NÃO** remova `windowLayout()` nem reordene janelas por `state.order` no JSX (`src/lib/windows/reducer.ts` — ADR-003).
- **NÃO** adicione `setPointerCapture` no wrapper raiz do `CubeController.tsx` (quebra cliques nos blocos 3D — ADR-004).
- **NÃO** adicione `backdrop-filter` em `.window` (`globals.css` — ADR-006).
- **NÃO** crie um segundo `<Canvas>` WebGL para intro ou efeitos (ADR-001).
- **NÃO** reinstale GSAP ou dependências pesadas sem justificativa técnica comprovada (ADR-002).
- **NÃO** mova `sound.ts` para dentro de um hook/estado React (reiniciaria a trilha _Quiet Worlds V2_ ao abrir/fechar janelas — ADR-009).
- **NÃO** exponha `GITHUB_TOKEN` com prefixo `NEXT_PUBLIC_` nem adicione `eval`/execução real de comandos no terminal.
- **NÃO** altere a composição da trilha `public/audio/the_cube_quiet_worlds_v2.wav` nem invente métricas, datas, tecnologias ou deploys.
- **NÃO** remova o crédito clicável para **João Pedro Gama** (`https://www.linkedin.com/in/jo%C3%A3o-pedro-53335522b/`) no **VISCONF** nem o reconhecimento **5º lugar no Summit PRO+**.
- **NÃO** edite ou apague `AGENTS.md` (gerado pelo Next.js 16) nem faça `git commit` / `git push` sem autorização explícita do usuário.

---

## 4. Como Adicionar um Novo Projeto (Passo a Passo Atual)

Até que o _Project Experience System_ ([ROADMAP.md](ROADMAP.md)) seja implementado, siga exatamente este checklist:

1. **Tipos (`src/types/content.ts`):**
   - Adicione o slug em `ProjectId` (ex.: `"meu-projeto"`).
   - Adicione a chave camelCase em `ProjectTextKey` (ex.: `"meuProjeto"`).
   - Se houver demo própria, adicione o identificador em `ProjectDemoKind`.
2. **Catálogo (`src/data/projects.ts`):**
   - Insira o objeto `Project` com `id`, `textKey`, `name`, `kind`, `tier` (`"featured"` ou `"complementary"`), `status`, `repository`, `repoName`, `deploymentStatus`, `architectureAvailable`, `demoType`, `technologies` e `demoUrl` (**somente se deploy público verificado**).
3. **Traduções (`src/i18n/locales/pt-BR.json` e `en.json`):**
   - Adicione `projects.<textKey>` com `tagline`, `summary`, `problem`, `solution`, `features`, `participation`, `results` em **ambos os idiomas** (o TypeScript e `src/i18n/i18n.test.ts` validam paridade total).
4. **Tecnologias (`src/data/technologies.ts`):**
   - Inclua o novo `ProjectId` no campo `usedIn` das tecnologias realmente usadas — isso atualiza automaticamente o **Mapa de Conexões SVG** e os filtros do `TechApp`.
5. **Arquitetura & Demo (opcional):**
   - Para `architectureAvailable: true`, adicione os estágios em `src/components/projects/ArchitectureExplorer.tsx`.
   - Para demonstração interativa, adicione o case em `src/components/projects/ProjectDemos.tsx` (identificando sempre se é deploy real ou simulação controlada).
6. **Terminal, Info Cards e Command Palette:**
   - `TerminalApp` (`projects`, `project <id>`, `architecture`, `demo`, `source`, `find`, `compare`) e `CommandPalette` leem automaticamente de `src/data/projects.ts`!
7. **Valide tudo:**
   ```bash
   npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
   ```

---

## 5. Como Atualizar Currículos PDF

1. Atualize `src/data/profile.json` (contatos), `src/data/experience.ts` (experiência/cursos) e/ou `src/data/resume.ts` (textos PT-BR e EN).
2. Execute `npm run resume` (requer Chrome/Edge local ou `CHROME_PATH`).
3. Inspecione visualmente `public/resume/gustavo-morais-pt-BR.pdf` e `public/resume/gustavo-morais-en.pdf` (garantir exatamente 2 páginas A4 sem quebras órfãs) e abra o `ResumeModal` na UI.

---

## 6. Checklist de Validação Obrigatório Após Qualquer Alteração

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
git diff --check
```

Em mudanças visuais ou de responsividade, inspecione também no navegador:

- Desktop (`1440×900` ou `1920×1080`) e Mobile (`360px` / `390×844` — sem rolagem horizontal global).
- Alternância PT-BR ↔ EN, navegação por teclado (`Tab`, `Esc`, `Ctrl/⌘+K`, setas no cubo) e `prefers-reduced-motion`.

---

## 7. Próximas Tarefas Recomendadas (Backlog Técnico)

1. Implementar o **Project Experience System** modular (`EMBEDDED`, `INTERACTIVE`, `SIMULATION`, `EXTERNAL`) desacoplando `ProjectDemos.tsx` e `ArchitectureExplorer.tsx`.
2. Centralizar strings inline bilíngues em `src/i18n/locales/*.json` e alinhar `globals.css` / `src/lib/palette.ts`.
3. Adicionar focus trap estrito nos modais e headers de segurança HTTP em `next.config.ts`.
4. Avaliar otimização de formato de áudio para `the_cube_quiet_worlds_v2.wav` (com aprovação prévia de Gustavo).
5. Expandir o **Live Demo Center** (módulos restantes do FLOW + sandbox controlado do SYNAPSE) quando priorizado pelo usuário.
