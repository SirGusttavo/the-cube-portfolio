import type { CourseEntry, ExperienceEntry } from "@/types/content";

function formatCourseLine(course: CourseEntry, locale: "pt-BR" | "en"): string {
  const title = locale === "pt-BR" ? course.name : course.nameEn;
  if (typeof course.hours === "number") {
    return `${title} – ${course.provider} (${course.hours}h)`;
  }
  if (typeof course.year === "number") {
    return `${title} — ${course.provider} (${course.year})`;
  }
  return `${title} — ${course.provider}`;
}

/**
 * Conteúdo estruturado dos currículos de TI (PT-BR e EN).
 *
 * - Fonte única de verdade: alinhado integralmente ao currículo atualizado de TI
 *   (12/2026) e aos dados compartilhados de `src/data/experience.ts` e `profile.json`.
 * - A versão PT-BR preserva fielmente estrutura, ordem de projetos (SYNAPSE, VISCONF,
 *   The Cube, Lot Miner), formação (Jul/2026 – Jun/2028), 6 cursos/certificações e
 *   habilidades técnicas com seus níveis declarados.
 * - A versão EN apresenta tradução profissional e idiomática para o mercado
 *   internacional de tecnologia, preservando nomes próprios, datas e escopo real.
 */

export interface ResumeProjectItem {
  title: string;
  intro: string;
  bullets: string[];
  technologies: string;
}

export interface ResumeSkillRow {
  label: string;
  items: string;
}

export interface ResumeLocaleContent {
  docTitle: string;
  headline: string;
  portfolioLabel: string;
  portfolioName: string;
  sections: {
    summary: string;
    experience: string;
    projects: string;
    education: string;
    courses: string;
    skills: string;
    languages: string;
  };
  summary: string;
  experience: {
    header: string;
    meta: string;
    bullets: string[];
    techLabel: string;
    techList: string;
  };
  projects: ResumeProjectItem[];
  techLabel: string;
  education: Array<{ degree: string; detail: string }>;
  courses: string[];
  skills: ResumeSkillRow[];
  languages: Array<{ name: string; level: string }>;
  footer: string;
}

