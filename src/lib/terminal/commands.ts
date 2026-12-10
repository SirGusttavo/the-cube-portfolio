import { courses, education, experience, spokenLanguages } from "@/data/experience";
import { profile } from "@/data/profile";
import { PROJECT_IDS, findProject, projects } from "@/data/projects";
import { techCategoryOrder, technologies } from "@/data/technologies";
import {
  LOCALES,
  isLocale,
  translate,
  type Locale,
  type TKey,
  type Translate,
} from "@/i18n";
import { APP_IDS } from "@/lib/windows/reducer";
import type { AppId, Project, ProjectId, ProjectViewTab } from "@/types/content";

/**
 * Interpretador do terminal (camada BUILD).
 * Tabela estritamente fechada de comandos de leitura e navegação controlada:
 * sem eval, sem execução de shell, sem rede arbitrária.
 */
export const COMMAND_NAMES = [
  "help",
  "whoami",
  "about",
  "projects",
  "project",
  "architecture",
  "demo",
  "source",
  "stack",
  "skills",
  "experience",
  "education",
  "timeline",
  "achievements",
  "impact",
  "compare",
  "resume",
  "find",
  "contact",
  "github",
  "recruiter",
  "intro",
  "tutorial",
  "history",
  "date",
  "open",
  "lang",
  "clear",
] as const;

export type CommandName = (typeof COMMAND_NAMES)[number];

/** Comandos surpresa seguros (Easter eggs). Não obrigatórios para nenhuma informação essencial. */
const EASTER_EGG_COMMANDS = ["cube", "motto", "status"] as const;
type EasterEggCommand = (typeof EASTER_EGG_COMMANDS)[number];

export type TerminalAction =
  | { type: "open"; app: AppId }
  | { type: "openProject"; project: ProjectId; tab?: ProjectViewTab }
  | { type: "clear" }
  | { type: "locale"; locale: Locale }
  | { type: "tutorial" }
  | { type: "resume" }
  | { type: "recruiter" }
  | { type: "intro" };

export interface CommandResult {
  lines: string[];
  error?: boolean;
  action?: TerminalAction;
  suggestions?: string[];
}

export interface CommandContext {
  t: Translate;
  locale: Locale;
  now: Date;
  history?: readonly string[];
}

const LOCALE_ALIASES: Record<string, Locale> = {
  pt: "pt-BR",
  "pt-br": "pt-BR",
  ptbr: "pt-BR",
  en: "en",
  "en-us": "en",
};

const QUERY_COMMANDS: readonly CommandName[] = [
  "whoami",
  "about",
  "projects",
  "project",
  "architecture",
  "demo",
  "source",
  "stack",
  "skills",
  "experience",
  "education",
  "timeline",
  "achievements",
  "impact",
  "compare",
  "resume",
  "find",
  "contact",
  "github",
];

const SYSTEM_COMMANDS: readonly CommandName[] = [
  "open",
  "recruiter",
  "intro",
  "tutorial",
  "lang",
  "history",
  "date",
  "clear",
  "help",
];

function parseLocale(arg: string): Locale | null {
  const key = arg.toLowerCase();
  return LOCALE_ALIASES[key] ?? (isLocale(arg) ? arg : null);
}

const isCommand = (name: string): name is CommandName =>
  (COMMAND_NAMES as readonly string[]).includes(name);

const isEasterEgg = (name: string): name is EasterEggCommand =>
  (EASTER_EGG_COMMANDS as readonly string[]).includes(name);

const isApp = (name: string): name is AppId =>
  (APP_IDS as readonly string[]).includes(name);

/** Distância de Levenshtein simples para sugerir comandos próximos em caso de erro de digitação. */
function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function suggestCommand(raw: string): CommandName | null {
  if (raw.length < 2 || raw.length > 16) return null;
  let best: CommandName | null = null;
  let bestDist = 3; // aceita até 2 edições
  for (const cmd of COMMAND_NAMES) {
    const d = editDistance(raw, cmd);
    if (d < bestDist) {
      bestDist = d;
      best = cmd;
    }
  }
  return best;
}

