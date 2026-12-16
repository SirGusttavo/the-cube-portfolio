#!/usr/bin/env node
/**
 * Gera os currículos em PDF (PT-BR e EN) com fidelidade visual ao documento original.
 *
 * Fontes de dados (única fonte de verdade):
 *   - src/data/profile.json   (nome, telefone, e-mail, links, cidade)
 *   - src/data/resume.ts      (textos PT-BR fiéis ao original e tradução profissional EN)
 *
 * Renderização:
 *   HTML/CSS tipograficamente fiel (Calibri / Segoe UI / Arial, A4, margens exatas)
 *   convertido para PDF vetorial selecionável e com links clicáveis via Chromium headless
 *   (Chrome ou Edge já presentes no sistema — zero dependência externa de runtime).
 *
 * Uso: node scripts/build_resume.mjs
 * Saída: public/resume/gustavo-morais-{pt-BR,en}.pdf
 */

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const OUT_DIR = join(ROOT, "public", "resume");
const LOCALES = ["pt-BR", "en"];

const BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

function findBrowser() {
  for (const candidate of BROWSER_CANDIDATES) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error(
    "Nenhum navegador Chromium (Chrome/Edge) encontrado. Defina CHROME_PATH para gerar os PDFs.",
  );
}

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function renderHtml(locale, profile, content) {
  const projectsHtml = content.projects
    .map(
      (proj) => `
      <article class="project">
        <h3>${esc(proj.title)}</h3>
        <p class="project-intro">${esc(proj.intro)}</p>
        <ul>
          ${proj.bullets.map((b) => `<li>${b}</li>`).join("\n")}
        </ul>
        <p class="tech-line"><strong>${esc(content.techLabel)}</strong> ${esc(proj.technologies)}</p>
      </article>`,
    )
    .join("\n");

  const educationHtml = content.education
    .map(
      (ed) =>
        `<p class="edu-row"><strong>${esc(ed.degree)}</strong> — ${esc(ed.detail)}</p>`,
    )
    .join("\n");

  const coursesHtml = content.courses.map((c) => `<li>${esc(c)}</li>`).join("\n");

  const skillsHtml = content.skills
    .map(
      (row) =>
        `<p class="skill-row"><strong>${esc(row.label)}</strong> ${esc(row.items)}</p>`,
    )
    .join("\n");

  const languagesHtml = content.languages
    .map((l) => `<strong>${esc(l.name)}</strong> ${esc(l.level)}`)
    .join('<span class="sep">&nbsp;&nbsp;|&nbsp;&nbsp;</span>');

  return `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  <title>${esc(content.docTitle)}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 13mm 15.5mm 13mm 15.5mm;
    }
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      color: #111111;
      background: #ffffff;
      font-family: "Calibri", "Carlito", "Segoe UI", Arial, sans-serif;
      font-size: 9.5pt;
      line-height: 1.32;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    header {
      text-align: center;
      margin-bottom: 10pt;
    }
    header h1 {
      margin: 0 0 2pt 0;
      font-size: 22pt;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #000000;
      line-height: 1.1;
    }
    .headline {
      margin: 0 0 3.5pt 0;
      font-size: 11.4pt;
      font-weight: 700;
      color: #333333;
      line-height: 1.25;
    }
    .contact-row {
      margin: 0 0 1.8pt 0;
      font-size: 9.2pt;
      color: #4f4f4f;
      line-height: 1.28;
    }
    .contact-row a {
      text-decoration: underline;
      text-underline-offset: 1.5pt;
    }
    .contact-row a.link-blue {
      color: #0563c1;
    }
    .contact-row a.link-dark {
      color: #333333;
    }
    .sep {
      color: #7a7a7a;
    }
    h2 {
      margin: 10pt 0 5.5pt 0;
      padding-bottom: 2pt;
      font-size: 10.2pt;
      font-weight: 700;
      letter-spacing: 0.015em;
      color: #000000;
      border-bottom: 0.9pt solid #2f2f2f;
      page-break-after: avoid;
      break-after: avoid;
    }
    h2.no-rule {
      margin-top: 7pt;
      margin-bottom: 4.5pt;
      padding-bottom: 0;
      border-bottom: none;
    }
    p {
      margin: 0 0 3.5pt 0;
    }
    .summary {
      text-align: left;
      margin-bottom: 9pt;
    }
    .exp-header {
      margin: 0 0 1pt 0;
      font-size: 9.7pt;
      font-weight: 700;
      color: #000000;
    }
    .exp-meta {
      margin: 0 0 4.5pt 0;
      font-size: 9.3pt;
      font-style: italic;
      color: #262626;
    }
    ul {
      margin: 2.5pt 0 4.5pt 0;
      padding-left: 16pt;
    }
    li {
      margin: 0 0 2.2pt 0;
    }
    .tech-line {
      margin: 3.5pt 0 8pt 0;
      font-size: 9.4pt;
    }
    .project {
      margin-bottom: 7pt;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .project h3 {
      margin: 0 0 2pt 0;
      font-size: 9.8pt;
      font-weight: 700;
      color: #000000;
      page-break-after: avoid;
      break-after: avoid;
    }
    .project-intro {
      margin: 0 0 4pt 0;
      font-size: 9.3pt;
      font-style: italic;
      color: #3b3b3b;
      page-break-after: avoid;
      break-after: avoid;
    }
    .edu-row {
      margin: 0 0 4pt 0;
      font-size: 9.6pt;
    }
    .courses-list {
      margin: 2pt 0 6pt 0;
    }
    .courses-list li {
      margin-bottom: 2.4pt;
    }
    .skill-row {
      margin: 0 0 3.5pt 0;
      font-size: 9.5pt;
    }
    .languages {
      margin: 4pt 0 14pt 0;
      font-size: 9.6pt;
    }
    footer {
      text-align: center;
      font-size: 8.8pt;
      font-style: italic;
      color: #595959;
      margin-top: 12pt;
    }
  </style>
</head>
<body>
  <header>
    <h1>${esc(profile.name.toUpperCase())}</h1>
    <p class="headline">${esc(content.headline)}</p>
    <p class="contact-row">
      LinkedIn: <a class="link-blue" href="${esc(profile.linkedin)}">${esc(profile.name)}</a>
      <span class="sep">&nbsp;&nbsp;|&nbsp;&nbsp;</span>
      GitHub: <a class="link-dark" href="${esc(profile.github)}">${esc(profile.githubHandle)}</a>
      <span class="sep">&nbsp;&nbsp;|&nbsp;&nbsp;</span>
      ${esc(content.portfolioLabel)}: <a class="link-blue" href="${esc(profile.portfolio)}">${esc(content.portfolioName)}</a>
    </p>
    <p class="contact-row">
      ${esc(profile.phone)}
      <span class="sep">&nbsp;&nbsp;|&nbsp;&nbsp;</span>
      <a class="link-blue" href="mailto:${esc(profile.email)}?subject=Oportunidade%20Profissional">${esc(profile.email)}</a>
      <span class="sep">&nbsp;&nbsp;|&nbsp;&nbsp;</span>
      ${esc(profile.location)}
    </p>
  </header>

  <section>
    <h2 class="no-rule">${esc(content.sections.summary)}</h2>
    <p class="summary">${esc(content.summary)}</p>
  </section>

  <section>
    <h2>${esc(content.sections.experience)}</h2>
    <p class="exp-header">${esc(content.experience.header)}</p>
    <p class="exp-meta">${esc(content.experience.meta)}</p>
    <ul>
      ${content.experience.bullets.map((b) => `<li>${esc(b)}</li>`).join("\n")}
    </ul>
    <p class="tech-line"><strong>${esc(content.experience.techLabel)}</strong> ${esc(content.experience.techList)}</p>
  </section>

  <section>
    <h2>${esc(content.sections.projects)}</h2>
    ${projectsHtml}
  </section>

  <section>
    <h2>${esc(content.sections.education)}</h2>
    ${educationHtml}
  </section>

  <section>
    <h2>${esc(content.sections.courses)}</h2>
    <ul class="courses-list">
      ${coursesHtml}
    </ul>
  </section>

  <section>
    <h2>${esc(content.sections.skills)}</h2>
    ${skillsHtml}
  </section>

  <section>
    <h2>${esc(content.sections.languages)}</h2>
    <p class="languages">${languagesHtml}</p>
  </section>

  <footer>${esc(content.footer)}</footer>
</body>
</html>`;
}

