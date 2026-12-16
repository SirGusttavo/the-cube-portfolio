import type { TechCategoryId, Technology } from "@/types/content";

export const techCategoryOrder: readonly TechCategoryId[] = [
  "development",
  "automation",
  "data",
  "tools",
];

/**
 * Tecnologias alinhadas ao currículo original e aos projetos públicos verificados.
 * Cada item explicita o contexto real de uso (experiência profissional, projetos
 * pessoais ou em desenvolvimento) e exemplos verificáveis de aplicação.
 */
export const technologies: readonly Technology[] = [
  // Desenvolvimento & Interfaces
  {
    id: "python",
    name: "Python",
    category: "development",
    context: "professional",
    usedIn: ["flow", "visconf", "python-course"],
    usagePt: [
      "Suíte FLOW (6 automações industriais na Suzano S.A.)",
      "VISCONF: consolidação de planejamento, estoque e BOM (-95%)",
      "Tratamento, validação e integração de dados operacionais",
    ],
    usageEn: [
      "FLOW suite (6 industrial automations at Suzano S.A.)",
      "VISCONF: planning, inventory, and BOM reconciliation (-95%)",
      "Operational data processing, validation, and integration",
    ],
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "development",
    context: "project",
    usedIn: ["synapse", "the-cube"],
    usagePt: [
      "SYNAPSE: runtime tipado, Security Baseline, File/Git Managers e testes",
      "The Cube: arquitetura frontend/API estrita, i18n tipado e física pura do cubo",
    ],
    usageEn: [
      "SYNAPSE: typed runtime, Security Baseline, File/Git Managers, and tests",
      "The Cube: strict frontend/API architecture, typed i18n, and pure cube physics",
    ],
  },
  {
    id: "react-nextjs",
    name: "React / Next.js",
    category: "development",
    context: "project",
    usedIn: ["the-cube"],
    usagePt: [
      "The Cube: App Router, Route Handler /api/github/repos e ambiente desktop interativo",
    ],
    usageEn: [
      "The Cube: App Router, /api/github/repos Route Handler, and interactive desktop shell",
    ],
  },
  {
    id: "threejs",
    name: "Three.js / R3F",
    category: "development",
    context: "project",
    usedIn: ["the-cube"],
    usagePt: [
      "The Cube: cubo modular 4×4×4 (56 blocos), abertura 3D contínua e metal escovado procedural",
    ],
    usageEn: [
      "The Cube: modular 4×4×4 cube (56 blocks), seamless 3D intro, and procedural brushed metal",
    ],
  },
  {
    id: "html-css",
    name: "HTML & CSS",
    category: "development",
    context: "project",
    usedIn: ["the-cube"],
    usagePt: [
      "The Cube: layout responsivo, animações CSS e gerador fiel de currículos em PDF",
    ],
    usageEn: [
      "The Cube: responsive layouts, CSS transitions, and layout-faithful PDF resume builder",
    ],
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "development",
    context: "project",
    usedIn: ["the-cube"],
    usagePt: [
      "The Cube: sistema de tokens preto e laranja e responsividade desktop/mobile",
    ],
    usageEn: ["The Cube: black-and-orange token system and responsive desktop/mobile UI"],
  },
  {
    id: "tkinter",
    name: "Tkinter",
    category: "development",
    context: "professional",
    usedIn: ["flow"],
    usagePt: [
      "Interfaces desktop operacionais para configuração e execução dos módulos Techlyst e Lot Miner",
    ],
    usageEn: [
      "Operational desktop UIs to configure and run Techlyst and Lot Miner modules",
    ],
  },
  {
    id: "java",
    name: "Java",
    category: "development",
    context: "study",
    levelNote: "basic",
    usagePt: ["Formação Java Fundamentals – Oracle Academy / SENAI (60h)"],
    usageEn: ["Java Fundamentals training – Oracle Academy / SENAI (60h)"],
  },
  {
    id: "java-swing",
    name: "Java Swing",
    category: "development",
    context: "study",
    usagePt: ["Construção de interfaces desktop durante estudos de Java"],
    usageEn: ["Desktop interface fundamentals built during Java coursework"],
  },
  {
    id: "vba",
    name: "VBA",
    category: "development",
    context: "professional",
    levelNote: "basic",
    usedIn: ["visconf"],
    usagePt: ["Apoio à automação de planilhas Excel integradas ao fluxo do VISCONF"],
    usageEn: [
      "Excel spreadsheet automation support integrated with the VISCONF workflow",
    ],
  },
  {
    id: "streamlit",
    name: "Streamlit",
    category: "development",
    context: "study",
    usagePt: ["Prototipação rápida de interfaces web voltadas a dados em Python"],
    usageEn: ["Rapid prototyping of Python data-focused web interfaces"],
  },

  // Automação & Integração
  {
    id: "selenium",
    name: "Selenium",
    category: "automation",
    context: "professional",
    usedIn: ["flow"],
    usagePt: [
      "PGR Orchestrator: lançamento automatizado de indicadores industriais na web",
      "Lot Miner: extração paralela offscreen (2 threads × 4 abas) em relatórios SSRS",
    ],
    usageEn: [
      "PGR Orchestrator: automated entry of industrial indicators on web portals",
      "Lot Miner: offscreen parallel extraction (2 threads × 4 tabs) from SSRS reports",
    ],
  },
  {
    id: "sap-gui-scripting",
    name: "SAP GUI Scripting",
    category: "automation",
    context: "professional",
    usedIn: ["flow", "visconf"],
    usagePt: [
      "SAP Bridge: extração e consolidação de relatórios operacionais SAP",
      "Techlyst: extração paralela (4 threads) de receitas e BOMs (>180 materiais/hora)",
      "VISCONF: captura de dados SAP para planejamento de materiais",
    ],
    usageEn: [
      "SAP Bridge: operational SAP report extraction and consolidation",
      "Techlyst: 4-thread parallel BOM extraction (>180 materials/hour)",
      "VISCONF: SAP data feed for material requirements planning",
    ],
  },
  {
    id: "pywin32",
    name: "pywin32 / COM",
    category: "automation",
    context: "professional",
    usedIn: ["flow"],
    usagePt: [
      "Automação COM no Windows conectando SAP GUI e Excel no Techlyst e demais módulos do FLOW",
    ],
    usageEn: [
      "Windows COM automation bridging SAP GUI and Excel in Techlyst and FLOW modules",
    ],
  },
  {
    id: "xlwings",
    name: "xlwings",
    category: "automation",
    context: "professional",
    usedIn: ["flow"],
    usagePt: [
      "Integração direta com planilhas Excel preservando formatação no Prod Forge",
    ],
    usageEn: ["Direct Excel workbook integration preserving formatting in Prod Forge"],
  },
  {
    id: "powershell",
    name: "PowerShell",
    category: "automation",
    context: "professional",
    usedIn: ["flow", "synapse"],
    usagePt: [
      "Apoio à execução e rotinas locais em Windows (Lot Miner / Suzano)",
      "SYNAPSE: PowerShellAdapter isolado para execução controlada de comandos",
    ],
    usageEn: [
      "Windows local execution and workflow support (Lot Miner / Suzano)",
      "SYNAPSE: isolated PowerShellAdapter for policy-controlled command execution",
    ],
  },

  // Dados & Bancos de Dados
  {
    id: "pandas",
    name: "pandas",
    category: "data",
    context: "professional",
    usedIn: ["flow", "visconf"],
    usagePt: ["Cruzamento, limpeza, validação e regras de abatimento em FLOW e VISCONF"],
    usageEn: [
      "Cross-referencing, cleaning, validation, and deduction rules in FLOW and VISCONF",
    ],
  },
  {
    id: "openpyxl",
    name: "openpyxl",
    category: "data",
    context: "professional",
    usedIn: ["flow", "visconf"],
    usagePt: ["Leitura e geração automatizada de relatórios Excel em FLOW e VISCONF"],
    usageEn: ["Automated Excel report reading and generation in FLOW and VISCONF"],
  },
  {
    id: "excel",
    name: "Excel Avançado",
    category: "data",
    context: "professional",
    usedIn: ["flow", "visconf"],
    usagePt: [
      "Controles de produção, painéis operacionais e integração com automações Python",
      "Curso Excel Avançado – SENAI (40h)",
    ],
    usageEn: [
      "Production controls, operational reports, and Python automation integration",
      "Advanced Excel course – SENAI (40h)",
    ],
  },
  {
    id: "power-query",
    name: "Power Query",
    category: "data",
    context: "professional",
    usedIn: ["flow"],
    usagePt: [
      "Tratamento, limpeza e consolidação de planilhas operacionais em rotinas de Controle de Produção",
    ],
    usageEn: [
      "Operational spreadsheet cleaning and consolidation across Production Control routines",
    ],
  },
  {
    id: "sql",
    name: "SQL",
    category: "data",
    context: "study",
    levelNote: "basic",
    usagePt: [
      "Modelagem relacional e consultas estruturadas (nível básico) na graduação em Ciência de Dados",
    ],
    usageEn: [
      "Relational modeling and structured querying (basic level) in Data Science coursework",
    ],
  },
  {
    id: "mysql",
    name: "MySQL",
    category: "data",
    context: "study",
    levelNote: "basic",
    usagePt: ["Prática de bancos relacionais, esquemas e consultas SQL (nível básico)"],
    usageEn: ["Hands-on relational database schemas and SQL practice (basic level)"],
  },
  {
    id: "bigquery",
    name: "BigQuery",
    category: "data",
    context: "study",
    usagePt: ["Consultas analíticas em nuvem e fundamentos de data warehousing"],
    usageEn: ["Cloud analytical querying and data warehousing fundamentals"],
  },
  {
    id: "sqlite",
    name: "SQLite (node:sqlite)",
    category: "data",
    context: "project",
    usedIn: ["synapse"],
    usagePt: [
      "SYNAPSE: persistência local de tarefas e trilha de auditoria append-only com migrations",
    ],
    usageEn: [
      "SYNAPSE: local task persistence and append-only audit trail with versioned migrations",
    ],
  },
  {
    id: "power-bi",
    name: "Power BI",
    category: "data",
    context: "study",
    usagePt: ["Análise visual e indicadores — curso Power BI SENAI (32h)"],
    usageEn: ["Visual analytics and KPIs — Power BI course at SENAI (32h)"],
  },

  // Ferramentas & Runtime
  {
    id: "nodejs",
    name: "Node.js",
    category: "tools",
    context: "project",
    usedIn: ["synapse", "the-cube"],
    usagePt: [
      "SYNAPSE: runtime CLI/segurança (Node 22+, node:sqlite)",
      "The Cube: ambiente Next.js e script de geração de currículos PDF",
    ],
    usageEn: [
      "SYNAPSE: CLI/security runtime (Node 22+, node:sqlite)",
      "The Cube: Next.js toolchain and single-source PDF resume script",
    ],
  },
  {
    id: "git",
    name: "Git",
    category: "tools",
    context: "professional",
    usedIn: ["flow", "synapse", "the-cube"],
    usagePt: [
      "Versionamento de projetos + SYNAPSE Git Manager (13 ferramentas tipadas com GitPreflight)",
    ],
    usageEn: [
      "Version control across projects + SYNAPSE Git Manager (13 typed tools with GitPreflight)",
    ],
  },
  {
    id: "github",
    name: "GitHub",
    category: "tools",
    context: "professional",
    usedIn: ["flow", "synapse", "the-cube"],
    usagePt: [
      "Hospedagem de repositórios públicos e integração via API no Project Explorer do The Cube",
    ],
    usageEn: [
      "Public repository hosting and live API integration in The Cube Project Explorer",
    ],
  },
  {
    id: "vscode",
    name: "VS Code",
    category: "tools",
    context: "professional",
    usedIn: ["flow", "synapse", "the-cube"],
    usagePt: ["Ambiente principal de desenvolvimento em Python e TypeScript"],
    usageEn: ["Primary development environment for Python and TypeScript"],
  },
  {
    id: "vitest",
    name: "Vitest",
    category: "tools",
    context: "project",
    usedIn: ["synapse", "the-cube"],
    usagePt: [
      "SYNAPSE: suíte unitária, integração e auditoria adversarial",
      "The Cube: testes de física do cubo, janelas, terminal, i18n e API do GitHub",
    ],
    usageEn: [
      "SYNAPSE: unit, integration, and adversarial security test suites",
      "The Cube: cube physics, window manager, terminal, i18n, and GitHub API tests",
    ],
  },
];
