import type { CourseEntry, ExperienceEntry } from "@/types/content";

/**
 * Conteúdo estruturado dos currículos PT-BR e EN.
 *
 * - Dados compartilhados (`courses`, `experience`) são injetados a partir de
 *   `src/data/experience.ts`, garantindo fonte única entre portfólio e PDF.
 * - A versão PT-BR mantém fidelidade visual e textual ao currículo original,
 *   incorporando a previsão de conclusão atualizada (Junho/2028).
 * - A versão EN usa terminologia adequada ao mercado internacional de tecnologia
 *   sem inflar nível de inglês nem adicionar informações não documentadas.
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
      docTitle: "Gustavo Morais — Currículo",
      headline:
        "Desenvolvimento Back-end | Automação de Processos | Integração de Sistemas",
      sections: {
        summary: "RESUMO PROFISSIONAL",
        experience: "EXPERIÊNCIA PROFISSIONAL",
        projects: "PROJETOS EM DESTAQUE",
        education: "FORMAÇÃO ACADÊMICA",
        courses: "CURSOS EXTRACURRICULARES",
        skills: "HABILIDADES TÉCNICAS",
        languages: "IDIOMAS",
      },
      summary:
        "Técnico em Automação Industrial pela ETEC Presidente Vargas e estudante de Ciência de Dados na Universidade Cruzeiro do Sul, com experiência no desenvolvimento de soluções em Python para automação de processos e integração de sistemas. Durante minha experiência profissional, trabalhei com extração, tratamento e validação de dados, desenvolvendo ferramentas que integram SAP, sistemas web e Excel para otimizar rotinas operacionais. Tenho interesse em desenvolvimento back-end, automação e soluções voltadas ao processamento de dados.",
      experience: {
        header: `${suzano.organization} — Aprendiz de Engenharia de Processos`,
        meta: `${suzano.location} | Junho/2025 – Setembro/2026`,
        bullets: [
          "Desenvolvi soluções em Python para automatizar rotinas operacionais da área de Controle de Produção, reduzindo atividades manuais e otimizando fluxos de trabalho.",
          "Criei ferramentas para integração e comunicação entre SAP, sistemas web, planilhas Excel e fontes internas de dados.",
          "Implementei processos automatizados de extração, consolidação, tratamento e validação de informações utilizadas no acompanhamento da produção.",
          "Desenvolvi interfaces desktop para configuração e execução de automações, facilitando a utilização das ferramentas pela equipe.",
          "Atuei na identificação de oportunidades de melhoria em processos existentes, transformando atividades repetitivas em soluções automatizadas.",
        ],
        techLabel: "Principais tecnologias:",
        techList: suzanoTechPt,
      },
      techLabel: "Tecnologias:",
      projects: [
        {
          title: "VISCONF — Automação de Planejamento e Necessidade de Materiais",
          intro:
            "Desenvolvido em colaboração, o projeto automatiza a consolidação de dados de planejamento, produção, estoque e estrutura de materiais (BOM), aplicando regras de negócio para calcular necessidades e apoiar decisões operacionais.",
          bullets: [
            "Automatizou o cruzamento de informações de planejamento, produção, estoque e listas de materiais.",
            "Implementou regras para abatimento da produção, consumo de estoque e cálculo de necessidades de materiais.",
            "Reduziu o tempo de análise de aproximadamente <strong>40 minutos para 2 minutos</strong>, representando uma <strong>redução de 95%</strong>.",
            "Projeto premiado com o <strong>5º lugar no Summit PRO+ da Suzano</strong> — unidade Mogi.",
          ],
          technologies: "Python, pandas, openpyxl, Excel, VBA, SAP GUI Scripting.",
        },
        {
          title: "Techlyst — Automação da Extração de Listas de Materiais (BOM)",
          intro:
            "Automatiza a extração e o tratamento de listas de materiais diretamente do SAP, integrando informações de produção e atualizando relatórios em Excel.",
          bullets: [
            "Automatizou a extração e o tratamento de receitas de produção, preservando a integridade dos dados de origem e evitando duplicidades, erros de sintaxe e inconsistências cadastrais.",
            "Integra SAP GUI, Excel e processamento de dados para estruturar e atualizar informações de produção.",
            "Processa <strong>mais de 180 materiais por hora</strong>, utilizando execução paralela com 4 threads.",
            "Expandido para utilização em diferentes unidades industriais da Suzano.",
          ],
          technologies:
            "Python, SAP GUI Scripting, tkinter, pywin32, Excel COM, pandas, openpyxl.",
        },
        {
          title: "Lot Miner — Automação de Relatórios SSRS",
          intro:
            "Automatiza a coleta e o processamento de informações de relatórios SSRS internos, permitindo consultar e filtrar dados sem a necessidade de navegação manual por múltiplas páginas.",
          bullets: [
            "Automatizou a extração de relatórios em modo <em>offscreen</em>, eliminando consultas manuais repetitivas.",
            "Implementou processamento paralelo com <strong>2 threads e 4 abas de navegador por thread</strong>, permitindo consultas simultâneas.",
            "Reduziu o tempo médio de processamento de aproximadamente <strong>9–12 segundos para cerca de 2 segundos por lote</strong>.",
            "Reduziu processos que poderiam levar <strong>até 2 horas para menos de 10 minutos</strong>, dependendo da quantidade de bobinas e lotes processados.",
            "Contribuiu para a rastreabilidade dos lotes registrados pela equipe de Controle de Produção.",
          ],
          technologies:
            "Python, Selenium, tkinter, threading, PowerShell, pandas, openpyxl.",
        },
        {
          title: "The Cube — Portfólio Interativo 3D",
          intro:
            "Desenvolvimento de um portfólio profissional interativo que utiliza um ambiente desktop inspirado em sistemas operacionais e um cubo tridimensional como interface de navegação.",
          bullets: [
            "Desenvolve uma experiência interativa para apresentar projetos, experiências profissionais e competências técnicas.",
            "Explora interfaces tridimensionais, navegação por interação e componentes visuais dinâmicos.",
            "Integra tecnologias modernas de desenvolvimento web, com foco em arquitetura de componentes, responsividade e experiência do usuário.",
          ],
          technologies:
            "TypeScript, React, Next.js, Three.js, React Three Fiber, Tailwind CSS.",
        },
      ],
      education: [
        {
          degree: "Técnico em Automação Industrial",
          detail: "ETEC Presidente Vargas, SP | 2022 – 2024",
        },
        {
          degree: "Tecnologia em Ciência de Dados",
          detail: "Cruzeiro do Sul | 2026 – atual | Previsão de conclusão: Junho/2028",
        },
      ],
      courses: courseList.map((c) => `${c.name} – ${c.provider} (${c.hours}h)`),
      skills: [
        { label: "Linguagens:", items: "Python, Java (básico), VBA (básico)" },
        {
          label: "Automação e Integração:",
          items:
            "Selenium, SAP GUI Scripting, pywin32, COM Automation, xlwings, automação de processos desktop e web.",
        },
        {
          label: "Desenvolvimento de Interfaces e Web:",
          items: "Tkinter, Java Swing, HTML, CSS, Streamlit.",
        },
        {
          label: "Dados e Banco de Dados:",
          items:
            "pandas, openpyxl, SQL, MySQL, BigQuery, tratamento e manipulação de dados.",
        },
        {
          label: "Ferramentas e Análise:",
          items: "Excel Avançado, Power BI, Git, GitHub e Visual Studio Code.",
        },
      ],
      languages: [
        { name: "Inglês:", level: "Intermediário" },
        { name: "Espanhol:", level: "Intermediário" },
      ],
      footer:
        "Atualizado em: Novembro/2026  •  Aberto a novas oportunidades  •  Presencial ou Remoto",
    },
    en: {
      docTitle: "Gustavo Morais — Resume",
      headline: "Back-end Development | Process Automation | Systems Integration",
      sections: {
        summary: "PROFESSIONAL SUMMARY",
        experience: "PROFESSIONAL EXPERIENCE",
        projects: "FEATURED PROJECTS",
        education: "EDUCATION",
        courses: "CERTIFICATIONS & COURSES",
        skills: "TECHNICAL SKILLS",
        languages: "LANGUAGES",
      },
      summary:
        "Industrial Automation Technician (ETEC Presidente Vargas) and Data Science undergraduate student at Universidade Cruzeiro do Sul, with hands-on experience building Python solutions for process automation and systems integration. During my apprenticeship, I worked on data extraction, transformation, and validation, developing tools that connect SAP, web portals, and Excel to streamline operational workflows. Focused on back-end development, automation, and data processing solutions.",
      experience: {
        header: `${suzano.organization} — Process Engineering Apprentice`,
        meta: "Mogi das Cruzes, SP, Brazil | June 2025 – September 2026",
        bullets: [
          "Developed Python solutions to automate Production Control operational routines, reducing manual workload and optimizing workflows.",
          "Built integration tools connecting SAP, internal web systems, Excel workbooks, and operational data sources.",
          "Implemented automated data extraction, consolidation, cleaning, and validation pipelines supporting production tracking.",
          "Created desktop interfaces to configure and run automations, enabling direct adoption by the operations team.",
          "Identified process improvement opportunities across existing operations, turning repetitive manual tasks into automated solutions.",
        ],
        techLabel: "Core technologies:",
        techList: suzanoTechEn,
      },
      techLabel: "Technologies:",
      projects: [
        {
          title: "VISCONF — Material Planning & Requirements Automation",
          intro:
            "Developed collaboratively, VISCONF automates the consolidation of planning, production, inventory, and bill of materials (BOM) data, applying business rules to calculate material requirements and support operational decisions.",
          bullets: [
            "Automated cross-referencing of production planning, output, inventory balances, and bills of materials.",
            "Implemented business rules for production deduction, inventory consumption, and net material requirements calculation.",
            "Reduced analysis time from roughly <strong>40 minutes to 2 minutes</strong>, achieving a <strong>95% reduction</strong>.",
            "Awarded <strong>5th place at Suzano Summit PRO+</strong> — Mogi unit.",
          ],
          technologies: "Python, pandas, openpyxl, Excel, VBA, SAP GUI Scripting.",
        },
        {
          title: "Techlyst — Automated Bill of Materials (BOM) Extraction",
          intro:
            "Automates the extraction and cleaning of bills of materials directly from SAP, integrating production records and updating Excel operational reports.",
          bullets: [
            "Automated extraction and processing of production recipes, preserving source data integrity and preventing duplicates, syntax errors, and master-data inconsistencies.",
            "Integrates SAP GUI, Excel, and data processing pipelines to structure and update production records.",
            "Processes <strong>over 180 materials per hour</strong> using parallel execution with 4 threads.",
            "Expanded for adoption across multiple Suzano industrial units.",
          ],
          technologies:
            "Python, SAP GUI Scripting, tkinter, pywin32, Excel COM, pandas, openpyxl.",
        },
        {
          title: "Lot Miner — SSRS Report Automation",
          intro:
            "Automates collection and processing of internal SSRS reports, enabling data lookup and filtering without manual navigation across multiple pages.",
          bullets: [
            "Automated report extraction in <em>offscreen</em> mode, eliminating repetitive manual lookups.",
            "Implemented parallel processing with <strong>2 threads and 4 browser tabs per thread</strong> for concurrent queries.",
            "Reduced average processing time from approximately <strong>9–12 seconds to around 2 seconds per lot</strong>.",
            "Reduced workflows that could take <strong>up to 2 hours to under 10 minutes</strong>, depending on the volume of reels and lots processed.",
            "Strengthened lot traceability maintained by the Production Control team.",
          ],
          technologies:
            "Python, Selenium, tkinter, threading, PowerShell, pandas, openpyxl.",
        },
        {
          title: "The Cube — Interactive 3D Portfolio",
          intro:
            "Development of an interactive professional portfolio combining an OS-inspired web desktop environment with a 3D modular cube navigation interface.",
          bullets: [
            "Delivers an interactive experience to showcase projects, professional history, and technical skills.",
            "Explores 3D interfaces, interaction-driven navigation, and dynamic UI components.",
            "Integrates modern web development technologies with a focus on component architecture, responsiveness, and user experience.",
          ],
          technologies:
            "TypeScript, React, Next.js, Three.js, React Three Fiber, Tailwind CSS.",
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
            "Universidade Cruzeiro do Sul | 2026 – present | Expected graduation: June 2028",
        },
      ],
      courses: courseList.map((c) => `${c.nameEn} – ${c.provider} (${c.hours}h)`),
      skills: [
        { label: "Languages:", items: "Python, Java (basic), VBA (basic)" },
        {
          label: "Automation & Integration:",
          items:
            "Selenium, SAP GUI Scripting, pywin32, COM Automation, xlwings, desktop and web process automation.",
        },
        {
          label: "UI & Web Development:",
          items: "Tkinter, Java Swing, HTML, CSS, Streamlit.",
        },
        {
          label: "Data & Databases:",
          items: "pandas, openpyxl, SQL, MySQL, BigQuery, data cleaning and processing.",
        },
        {
          label: "Tools & Analytics:",
          items: "Advanced Excel, Power BI, Git, GitHub, and Visual Studio Code.",
        },
      ],
      languages: [
        { name: "English:", level: "Intermediate" },
        { name: "Spanish:", level: "Intermediate" },
      ],
      footer:
        "Updated: November 2026  •  Open to new opportunities  •  On-site or Remote",
    },
  };
}
