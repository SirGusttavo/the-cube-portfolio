import type { Project, ProjectId } from "@/types/content";

/**
 * Fonte única dos projetos curados do portfólio.
 * - Cada item mapeia explicitamente seu repositório no GitHub (`repoName`),
 *   url de demonstração verificada (`demoUrl` apenas quando publicada),
 *   disponibilidade de Architecture Explorer e tipo de demonstração.
 * - Textos descritivos, problema, solução, participação e resultados ficam em i18n.
 */
export const projects: readonly Project[] = [
  {
    id: "flow",
    textKey: "flow",
    name: "FLOW",
    kind: "professional",
    tier: "featured",
    status: "production",
    repository: "https://github.com/SirGusttavo/python_automation_process",
    repoName: "python_automation_process",
    deploymentStatus: "conceptual",
    architectureAvailable: true,
    demoType: "conceptual-simulation",
    demo: "flow-pipeline",
    technologies: [
      "Python",
      "Selenium",
      "SAP GUI Scripting",
      "pywin32 / COM",
      "pandas",
      "openpyxl",
      "xlwings",
      "Tkinter",
      "Excel",
      "PowerShell",
    ],
    modules: [
      { id: "pgr", name: "PGR Orchestrator", beforeMinutes: 2.5, afterMinutes: 0.25 },
      { id: "sap", name: "SAP Bridge", beforeMinutes: 90, afterMinutes: 15 },
      { id: "lot", name: "Lot Miner", beforeMinutes: 120, afterMinutes: 10 },
      { id: "prod", name: "Prod Forge", beforeMinutes: 10, afterMinutes: 2 },
      {
        id: "visconf",
        name: "VISCONF",
        beforeMinutes: 40,
        afterMinutes: 2,
        caseStudyId: "visconf",
      },
      { id: "techlyst", name: "Techlyst", throughputBadge: "180+ BOMs/h · 4 threads" },
    ],
  },
  {
    id: "visconf",
    textKey: "visconf",
    name: "VISCONF",
    kind: "professional",
    tier: "featured",
    status: "awarded",
    repository: "https://github.com/SirGusttavo/python_automation_process",
    repoName: "python_automation_process",
    deploymentStatus: "conceptual",
    architectureAvailable: true,
    demoType: "conceptual-simulation",
    demo: "visconf-bom",
    technologies: ["Python", "pandas", "openpyxl", "Excel", "VBA", "SAP GUI Scripting"],
  },
  {
    id: "synapse",
    textKey: "synapse",
    name: "SYNAPSE",
    kind: "active",
    tier: "featured",
    status: "active",
    repository: "https://github.com/SirGusttavo/synapse",
    repoName: "synapse",
    deploymentStatus: "local-cli",
    architectureAvailable: true,
    demoType: "architecture-explorer",
    demo: "synapse-arch",
    technologies: [
      "TypeScript",
      "Node.js",
      "node:sqlite",
      "MCP (STDIO)",
      "Ed25519 / HMAC",
      "Zod",
      "Commander",
      "Pino",
      "@google/genai",
      "Vitest",
      "Biome",
    ],
  },
  {
    id: "the-cube",
    textKey: "theCube",
    name: "The Cube",
    kind: "personal",
    tier: "featured",
    status: "live",
    repository: "https://github.com/SirGusttavo/the-cube-portfolio",
    repoName: "the-cube-portfolio",
    demoUrl: "https://the-cube-portfolio.vercel.app",
    deploymentStatus: "live",
    architectureAvailable: true,
    demoType: "hosted-web",
    demo: "cube-system",
    technologies: [
      "TypeScript",
      "React",
      "Next.js",
      "Three.js",
      "React Three Fiber",
      "Drei",
      "Tailwind CSS",
      "Vitest",
    ],
  },
  {
    id: "python-course",
    textKey: "pythonCourse",
    name: "Python Course",
    kind: "learning",
    tier: "complementary",
    status: "learning",
    repository: "https://github.com/SirGusttavo/python-course",
    repoName: "python-course",
    deploymentStatus: "local-cli",
    architectureAvailable: false,
    demoType: "code-only",
    technologies: ["Python"],
  },
];

export const featuredProjects = projects.filter((p) => p.tier === "featured");
export const complementaryProjects = projects.filter((p) => p.tier === "complementary");

export function findProject(id: string): Project | undefined {
  const normalized = id.toLowerCase();
  return projects.find((p) => p.id === normalized || p.name.toLowerCase() === normalized);
}

export const PROJECT_IDS: readonly ProjectId[] = projects.map((p) => p.id);