async function main() {
  const browser = findBrowser();
  const profile = JSON.parse(
    readFileSync(join(ROOT, "src", "data", "profile.json"), "utf-8"),
  );
  const { experience, courses } = await import(
    pathToFileURL(join(ROOT, "src", "data", "experience.ts")).href
  );
  const { buildResumeContent } = await import(
    pathToFileURL(join(ROOT, "src", "data", "resume.ts")).href
  );
  const resumeContent = buildResumeContent(experience, courses);

  mkdirSync(OUT_DIR, { recursive: true });
  const workDir = mkdtempSync(join(tmpdir(), "the-cube-resume-"));

  try {
    for (const locale of LOCALES) {
      const htmlPath = join(workDir, `resume-${locale}.html`);
      const pdfPath = join(OUT_DIR, `gustavo-morais-${locale}.pdf`);
      writeFileSync(
        htmlPath,
        renderHtml(locale, profile, resumeContent[locale]),
        "utf-8",
      );

      execFileSync(
        browser,
        [
          "--headless=new",
          "--disable-gpu",
          "--no-sandbox",
          "--no-pdf-header-footer",
          `--print-to-pdf=${pdfPath}`,
          pathToFileURL(htmlPath).href,
        ],
        { stdio: "pipe" },
      );

      console.log(`gerado: public/resume/gustavo-morais-${locale}.pdf`);
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
