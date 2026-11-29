import type {
  CourseEntry,
  EducationEntry,
  ExperienceEntry,
  SpokenLanguage,
} from "@/types/content";

/**
 * Fonte única de dados de experiência, formação, cursos e idiomas.
 * Consumida pela interface (`ExperienceApp`, `TerminalApp`) e pelo gerador de
 * currículos PDF (`src/data/resume.ts` → `scripts/build_resume.mjs`).
 */
export const experience: readonly ExperienceEntry[] = [
  {
    id: "suzano",
    organization: "Suzano S.A.",
    location: "Mogi das Cruzes – SP",
    deliverables: ["flow", "visconf"],
    technologies: [
      "Python",
      "Selenium",
      "SAP GUI Scripting",
      "pywin32",
      "pandas",
      "openpyxl",
      "tkinter",
      "Excel",
      "PowerShell",
    ],
  },
];

export const education: readonly EducationEntry[] = [
  {
    id: "etec",
    institution: "ETEC Presidente Vargas, SP",
    textKey: "etec",
    period: "2022 – 2024",
  },
  {
    id: "cruzeiro",
    institution: "Universidade Cruzeiro do Sul",
    textKey: "cruzeiro",
    period: "2026 – Jun/2028",
  },
];

export const courses: readonly CourseEntry[] = [
  {
    id: "java-fundamentals",
    name: "Java Fundamentals",
    nameEn: "Java Fundamentals",
    provider: "Oracle Academy / SENAI",
    hours: 60,
  },
  {
    id: "python-senai",
    name: "Programação em Python",
    nameEn: "Python Programming",
    provider: "SENAI",
    hours: 60,
  },
  {
    id: "python-cisco",
    name: "Fundamentos de Python 1",
    nameEn: "Python Essentials 1",
    provider: "Cisco Networking Academy / SENAI",
    hours: 30,
  },
  {
    id: "power-bi",
    name: "Power BI",
    nameEn: "Power BI",
    provider: "SENAI",
    hours: 32,
  },
  {
    id: "excel-avancado",
    name: "Excel Avançado",
    nameEn: "Advanced Excel",
    provider: "SENAI",
    hours: 40,
  },
];

export const spokenLanguages: readonly SpokenLanguage[] = [
  { id: "english", textKey: "english" },
  { id: "spanish", textKey: "spanish" },
];
