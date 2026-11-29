# THE CUBE

Portfólio interativo 3D e ambiente desktop web de **Gustavo Morais**.
**EXPLORE. DISCOVER. BUILD.**

Um cubo modular 4×4×4 (56 blocos com miolo oco) coordena uma experiência dividida em quatro pilares distintos:

- **CUBO (`EXPLORE`)**: navegação espacial pelas 6 áreas principais + mapa acessível das faces (`CubeCompass`) e fallback sem WebGL.
- **INFO CARDS (`DISCOVER`)**: painel inferior de descoberta rápida (`CURRENTLY`, `FEATURED`, `ACHIEVEMENTS`, `IMPACT`) com expansão inline e links contextuais.
- **TERMINAL (`BUILD`)**: CLI segura para consulta direta de projetos, comparações (`compare flow synapse`), busca (`find`), métricas e currículos.
- **TASKBAR (`MANAGE`)**: gerenciamento de janelas abertas (foco, minimizar, maximizar/restaurar, fechar), Central de Comandos (`Ctrl/⌘+K`), som opcional, tutorial interativo, idioma (PT-BR / EN) e relógio.

## Comandos

```bash
npm ci               # instala dependências exatas do lockfile
npm run dev          # ambiente local em http://localhost:3000
npm run build        # build de produção (Next.js Turbopack)
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run format:check # prettier --check .
npm test             # vitest run
npm run resume       # gera public/resume/gustavo-morais-{pt-BR,en}.pdf
```

Requer Node 22+ (validado em Node 26). Para `npm run resume`, utiliza Chrome ou Edge instalado no sistema (ou variável `CHROME_PATH`).

## Documentação Técnica

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — camadas da aplicação, fronteira R3F/DOM e estabilidade das janelas.
- [`docs/INTERACTIONS.md`](docs/INTERACTIONS.md) — funcionamento do Cubo, Info Cards, Terminal, Taskbar, tutorial e sons opcionais.
- [`docs/PROJECTS.md`](docs/PROJECTS.md) — catálogo atual (`FLOW`, `VISCONF`, `SYNAPSE`, `THE CUBE`, `Python Course`) e como adicionar novos projetos.
- [`docs/RESUME.md`](docs/RESUME.md) — funcionamento do gerador de currículos PDF e como atualizar PT-BR e EN.
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — pesquisa de design, remoção do GSAP, decisões de arquitetura e reconciliação de dados.

## Regras de Conteúdo

Nenhuma métrica, link ou captura é inventada. Todos os dados profissionais, projetos e resultados são sincronizados a partir de `src/data/` e `src/i18n/locales/`.