function formatProjectDetail(project: Project, t: Translate): string[] {
  const base = `projects.${project.textKey}` as const;
  const lines = [
    `▸ ${project.name} [${t(`projects.statuses.${project.status}`)}] · ${t(`projects.kinds.${project.kind}`)}`,
    `  ${t(`${base}.tagline` as TKey)}`,
    "",
    `${t("projects.labels.overview")}: ${t(`${base}.summary` as TKey)}`,
    `${t("projects.labels.problem")}: ${t(`${base}.problem` as TKey)}`,
    `${t("projects.labels.solution")}: ${t(`${base}.solution` as TKey)}`,
    `${t("projects.labels.participation")}: ${t(`${base}.participation` as TKey)}`,
    `${t("projects.labels.results")}: ${t(`${base}.results` as TKey)}`,
    `${t("projects.labels.technologies")}: ${project.technologies.join(", ")}`,
    `${t("projects.labels.repo")}: ${project.repository}`,
  ];

  if (project.modules) {
    lines.push("", `▸ ${t("projects.labels.modules")} (${project.modules.length}):`);
    for (const m of project.modules) {
      lines.push(`  • ${m.name} — ${t(`projects.flow.modules.${m.id}.result` as TKey)}`);
    }
  }
  return lines;
}

function searchPortfolio(term: string, t: Translate, locale: Locale): string[] {
  const norm = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const needle = norm(term);

  const hits: string[] = [];

  for (const p of projects) {
    const base = `projects.${p.textKey}` as const;
    const blob = [
      p.name,
      t(`${base}.tagline` as TKey),
      t(`${base}.summary` as TKey),
      t(`${base}.results` as TKey),
      ...p.technologies,
      ...(p.modules?.map((m) => m.name) ?? []),
    ].join(" ");
    if (norm(blob).includes(needle)) {
      hits.push(
        `[project] ${p.name} — ${t(`${base}.tagline` as TKey)} (project ${p.id})`,
      );
    }
  }

  for (const tech of technologies) {
    const ctxLabel = t(`tech.contexts.${tech.context}`);
    if (norm(`${tech.name} ${tech.category} ${ctxLabel}`).includes(needle)) {
      hits.push(`[stack] ${tech.name} · ${ctxLabel}`);
    }
  }

  for (const c of courses) {
    const label = `${locale === "pt-BR" ? c.name : c.nameEn} – ${c.provider} (${c.hours}h)`;
    if (norm(label).includes(needle)) hits.push(`[course] ${label}`);
  }

  for (const e of education) {
    const label = `${t(`experience.${e.textKey}`)} — ${e.institution} (${e.period})`;
    if (norm(label).includes(needle)) hits.push(`[education] ${label}`);
  }

  const expText = `${experience[0].organization} ${t("experience.current.role")} ${t("experience.current.b1")} ${t("experience.current.b2")}`;
  if (norm(expText).includes(needle)) {
    hits.push(
      `[experience] ${experience[0].organization} — ${t("experience.current.role")} (${t("experience.current.period")})`,
    );
  }

  return hits;
}

