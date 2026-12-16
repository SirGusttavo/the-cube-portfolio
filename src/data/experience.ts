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
    period: "Jul/2026 – Jun/2028",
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
    provider: "Cisco Networking Academy/SENAI",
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
  {
    id: "febrace-ic",
    name: "Metodologia da Pesquisa e Orientação de Projetos de Iniciação Científica",
    nameEn: "Research Methodology and Scientific Initiation Project Mentoring",
    provider: "FEBRACE",
    year: 2024,
  },
];

export function formatCourseMeta(course: CourseEntry): string {
  if (typeof course.hours === "number") return `${course.provider} · ${course.hours}h`;
  if (typeof course.year === "number") return `${course.provider} · ${course.year}`;
  return course.provider;
}

export function formatCourseResumeLine(
  course: CourseEntry,
  locale: "pt-BR" | "en",
): string {
  const title = locale === "pt-BR" ? course.name : course.nameEn;
  if (typeof course.hours === "number") {
    return `${title} – ${course.provider} (${course.hours}h)`;
  }
  if (typeof course.year === "number") {
    return `${title} — ${course.provider} (${course.year})`;
  }
  return `${title} — ${course.provider}`;
}

export const spokenLanguages: readonly SpokenLanguage[] = [
  { id: "english", textKey: "english" },
  { id: "spanish", textKey: "spanish" },
];
