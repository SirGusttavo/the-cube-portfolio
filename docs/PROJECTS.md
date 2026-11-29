# Guia de Projetos & Project Explorer do THE CUBE

Os projetos são centralizados em **fonte única de dados** (`src/data/projects.ts`), alimentando simultaneamente o **Project Explorer** (`ProjectsApp`), os **Info Cards**, o **Terminal CLI** (`projects`, `project`, `architecture`, `demo`, `source`, `compare`, `find`), o **Modo Recrutador** e a **Central de Comandos**.

---

## 1. Separação Clara no Project Explorer

Cada projeto em destaque separa explicitamente quatro visões:

1. **Visão Geral (`overview`)**: resumo, problema, solução, funcionalidades, tecnologias, participação e resultados.
2. **Arquitetura (`architecture`)**: `ArchitectureExplorer.tsx` com estágios clicáveis detalhando o que acontece, problema resolvido, tecnologias, contribuição de Gustavo e resultado documentado.
3. **Live Demo (`demo`)**:
   - Quando existe deploy público verificado (`THE CUBE → https://the-cube-portfolio.vercel.app`), exibe o badge online e link direto;
   - Para ferramentas corporativas internas (`FLOW`, `VISCONF`) ou runtimes locais (`SYNAPSE`), informa com transparência que não há deploy público hospedado e oferece simulação conceitual ou arquitetura verificada.
4. **Código-Fonte (`source`)**: exibe o repositório mapeado no GitHub (`repoName`), linguagem principal, último push, status de sincronização e botão **Atualizar do GitHub** (que ignora o cache local e solicita `/api/github/repos?refresh=1`).

---

## 2. Catálogo Atual e Mapeamento Real no GitHub (`src/data/projects.ts`)

| ID              | Nome          | Repositório GitHub (`repoName`) | Deploy Público Verificado                    | Arquitetura Interativa |
| --------------- | ------------- | ------------------------------- | -------------------------------------------- | ---------------------- |
| `flow`          | FLOW          | `python_automation_process`     | Interno / conceitual                         | 5 estágios clicáveis   |
| `visconf`       | VISCONF       | `python_automation_process`     | Interno / conceitual (5º Summit PRO+)        | 4 estágios BOM         |
| `synapse`       | SYNAPSE       | `synapse`                       | Local CLI (Fases 0–2 entregues, 3–5 roadmap) | 6 camadas (Impl/Plan)  |
| `the-cube`      | THE CUBE      | `the-cube-portfolio`            | `https://the-cube-portfolio.vercel.app`      | 4 pilares (ao vivo)    |
| `python-course` | Python Course | `python-course`                 | Repositório de estudos                       | —                      |

> **Integração GitHub (`src/lib/github.ts`, `src/app/api/github/repos/route.ts`, `src/hooks/useGithubRepos.ts`)**:
>
> - A aba **GitHub** lista os repositórios públicos retornados pela API com status de conexão, horário da última sincronização, link `Live Demo` quando `homepage` é válida e indicador explícito `Fork` quando `fork === true`.
> - O catálogo curado (`projects.ts`) preserva narrativas técnicas, métricas e autoria independentemente de edições na descrição dos repositórios.
> - O botão **Atualizar do GitHub** ignora o cache de 1 h no `localStorage` e dispara `?refresh=1` com proteção de cooldown de 30 s no servidor.

---

## 3. Como Adicionar um Novo Projeto

1. **Tipos (`src/types/content.ts`)**: adicione o ID em `ProjectId` e a chave em `ProjectTextKey`.
2. **Catálogo (`src/data/projects.ts`)**: declare `id`, `textKey`, `name`, `repoName`, `kind`, `tier`, `status`, `repository`, `deploymentStatus`, `architectureAvailable`, `demoUrl` (somente se verificado) e `technologies`.
3. **Traduções (`src/i18n/locales/pt-BR.json` e `en.json`)**: preencha `projects.<textKey>` nos dois idiomas (validado por `src/i18n/i18n.test.ts`).
4. **Arquitetura / Demo (opcional)**: adicione estágios em `src/components/projects/ArchitectureExplorer.tsx` e/ou uma visão em `ProjectDemos.tsx`.
5. **Validação**: rode `npm run typecheck && npm run lint && npm test && npm run build`.