function runEasterEgg(name: EasterEggCommand, ctx: CommandContext): CommandResult {
  const isPt = ctx.locale === "pt-BR";
  switch (name) {
    case "cube":
      return {
        lines: [
          "      +----------+",
          "     /  THE     /|",
          "    /   CUBE   / |   4x4x4 modular · 56 blocos visíveis",
          "   +----------+  |   miolo 2x2x2 oco · núcleo laranja pulsante",
          "   |  01  []  |  +",
          "   |  EXPLORE | /    " + profile.tagline,
          "   +----------+",
        ],
        suggestions: ["project the-cube", "motto", "status"],
      };
    case "motto":
      return {
        lines: isPt
          ? [
              "▸ EXPLORE. DISCOVER. BUILD.",
              "  CUBO       → EXPLORE  (navegação espacial pelas 6 áreas)",
              "  INFO CARDS → DISCOVER (destaques, conquistas e métricas rápidas)",
              "  TERMINAL   → BUILD    (consulta direta, comparações e comandos)",
              "  TASKBAR    → MANAGE   (janelas ativas, idioma, som e guia)",
            ]
          : [
              "▸ EXPLORE. DISCOVER. BUILD.",
              "  CUBE       → EXPLORE  (spatial navigation across 6 areas)",
              "  INFO CARDS → DISCOVER (quick highlights, awards & metrics)",
              "  TERMINAL   → BUILD    (direct queries, comparisons & commands)",
              "  TASKBAR    → MANAGE   (active windows, locale, sound & guide)",
            ],
        suggestions: ["projects", "compare flow synapse", "impact"],
      };
    case "status":
      return {
        lines: isPt
          ? [
              "▸ The Cube // telemetria do portfólio",
              `  proprietário : ${profile.name} (${profile.location})`,
              `  foco atual   : Ciência de Dados (Jun/2028) + SYNAPSE (Stage 6.4)`,
              `  projetos     : ${projects.length} catalogados (${projects.filter((p) => p.tier === "featured").length} em destaque)`,
              `  comandos CLI : ${COMMAND_NAMES.length} seguros (somente leitura)`,
              `  status       : ${ctx.t("experience.availability")}`,
            ]
          : [
              "▸ The Cube // portfolio telemetry",
              `  owner        : ${profile.name} (${profile.location})`,
              `  current focus: Data Science (Jun 2028) + SYNAPSE (Stage 6.4)`,
              `  projects     : ${projects.length} cataloged (${projects.filter((p) => p.tier === "featured").length} featured)`,
              `  CLI commands : ${COMMAND_NAMES.length} safe (read-only)`,
              `  status       : ${ctx.t("experience.availability")}`,
            ],
        suggestions: ["project synapse", "resume", "contact"],
      };
  }
}