export function buildResumeContent(
  experienceList: readonly ExperienceEntry[],
  courseList: readonly CourseEntry[],
): Record<"pt-BR" | "en", ResumeLocaleContent> {
  const suzano = experienceList[0];
  const suzanoTechPt = `${suzano.technologies.slice(0, -1).join(", ")} e ${suzano.technologies.at(-1)}.`;
  const suzanoTechEn = `${suzano.technologies.slice(0, -1).join(", ")}, and ${suzano.technologies.at(-1)}.`;

  return {
    "pt-BR": {
      docTitle: "Gustavo Morais — Currículo (TI)",
      headline:
        "Desenvolvimento Back-end | Automação e Inteligência Artificial | Integração de Sistemas",
      portfolioLabel: "Portfólio",
      portfolioName: "The Cube",
      sections: {
        summary: "RESUMO PROFISSIONAL",
        experience: "EXPERIÊNCIA PROFISSIONAL",
        projects: "PROJETOS EM DESTAQUE",
        education: "FORMAÇÃO ACADÊMICA",
        courses: "CURSOS E CERTIFICAÇÕES",
        skills: "HABILIDADES TÉCNICAS",
        languages: "IDIOMAS",
      },
      summary:
        "Técnico em Automação Industrial pela ETEC Presidente Vargas e estudante de Ciência de Dados na Universidade Cruzeiro do Sul, com conclusão prevista para junho de 2028. Experiência profissional na Suzano S.A., na área de Controle de Produção, desenvolvendo soluções em Python para automatizar rotinas, integrar SAP, sistemas web e Excel e processar dados operacionais. Atuação em extração, consolidação, tratamento e validação de informações, com foco em eficiência, confiabilidade e rastreabilidade. Direcionamento profissional para desenvolvimento back-end, automação de processos e integração de sistemas.",
      experience: {
        header: `${suzano.organization} — Jovem Aprendiz de Controle de Processos`,
        meta: `${suzano.location} | Área de Controle de Produção | Junho/2025 – Setembro/2026`,
        bullets: [
          "Desenvolvi soluções em Python para automatizar rotinas da área de Controle de Produção, reduzindo atividades manuais e o tempo de execução.",
          "Implementei integrações entre SAP, sistemas web, planilhas Excel e fontes internas de dados.",
          "Automatizei a extração, consolidação, tratamento e validação de informações para acompanhamento da produção e rastreabilidade.",
          "Desenvolvi interfaces desktop para parametrização e execução das automações, facilitando o uso das ferramentas pela equipe.",
          "Identifiquei oportunidades de melhoria e transformei processos repetitivos em ferramentas automatizadas.",
        ],
        techLabel: "Principais tecnologias:",
        techList: suzanoTechPt,
      },
      techLabel: "Tecnologias:",
      projects: [
        {
          title: "SYNAPSE — Autonomous AI Workspace",
          intro:
            "Projeto independente de desenvolvimento de um ambiente local para agentes de IA, com foco em integração de ferramentas, segurança, persistência e rastreabilidade.",
          bullets: [
            "Desenvolvimento de arquitetura modular em TypeScript e Node.js para conectar agentes de IA a ferramentas e recursos locais.",
            "Integração com modelos de IA e desenvolvimento de ferramentas para operações com arquivos, Git e terminal.",
            "Implementação de mecanismos de controle de permissões, políticas de segurança e execução controlada.",
            "Estruturação de persistência de dados com SQLite, registros de auditoria e testes automatizados.",
          ],
          technologies:
            "TypeScript, Node.js, SQLite, APIs de IA, Git, PowerShell e Vitest.",
        },
        {
          title: "VISCONF — Planejamento e Necessidade de Materiais",
          intro:
            "Solução desenvolvida em colaboração para consolidar dados de planejamento, produção, estoque e estrutura de materiais (BOM), aplicando regras de negócio para calcular necessidades e apoiar decisões operacionais.",
          bullets: [
            "Automatizou o cruzamento de informações de planejamento, produção, estoque e listas de materiais.",
            "Implementou regras para abatimento da produção, consumo de estoque e cálculo de necessidades de materiais.",
            "Reduziu o tempo de análise de aproximadamente 40 minutos para 2 minutos (redução de 95%).",
            "Reconhecido com o 5º lugar no Summit PRO+ da Suzano — unidade Mogi.",
          ],
          technologies: "Python, pandas, openpyxl, Excel, VBA, SAP GUI Scripting.",
        },
        {
          title: "The Cube — Portfólio Interativo 3D",
          intro:
            "Portfólio profissional interativo que combina um ambiente desktop web e um cubo tridimensional como interface de navegação para apresentar projetos e competências.",
          bullets: [
            "Desenvolvi uma experiência interativa para apresentar projetos, experiências profissionais e competências técnicas.",
            "Implementei navegação tridimensional e componentes visuais dinâmicos.",
            "Integrei tecnologias web modernas, com foco em arquitetura de componentes, responsividade e experiência do usuário.",
          ],
          technologies:
            "TypeScript, React, Next.js, Three.js, React Three Fiber, Tailwind CSS.",
        },
        {
          title: "Lot Miner — Automação de Relatórios e Rastreabilidade",
          intro:
            "Automatiza a coleta e o processamento de informações de relatórios SSRS internos, agilizando consultas, filtros e acompanhamento de lotes.",
          bullets: [
            "Automatizou a extração de relatórios, eliminando consultas manuais repetitivas.",
            "Implementou processamento paralelo para permitir consultas simultâneas.",
            "Reduziu o tempo médio de processamento de aproximadamente 9–12 segundos para cerca de 2 segundos por lote.",
            "Reduziu processos que poderiam levar até 2 horas para menos de 10 minutos, conforme o volume processado.",
            "Contribuiu para a rastreabilidade dos lotes registrados pela equipe de Controle de Produção.",
          ],
          technologies:
            "Python, Selenium, tkinter, threading, PowerShell, pandas, openpyxl.",
        },
      ],
      education: [
        {
          degree: "Técnico em Automação Industrial",
          detail: "ETEC Presidente Vargas, SP | 2022 – 2024",
        },
        {
          degree: "Tecnologia em Ciência de Dados",
          detail:
            "Universidade Cruzeiro do Sul | Jul/2026 – atual | Previsão de conclusão: Jun/2028",
        },
      ],
      courses: courseList.map((c) => formatCourseLine(c, "pt-BR")),
      skills: [
        { label: "Linguagens:", items: "Python, Java (básico), VBA (básico)." },
        {
          label: "Automação e Integração:",
          items:
            "Selenium, SAP GUI Scripting, pywin32, COM Automation, xlwings e automação de processos desktop e web.",
        },
        {
          label: "Desenvolvimento Web e Interfaces:",
          items:
            "TypeScript, React, Next.js, Tkinter, Java Swing, HTML, CSS e Streamlit.",
        },
        {
          label: "Dados e Banco de Dados:",
          items:
            "pandas, openpyxl, SQL/MySQL (básico), BigQuery, tratamento e validação de dados.",
        },
        {
          label: "Ferramentas:",
          items:
            "Excel Avançado, Power Query, Power BI, Git, GitHub e Visual Studio Code.",
        },
      ],
      languages: [
        { name: "Inglês:", level: "Intermediário" },
        { name: "Espanhol:", level: "Intermediário" },
      ],
      footer:
        "Atualizado em: 12/2026  •  Aberto a novas oportunidades  •  Presencial ou Remoto",
    },
    en: {
      docTitle: "Gustavo Morais — IT Resume",
      headline:
        "Back-end Development | Automation & Artificial Intelligence | Systems Integration",
      portfolioLabel: "Portfolio",
      portfolioName: "The Cube",
      sections: {
        summary: "PROFESSIONAL SUMMARY",
        experience: "PROFESSIONAL EXPERIENCE",
        projects: "FEATURED PROJECTS",
        education: "EDUCATION",
        courses: "COURSES & CERTIFICATIONS",
        skills: "TECHNICAL SKILLS",
        languages: "LANGUAGES",
      },
      summary:
        "Industrial Automation Technician (ETEC Presidente Vargas) and Data Science undergraduate student at Universidade Cruzeiro do Sul, with expected graduation in June 2028. Professional experience at Suzano S.A. in Production Control, developing Python solutions to automate routines, integrate SAP, web systems, and Excel, and process operational data. Hands-on experience in data extraction, consolidation, transformation, and validation, focused on efficiency, reliability, and traceability. Career focus on back-end development, process automation, and systems integration.",
      experience: {
        header: `${suzano.organization} — Process Control Apprentice`,
        meta: "Mogi das Cruzes, SP, Brazil | Production Control | June 2025 – September 2026",
        bullets: [
          "Developed Python solutions to automate Production Control routines, reducing manual tasks and execution time.",
          "Implemented integrations connecting SAP, web systems, Excel workbooks, and internal data sources.",
          "Automated data extraction, consolidation, transformation, and validation for production tracking and traceability.",
          "Built desktop interfaces to parameterize and run automations, making the tools easier for the team to use.",
          "Identified process improvement opportunities and turned repetitive workflows into automated tools.",
        ],
        techLabel: "Core technologies:",
        techList: suzanoTechEn,
      },
      techLabel: "Technologies:",
      projects: [
        {
          title: "SYNAPSE — Autonomous AI Workspace",
          intro:
            "Independent project building a local environment for AI agents, focused on tool integration, security, persistence, and traceability.",
          bullets: [
            "Developed a modular architecture in TypeScript and Node.js to connect AI agents to local tools and resources.",
            "Integrated AI models and built tools for file, Git, and terminal operations.",
            "Implemented permission controls, security policies, and governed execution mechanisms.",
            "Structured data persistence with SQLite, audit logs, and automated tests.",
          ],
          technologies:
            "TypeScript, Node.js, SQLite, AI APIs, Git, PowerShell, and Vitest.",
        },
        {
          title: "VISCONF — Material Planning & Requirements",
          intro:
            "Collaborative solution designed to consolidate planning, production, inventory, and bill of materials (BOM) data, applying business rules to calculate material requirements and support operational decisions.",
          bullets: [
            "Automated cross-referencing of planning, production, inventory, and bill of materials data.",
            "Implemented business rules for production deduction, inventory consumption, and material requirements calculation.",
            "Reduced analysis time from approximately 40 minutes to 2 minutes (95% reduction).",
            "Recognized with 5th place at Suzano Summit PRO+ — Mogi unit.",
          ],
          technologies: "Python, pandas, openpyxl, Excel, VBA, SAP GUI Scripting.",
        },
        {
          title: "The Cube — Interactive 3D Portfolio",
          intro:
            "Interactive professional portfolio combining a web desktop environment and a 3D cube navigation interface to showcase projects and technical skills.",
          bullets: [
            "Built an interactive experience to present projects, professional experience, and technical competencies.",
            "Implemented 3D navigation and dynamic visual components.",
            "Integrated modern web technologies with a focus on component architecture, responsiveness, and user experience.",
          ],
          technologies:
            "TypeScript, React, Next.js, Three.js, React Three Fiber, Tailwind CSS.",
        },
        {
          title: "Lot Miner — Report Automation & Traceability",
          intro:
            "Automates collection and processing of internal SSRS reports, streamlining queries, filtering, and production lot tracking.",
          bullets: [
            "Automated report extraction, eliminating repetitive manual lookups.",
            "Implemented parallel processing to enable concurrent queries.",
            "Reduced average processing time from approximately 9–12 seconds to around 2 seconds per lot.",
            "Reduced workflows that could take up to 2 hours to under 10 minutes, depending on processed volume.",
            "Contributed to lot traceability maintained by the Production Control team.",
          ],
          technologies:
            "Python, Selenium, tkinter, threading, PowerShell, pandas, openpyxl.",
        },
      ],
      education: [
        {
          degree: "Industrial Automation Technician (Vocational Diploma)",
          detail: "ETEC Presidente Vargas, SP | 2022 – 2024",
        },
        {
          degree: "Technologist Degree in Data Science",
          detail:
            "Universidade Cruzeiro do Sul | Jul 2026 – present | Expected graduation: Jun 2028",
        },
      ],
      courses: courseList.map((c) => formatCourseLine(c, "en")),
      skills: [
        { label: "Languages:", items: "Python, Java (basic), VBA (basic)." },
        {
          label: "Automation & Integration:",
          items:
            "Selenium, SAP GUI Scripting, pywin32, COM Automation, xlwings, and desktop & web process automation.",
        },
        {
          label: "Web & Interface Development:",
          items:
            "TypeScript, React, Next.js, Tkinter, Java Swing, HTML, CSS, and Streamlit.",
        },
        {
          label: "Data & Databases:",
          items:
            "pandas, openpyxl, SQL/MySQL (basic), BigQuery, data transformation, and data validation.",
        },
        {
          label: "Tools:",
          items:
            "Advanced Excel, Power Query, Power BI, Git, GitHub, and Visual Studio Code.",
        },
      ],
      languages: [
        { name: "English:", level: "Intermediate" },
        { name: "Spanish:", level: "Intermediate" },
      ],
      footer: "Updated: 12/2026  •  Open to new opportunities  •  On-site or Remote",
    },
  };
}
