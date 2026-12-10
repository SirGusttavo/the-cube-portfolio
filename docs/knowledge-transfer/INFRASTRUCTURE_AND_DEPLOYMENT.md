# 08 — Infraestrutura, Execução Local, Testes e Deploy

> Voltar ao índice: [MASTER_HANDOFF.md](MASTER_HANDOFF.md) · Ver também: [ARCHITECTURE.md](ARCHITECTURE.md), [AGENT_CONTINUITY.md](AGENT_CONTINUITY.md)

---

## 1. Requisitos de Ambiente

| Requisito              | Versão / Detalhe                              | Status Verificado                                                                                   |
| :--------------------- | :-------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| **Node.js**            | `>= 22` (recomendado LTS 22+ ou 26)           | Validado localmente em `v26.13.0` (`npm 11.20.0`)                                                   |
| **Navegador Chromium** | Chrome ou Microsoft Edge instalado no sistema | Necessário **apenas** para executar `npm run resume` (PDFs já estão commitados em `public/resume/`) |
| **Git**                | Qualquer versão recente                       | Remote `origin`: `https://github.com/SirGusttavo/the-cube-portfolio.git`                            |

---

## 2. Instalação e Scripts Disponíveis (`package.json`)

```bash
# 1. Instalar dependências exatas do lockfile
npm ci

# 2. Desenvolvimento local (http://localhost:3000)
npm run dev

# 3. Verificações de qualidade
npm run typecheck      # tsc --noEmit
npm run lint           # eslint (ESLint 9 flat config)
npm run format:check   # prettier --check .
npm run format         # prettier --write .
npm test               # vitest run (9 suites, 120 testes em Node)

# 4. Build e execução de produção local
npm run build          # next build (Turbopack)
npm run start          # next start

# 5. Regeneração dos currículos PDF (PT-BR e EN)
npm run resume         # node scripts/build_resume.mjs
```

### Observação sobre `npm run build` no Windows

Durante a validação em `2026-12-10`, o Next.js 16 exibiu apenas o aviso não bloqueante:

> `Warning: Next.js ignored package-lock.json in <parent-directory> because it is outside the current Git repository.`
> O build concluiu normalmente em ~15 s (compilação `5.6 s`, TypeScript `9.3 s`, prerender `340 ms`).

---

## 3. Variáveis de Ambiente

> **Regra de segurança:** Nenhuma credencial ou valor secreto existe no repositório. Não há arquivo `.env` commitado. Todas as variáveis abaixo são **opcionais** e **exclusivas de servidor** (sem prefixo `NEXT_PUBLIC_`).

| Variável         | Obrigatória? |                     Escopo                     | Finalidade                                                                                                                                 |
| :--------------- | :----------: | :--------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------- |
| `GITHUB_TOKEN`   |     Não      | Servidor (`src/app/api/github/repos/route.ts`) | Personal Access Token (somente leitura pública) para elevar a cota da GitHub REST API de `60 req/h` (anônimo) para `5.000 req/h` na Vercel |
| `GITHUB_API_URL` |     Não      |             Servidor (`route.ts`)              | Sobrescreve `https://api.github.com` exclusivamente em testes locais com mock server                                                       |
| `CHROME_PATH`    |     Não      |     CLI local (`scripts/build_resume.mjs`)     | Caminho customizado do executável Chrome/Edge para `npm run resume` caso não esteja nos caminhos padrão Windows/Linux/macOS                |

---

## 4. Pipeline de Deploy e Hospedagem (Vercel)

- **Plataforma:** Vercel (conectada ao repositório `SirGusttavo/the-cube-portfolio`, branch `main`).
- **URL de produção verificada:** `https://the-cube-portfolio.vercel.app` (HTTP `200`, sincronizada com commit `0c2f875`).
- **Rotas geradas pelo build (`next build`):**
  - `○ /` — Estática (prerendered)
  - `○ /_not-found` — Estática
  - `○ /icon.svg` — Estática
  - `ƒ /api/github/repos` — Dinâmica (Route Handler serverless sob demanda com `revalidate = 3600`)