export function runCommand(input: string, ctx: CommandContext): CommandResult {
  const [rawName = "", ...args] = input.trim().split(/\s+/);
  if (rawName === "") return { lines: [] };
  const name = rawName.toLowerCase();
  const { t } = ctx;

  if (isEasterEgg(name)) return runEasterEgg(name, ctx);

  if (!isCommand(name)) {
    const close = suggestCommand(name);
    if (close) {
      return {
        lines: [t("terminal.didYouMean", { cmd: rawName, suggestion: close })],
        error: true,
        suggestions: [close, "help", "projects"],
      };
    }
    return {
      lines: [t("terminal.unknown", { cmd: rawName })],
      error: true,
      suggestions: ["help", "projects", "whoami"],
    };
  }

  switch (name) {
    case "help":
      return {
        lines: [
          `▸ ${t("terminal.helpHeader")}`,
          "",
          t("terminal.helpExplore"),
          ...QUERY_COMMANDS.map((c) => `  ${c.padEnd(13)} ${t(`terminal.cmd.${c}`)}`),
          "",
          t("terminal.helpNavigate"),
          ...SYSTEM_COMMANDS.map((c) => `  ${c.padEnd(13)} ${t(`terminal.cmd.${c}`)}`),
          "",
          t("terminal.helpShortcuts"),
        ],
        suggestions: ["projects", "project synapse", "compare flow synapse", "impact"],
      };

    case "whoami":
      return {
        lines: [
          `▸ ${profile.name} — ${t("header.role")}`,
          `${profile.location} · ${t("experience.availability")}`,
          profile.tagline,
          "",
          t("about.p1"),
        ],
        suggestions: ["timeline", "projects", "skills", "resume"],
      };

    case "about":
      return {
        lines: [
          `▸ ${profile.name} (${profile.location})`,
          t("about.p1"),
          t("about.p2"),
          t("about.p3"),
          "",
          `${t("about.focusTitle")}: ${t("about.focusAreas")}`,
        ],
        suggestions: ["experience", "education", "timeline"],
      };

    case "projects":
      return {
        lines: projects.flatMap((p) => [
          `▸ ${p.name} (${p.id}) [${t(`projects.statuses.${p.status}`)}] — ${t(`projects.${p.textKey}.tagline` as TKey)}`,
          `  ${p.repository}`,
        ]),
        suggestions: [
          "project flow",
          "project synapse",
          "project visconf",
          "compare flow synapse",
        ],
      };

    case "project": {
      const target = args[0];
      if (!target) {
        return {
          lines: [t("terminal.usageProject")],
          error: true,
          suggestions: [
            "project flow",
            "project synapse",
            "project visconf",
            "project the-cube",
          ],
        };
      }
      const proj = findProject(target);
      if (!proj) {
        return {
          lines: [t("terminal.noSuchProject", { project: target })],
          error: true,
          suggestions: ["projects", "project flow", "project synapse"],
        };
      }
      return {
        lines: formatProjectDetail(proj, t),
        suggestions: [`architecture ${proj.id}`, `source ${proj.id}`, `open ${proj.id}`],
      };
    }

    case "architecture": {
      const target = args[0];
      if (!target) {
        return {
          lines: [t("terminal.usageArchitecture")],
          error: true,
          suggestions: [
            "architecture flow",
            "architecture visconf",
            "architecture synapse",
            "architecture the-cube",
          ],
        };
      }
      const proj = findProject(target);
      if (!proj) {
        return {
          lines: [t("terminal.noSuchProject", { project: target })],
          error: true,
          suggestions: ["architecture flow", "architecture synapse", "projects"],
        };
      }
      return {
        lines: [
          `▸ ${proj.name} — ${t("projects.architecture.title")}`,
          `  ${t(`projects.${proj.textKey}.solution` as TKey)}`,
          t("terminal.opening", {
            target: `${proj.name} (${t("projects.subtabs.architecture")})`,
          }),
        ],
        action: {
          type: "openProject",
          project: proj.id,
          tab: proj.architectureAvailable ? "architecture" : "overview",
        },
        suggestions: [`demo ${proj.id}`, `source ${proj.id}`, "projects"],
      };
    }

    case "demo": {
      const target = args[0];
      if (!target) {
        return {
          lines: [t("terminal.usageDemo")],
          error: true,
          suggestions: ["demo the-cube", "demo flow", "demo visconf", "demo synapse"],
        };
      }
      const proj = findProject(target);
      if (!proj) {
        return {
          lines: [t("terminal.noSuchProject", { project: target })],
          error: true,
          suggestions: ["demo the-cube", "demo flow", "projects"],
        };
      }
      const lines = proj.demoUrl
        ? [
            `▸ ${proj.name} — Live Demo`,
            `  ${proj.demoUrl}`,
            t("terminal.opening", { target: `${proj.name} (Live Demo)` }),
          ]
        : [`▸ ${proj.name}`, t("terminal.noLiveDemo", { project: proj.name })];
      return {
        lines,
        action: {
          type: "openProject",
          project: proj.id,
          tab: proj.demo || proj.demoUrl ? "demo" : "overview",
        },
        suggestions: [`architecture ${proj.id}`, `source ${proj.id}`, "projects"],
      };
    }

    case "source": {
      const target = args[0];
      if (!target) {
        return {
          lines: [t("terminal.usageSource")],
          error: true,
          suggestions: [
            "source synapse",
            "source flow",
            "source the-cube",
            "source visconf",
          ],
        };
      }
      const proj = findProject(target);
      if (!proj) {
        return {
          lines: [t("terminal.noSuchProject", { project: target })],
          error: true,
          suggestions: ["source synapse", "source flow", "github"],
        };
      }
      return {
        lines: [
          `▸ ${proj.name} — ${t("projects.subtabs.source")}`,
          `  Repo: ${proj.repository}`,
          ...(proj.demoUrl ? [`  Live: ${proj.demoUrl}`] : []),
          t("terminal.opening", {
            target: `${proj.name} (${t("projects.subtabs.source")})`,
          }),
        ],
        action: { type: "openProject", project: proj.id, tab: "source" },
        suggestions: [`architecture ${proj.id}`, `project ${proj.id}`, "github"],
      };
    }

    case "stack":
      return {
        lines: techCategoryOrder.map((c) => {
          const items = technologies
            .filter((x) => x.category === c)
            .map((x) => {
              const lvl = x.levelNote ? ` (${t("tech.levelBasic")})` : "";
              return `${x.name}${lvl}`;
            });
          return `▸ ${t(`tech.categories.${c}`)}: ${items.join(", ")}`;
        }),
        suggestions: ["skills", "find python", "open tech"],
      };

    case "skills": {
      const prof = technologies
        .filter((x) => x.context === "professional")
        .map((x) => (x.levelNote ? `${x.name} (${t("tech.levelBasic")})` : x.name))
        .join(", ");
      const proj = technologies
        .filter((x) => x.context === "project")
        .map((x) => x.name)
        .join(", ");
      const study = technologies
        .filter((x) => x.context === "study")
        .map((x) => (x.levelNote ? `${x.name} (${t("tech.levelBasic")})` : x.name))
        .join(", ");
      return {
        lines: [
          `▸ ${t("tech.contexts.professional")}: ${prof}`,
          `▸ ${t("tech.contexts.project")}: ${proj}`,
          `▸ ${t("tech.contexts.study")}: ${study}`,
          "",
          `${t("experience.languages")}: ${spokenLanguages.map((l) => t(`experience.${l.textKey}`)).join(" · ")}`,
        ],
        suggestions: ["stack", "education", "impact"],
      };
    }

    case "experience":
      return {
        lines: [
          `▸ ${experience[0].organization} — ${t("experience.current.role")}`,
          `${experience[0].location} | ${t("experience.current.period")}`,
          "",
          `  • ${t("experience.current.b1")}`,
          `  • ${t("experience.current.b2")}`,
          `  • ${t("experience.current.b3")}`,
          `  • ${t("experience.current.b4")}`,
          `  • ${t("experience.current.b5")}`,
          "",
          `${t("experience.mainTech")}: ${experience[0].technologies.join(", ")}`,
        ],
        suggestions: ["impact", "achievements", "project flow", "resume"],
      };

    case "education":
      return {
        lines: [
          `▸ ${t("experience.education")}:`,
          ...education.map((e) => {
            const note =
              e.textKey === "cruzeiro"
                ? t("experience.cruzeiroNote")
                : t("experience.etecNote");
            return `  • ${t(`experience.${e.textKey}`)} — ${e.institution} (${note})`;
          }),
          "",
          `▸ ${t("experience.courses")}:`,
          ...courses.map(
            (c) =>
              `  • ${ctx.locale === "pt-BR" ? c.name : c.nameEn} – ${c.provider} (${c.hours}h)`,
          ),
        ],
        suggestions: ["timeline", "skills", "resume"],
      };

    case "timeline": {
      const isPt = ctx.locale === "pt-BR";
      return {
        lines: isPt
          ? [
              "▸ Linha do tempo",
              "  2022 – 2024       | ETEC Presidente Vargas — Técnico em Automação Industrial",
              "  Jun/2025          | Suzano S.A. — Início como Aprendiz de Engenharia de Processos",
              "  2025 – Set/2026   | FLOW — 6 automações Python integrando SAP, SSRS, Selenium e Excel",
              "  2025 – 2026       | VISCONF (com João) — 5º lugar no Summit PRO+ Suzano Mogi (-95%)",
              "  2026 – Jun/2028   | Universidade Cruzeiro do Sul — Tecnologia em Ciência de Dados",
              "  2026 (Atual)      | The Cube (Portfólio 3D) & SYNAPSE (Stage 6.4: Autonomous AI Workspace)",
            ]
          : [
              "▸ Timeline",
              "  2022 – 2024       | ETEC Presidente Vargas — Industrial Automation Technician",
              "  Jun 2025          | Suzano S.A. — Joined as Process Engineering Apprentice",
              "  2025 – Sep 2026   | FLOW — 6 Python automations integrating SAP, SSRS, Selenium & Excel",
              "  2025 – 2026       | VISCONF (with João) — 5th place at Suzano Summit PRO+ Mogi (-95%)",
              "  2026 – Jun 2028   | Universidade Cruzeiro do Sul — Technologist Degree in Data Science",
              "  2026 (Active)     | The Cube (3D Portfolio) & SYNAPSE (Stage 6.4: Autonomous AI Workspace)",
            ],
        suggestions: ["achievements", "project synapse", "resume"],
      };
    }

    case "achievements":
      return {
        lines: [
          `★ ${t("discovery.achievements.title")} — ${t("discovery.achievements.badge")}`,
          `  ${t("projects.visconf.results")}`,
          `  ${t("projects.flow.modules.visconf.note1")}`,
          "",
          `★ Techlyst — ${t("projects.flow.modules.techlyst.result")}`,
          `  ${t("projects.flow.modules.techlyst.note1")}`,
        ],
        suggestions: ["project visconf", "impact", "open visconf"],
      };

    case "impact": {
      const flow = projects.find((p) => p.id === "flow")!;
      return {
        lines: [
          `▸ ${t("projects.flow.resultsNote")}`,
          "",
          ...(flow.modules ?? []).flatMap((m) => [
            `★ ${m.name} — ${t(`projects.flow.modules.${m.id}.process` as TKey)}`,
            `  ${t("projects.labels.before")}: ${t(`projects.flow.modules.${m.id}.before` as TKey)} → ${t("projects.labels.after")}: ${t(`projects.flow.modules.${m.id}.after` as TKey)}`,
            `  ${t("projects.labels.conditions")}: ${t(`projects.flow.modules.${m.id}.conditions` as TKey)}`,
          ]),
        ],
        suggestions: ["project flow", "project visconf", "resume"],
      };
    }

    case "compare": {
      const [rawA, rawB] = args;
      if (!rawA || !rawB) {
        return {
          lines: [t("terminal.usageCompare")],
          error: true,
          suggestions: [
            "compare flow synapse",
            "compare visconf flow",
            "compare synapse the-cube",
          ],
        };
      }
      const a = findProject(rawA);
      const b = findProject(rawB);
      if (!a || !b) {
        return {
          lines: [t("terminal.noSuchProject", { project: !a ? rawA : rawB })],
          error: true,
          suggestions: ["compare flow synapse", "projects"],
        };
      }
      return {
        lines: [
          `▸ ${t("terminal.compareHeader", { a: a.name, b: b.name })}`,
          "",
          `[${a.name}] (${t(`projects.statuses.${a.status}`)})`,
          `  ${t(`projects.${a.textKey}.tagline` as TKey)}`,
          `  Stack: ${a.technologies.join(", ")}`,
          `  ${t("projects.labels.results")}: ${t(`projects.${a.textKey}.results` as TKey)}`,
          "",
          `[${b.name}] (${t(`projects.statuses.${b.status}`)})`,
          `  ${t(`projects.${b.textKey}.tagline` as TKey)}`,
          `  Stack: ${b.technologies.join(", ")}`,
          `  ${t("projects.labels.results")}: ${t(`projects.${b.textKey}.results` as TKey)}`,
        ],
        suggestions: [`project ${a.id}`, `project ${b.id}`, `open ${b.id}`],
      };
    }

    case "resume":
      return {
        lines: [
          `▸ ${t("terminal.resumeHeader")}`,
          `  PT-BR: /resume/gustavo-morais-pt-BR.pdf`,
          `  EN:    /resume/gustavo-morais-en.pdf`,
          t("terminal.resumeOpening"),
          "",
          t("experience.availability"),
        ],
        action: { type: "resume" },
        suggestions: ["recruiter", "contact", "whoami"],
      };

    case "find": {
      const term = args.join(" ").trim();
      if (!term) {
        return {
          lines: [t("terminal.usageFind")],
          error: true,
          suggestions: ["find sap", "find sqlite", "find summit"],
        };
      }
      const hits = searchPortfolio(term, t, ctx.locale);
      if (hits.length === 0) {
        return {
          lines: [t("terminal.findEmpty", { term })],
          suggestions: ["projects", "stack", "help"],
        };
      }
      return {
        lines: [`▸ ${t("terminal.findHeader", { term, count: hits.length })}`, ...hits],
        suggestions: ["projects", "stack"],
      };
    }

    case "contact":
      return {
        lines: [
          `▸ ${t("contact.title")}`,
          `  ${t("contact.email")}: ${profile.email}`,
          `  ${t("contact.phone")}: ${profile.phone}`,
          `  ${t("contact.location")}: ${profile.location}`,
          `  ${t("contact.linkedin")}: ${profile.linkedin}`,
          `  ${t("contact.github")}: ${profile.github}`,
        ],
        suggestions: ["resume", "github", "open contact"],
      };

    case "github": {
      const flow = projects.find((p) => p.id === "flow")!;
      const synapse = projects.find((p) => p.id === "synapse")!;
      const cube = projects.find((p) => p.id === "the-cube")!;
      return {
        lines: [
          `▸ GitHub`,
          `  Profile  : ${profile.github}`,
          `  FLOW     : ${flow.repository}`,
          `  SYNAPSE  : ${synapse.repository}`,
          `  The Cube : ${cube.repository}`,
        ],
        suggestions: ["source synapse", "source flow", "source the-cube"],
      };
    }

    case "recruiter":
      return {
        lines: [t("terminal.recruiterOpening")],
        action: { type: "recruiter" },
        suggestions: ["resume", "projects", "impact"],
      };

    case "intro":
      return {
        lines: [t("terminal.introReplaying")],
        action: { type: "intro" },
        suggestions: ["whoami", "projects", "architecture the-cube"],
      };

    case "tutorial":
      return {
        lines: [t("terminal.tutorialOpening")],
        action: { type: "tutorial" },
      };

    case "history": {
      const items = ctx.history ?? [];
      if (items.length === 0) return { lines: [t("terminal.historyEmpty")] };
      return {
        lines: items.map((cmd, idx) => `  ${String(idx + 1).padStart(2, " ")}  ${cmd}`),
      };
    }

    case "date":
      return {
        lines: [
          new Intl.DateTimeFormat(ctx.locale, {
            dateStyle: "full",
            timeStyle: "medium",
          }).format(ctx.now),
        ],
      };

    case "clear":
      return { lines: [], action: { type: "clear" } };

    case "open": {
      const target = args[0]?.toLowerCase();
      if (!target) {
        return {
          lines: [t("terminal.usageOpen")],
          error: true,
          suggestions: ["open projects", "open synapse", "open experience"],
        };
      }
      if (isApp(target)) {
        return {
          lines: [t("terminal.opening", { target: t(`apps.${target}`) })],
          action: { type: "open", app: target },
        };
      }
      const proj = findProject(target);
      if (proj) {
        return {
          lines: [t("terminal.opening", { target: proj.name })],
          action: { type: "openProject", project: proj.id },
        };
      }
      return {
        lines: [t("terminal.noSuchApp", { app: args[0] }), t("terminal.usageOpen")],
        error: true,
        suggestions: ["open projects", "open synapse", "open flow"],
      };
    }

    case "lang": {
      const next = args[0] ? parseLocale(args[0]) : null;
      if (!next) {
        return {
          lines: [t("terminal.usageLang")],
          error: true,
          suggestions: ["lang pt-BR", "lang en"],
        };
      }
      const language = translate(next, `language.${next}` as TKey);
      return {
        lines: [translate(next, "terminal.langChanged", { language })],
        action: { type: "locale", locale: next },
      };
    }
  }
}

