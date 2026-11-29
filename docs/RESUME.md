# Geração e Atualização dos Currículos em PDF

O THE CUBE distribui dois currículos em PDF prontos para leitura, impressão e sistemas ATS:

- `public/resume/gustavo-morais-pt-BR.pdf` (reprodução fiel ao currículo original de referência);
- `public/resume/gustavo-morais-en.pdf` (versão em inglês com terminologia internacional de tecnologia, preservando o mesmo layout visual).

---

## 1. Arquitetura do Gerador (`scripts/build_resume.mjs`)

### Fontes de dados (sem duplicação de contato, experiência ou cursos)

- `src/data/profile.json`: nome, telefone, e-mail, cidade, LinkedIn e GitHub.
- `src/data/experience.ts`: organização, localização, tecnologias da Suzano e lista de cursos extracurriculares (PT-BR e EN).
- `src/data/resume.ts` (`buildResumeContent`): monta os textos de apresentação nos dois idiomas (`pt-BR` e `en`) consumindo diretamente `experience.ts`.

### Por que HTML/CSS + Chromium Headless em vez de `scripts/build_resume.py` (ReportLab)?

1. **Fidelidade visual ao original**: o currículo original utiliza tipografia **Calibri** (instalada nativamente no Windows), cabeçalho centralizado, links azuis sublinhados (`#0563C1`), `RESUMO PROFISSIONAL` sem linha divisória e linhas `0.9pt` nas demais seções. Com CSS `@page` + Chromium `--print-to-pdf`, a correspondência de proporções, pesos e quebras de página entre o original e os PDFs gerados é praticamente 1:1.
2. **Texto selecionável + links clicáveis**: o PDF gerado é 100% vetorial (~115–117 KB), pesquisável e mantém hyperlinks ativos para LinkedIn, GitHub e `mailto:`.
3. **Zero dependências externas de runtime**: elimina a exigência de instalar `reportlab` no Python e o subprocesso Python → Node (`export_data.mjs`), usando diretamente Node.js + Chrome/Edge já presentes no sistema.

> O script legado `scripts/build_resume.py` foi mantido no repositório apenas como histórico até eventual limpeza autorizada, mas `npm run resume` executa exclusivamente `scripts/build_resume.mjs`.

---

## 2. Como Atualizar e Regerar os PDFs

1. Para alterar telefone, e-mail, cidade ou links: edite `src/data/profile.json`.
2. Para alterar cursos ou tecnologias da Suzano: edite `src/data/experience.ts`.
3. Para alterar descrições, projetos ou habilidades do currículo: edite `src/data/resume.ts` nos blocos `"pt-BR"` e `"en"`.
4. Execute na raiz do projeto:

```bash
npm run resume
```

Se o Chrome ou Edge estiver em um caminho personalizado, defina a variável de ambiente `CHROME_PATH` antes de executar o comando.

---

## 3. Pontos de Download no THE CUBE

Os arquivos em `public/resume/` são referenciados de forma centralizada por `RESUME_FILES` em `src/components/panels/ExperienceApp.tsx` e acessíveis em cinco pontos:

1. **Cabeçalho (`Header.tsx`)** — botão rápido `CV` (download imediato no idioma ativo, desktop e mobile);
2. **Janela Experiência (`ExperienceApp.tsx`)** — botões de download PT-BR e EN;
3. **Info Card `IMPACT` (`DiscoveryDeck.tsx`)** — acesso rápido aos dois PDFs;
4. **Terminal (`commands.ts`, comando `resume`)** — links clicáveis diretos;
5. **Central de Comandos (`Ctrl/⌘+K`, item `resume`)** — abre o PDF no idioma ativo.