- **Headers configurados (`next.config.ts`):**
  - `/audio/:path*` → `Cache-Control: public, max-age=31536000, immutable`.
  - `devIndicators: false` (desativa oficialmente o ícone flutuante do Next.js em desenvolvimento).
- **CI/CD no repositório:** `NÃO IMPLEMENTADO` (não existe pasta `.github/workflows/`; o deploy automático é gerenciado diretamente pela integração Git da Vercel).
- **Monitoramento / Analytics / Sentry:** `NÃO IMPLEMENTADO` (nenhum SDK de observabilidade instalado em `package.json`).

---

## 5. Integração GitHub e Estratégia de Cache

- **Endpoint interno:** `GET /api/github/repos` (e `GET /api/github/repos?refresh=1`).
- **Endpoint upstream:** `https://api.github.com/users/SirGusttavo/repos?per_page=100&sort=pushed`.
- **Camadas de cache e resiliência:**
  1. **Cliente (`localStorage: the-cube.github.repos`):** TTL de 1 hora (`CACHE_TTL_MS = 3_600_000`).
  2. **Servidor (`revalidate = 3600`):** Cache de 1 hora no Data Cache do Next.js.
  3. **Atualização manual (`UPDATE FROM GITHUB` → `force: true`):** Ignora `localStorage`, envia `?refresh=1` com `cache: "no-store"`, sujeito a cooldown de `30 s` (`MANUAL_REFRESH_COOLDOWN_MS = 30_000`) em memória no Route Handler para proteger contra rate limit.
  4. **Degradação graciosa:** Em erro de rede ou `429`, exibe cache antigo (`status: "stale"`) ou lista fallback dos repositórios verificados em `src/data/projects.ts` (`localFallback`), nunca expondo stack traces.

---

## 6. Pipeline de Geração de Currículos (`npm run resume`)

1. Lê `src/data/profile.json`, `src/data/experience.ts` e `src/data/resume.ts` (`buildResumeContent`).
2. Renderiza HTML/CSS tipograficamente fiel (Calibri, A4, 2 páginas, links clicáveis `#0563C1`) para `pt-BR` e `en` em diretório temporário.
3. Executa Chromium headless (`--headless --print-to-pdf --no-pdf-header-footer`) gerando:
   - `public/resume/gustavo-morais-pt-BR.pdf` (~117 KB)
   - `public/resume/gustavo-morais-en.pdf` (~115 KB)
4. Remove o diretório temporário automaticamente.

---

## 7. Suíte de Testes Automatizados (`npm test` — Vitest 5.1)

Executada e validada em `2026-12-10` (**9 arquivos, 120 testes passando em 1,99 s**):

| Arquivo de Teste                    | Qtd | Escopo Coberto                                                                      |
| :---------------------------------- | :-: | :---------------------------------------------------------------------------------- |
| `src/lib/terminal/commands.test.ts` | 20  | Todos os comandos, aliases, Levenshtein, ações, segurança somente leitura           |
| `src/lib/github.test.ts`            | 18  | Normalização, URLs válidas, fork/homepage, cache 1 h, `force: true`, 429/rede/stale |
| `src/lib/windows/reducer.test.ts`   | 18  | Abrir, focar, minimizar, restaurar, maximizar, fechar, ordem estável `windowLayout` |
| `src/lib/cube/rotation.test.ts`     | 16  | Drag, clamp de pitch, inércia exponencial, auto-rotação, `frontFacePosition`        |
| `src/lib/cube/layout.test.ts`       | 13  | Exatamente 56 blocos, determinismo, 1 acento por face, mapeamento de normais        |
| `src/lib/palette/palette.test.ts`   | 11  | Itens da Command Palette, busca normalizada sem acentos e atalhos                   |
| `src/data/content.test.ts`          | 10  | Integridade dos dados (datas Suzano/Ciência de Dados, links, projetos, tecnologias) |
| `src/i18n/i18n.test.ts`             |  8  | Paridade absoluta de chaves `pt-BR` ↔ `en`, interpolação `{var}`, fallback          |
| `src/lib/sound.test.ts`             |  6  | Defaults (volume 10%), persistência `the-cube.audio.v3`, clamp de volume, estado    |