/** Candidatos de autocompletar (linhas completas). */
export function completeCommand(input: string): string[] {
  const trimmed = input.trimStart();
  const parts = trimmed.split(/\s+/);
  const trailingSpace = /\s$/.test(trimmed);

  if (parts.length === 1 && !trailingSpace) {
    const first = parts[0].toLowerCase();
    return COMMAND_NAMES.filter((c) => c.startsWith(first));
  }

  const cmd = parts[0].toLowerCase();
  const second = (parts[1] ?? "").toLowerCase();

  if (cmd === "open" && (parts.length === 1 || (parts.length === 2 && !trailingSpace))) {
    const targets = [...APP_IDS, ...PROJECT_IDS.filter((p) => p !== "python-course")];
    return targets.filter((a) => a.startsWith(second)).map((a) => `open ${a}`);
  }

  if (
    (cmd === "project" || cmd === "architecture" || cmd === "demo" || cmd === "source") &&
    (parts.length === 1 || (parts.length === 2 && !trailingSpace))
  ) {
    return PROJECT_IDS.filter((p) => p.startsWith(second)).map((p) => `${cmd} ${p}`);
  }

  if (cmd === "compare") {
    if (parts.length === 1 || (parts.length === 2 && !trailingSpace)) {
      return PROJECT_IDS.filter((p) => p.startsWith(second)).map((p) => `compare ${p}`);
    }
    const third = (parts[2] ?? "").toLowerCase();
    if (parts.length === 2 || (parts.length === 3 && !trailingSpace)) {
      return PROJECT_IDS.filter((p) => p !== second && p.startsWith(third)).map(
        (p) => `compare ${second} ${p}`,
      );
    }
  }

  if (cmd === "lang" && (parts.length === 1 || (parts.length === 2 && !trailingSpace))) {
    return LOCALES.filter((l) => l.toLowerCase().startsWith(second)).map(
      (l) => `lang ${l}`,
    );
  }

  return [];
}
