"use client";

import { useState } from "react";
import { ArrowUpRight, FileDown } from "lucide-react";
import { Chip, Eyebrow, buttonClass } from "@/components/interface/ui";
import { useWindows } from "@/contexts/WindowManager";
import {
  courses,
  education,
  experience,
  formatCourseMeta,
  spokenLanguages,
} from "@/data/experience";
import { useI18n } from "@/i18n/I18nProvider";
import type { ProjectId } from "@/types/content";

export const RESUME_FILES = {
  "pt-BR": "/resume/gustavo-morais-pt-BR.pdf",
  en: "/resume/gustavo-morais-en.pdf",
} as const;

interface TimelineMilestone {
  id: string;
  period: string;
  titlePt: string;
  titleEn: string;
  detailPt: string;
  detailEn: string;
  projectId?: ProjectId;
}

const MILESTONES: readonly TimelineMilestone[] = [
  {
    id: "etec",
    period: "2022 – 2024",
    titlePt: "Automação Industrial (ETEC)",
    titleEn: "Industrial Automation (ETEC)",
    detailPt:
      "Formação técnica na ETEC Presidente Vargas (Mogi das Cruzes), consolidando lógica, sensores, sistemas industriais e base de programação.",
    detailEn:
      "Vocational diploma at ETEC Presidente Vargas, building foundations in industrial systems, logic, and programming.",
  },
  {
    id: "suzano",
    period: "Jun/2025",
    titlePt: "Início na Suzano S.A.",
    titleEn: "Joined Suzano S.A.",
    detailPt:
      "Jovem Aprendiz de Controle de Processos (Área de Controle de Produção · Jun/2025 – Set/2026), conectando engenharia operacional e software.",
    detailEn:
      "Process Control Apprentice (Production Control · Jun 2025 – Sep 2026), bridging operational workflows and software.",
  },
  {
    id: "flow",
    period: "2025 – 2026",
    titlePt: "Desenvolvimento do FLOW",
    titleEn: "FLOW Automation Suite",
    detailPt:
      "Seis módulos em Python (PGR, SAP Bridge, Lot Miner, Prod Forge, VISCONF e Techlyst) integrando SAP GUI, SSRS, Selenium e Excel.",
    detailEn:
      "Six Python modules (PGR, SAP Bridge, Lot Miner, Prod Forge, VISCONF, Techlyst) integrating SAP GUI, SSRS, Selenium, and Excel.",
    projectId: "flow",
  },
  {
    id: "summit",
    period: "2025 – 2026",
    titlePt: "Summit PRO+ (5º lugar)",
    titleEn: "Summit PRO+ (5th place)",
    detailPt:
      "Premiação na unidade Suzano Mogi pelo VISCONF (em colaboração com João), reduzindo análise BOM de ~40 min para ~2 min (-95%).",
    detailEn:
      "Awarded at Suzano Mogi for VISCONF (built with João), cutting BOM planning analysis from ~40 min to ~2 min (-95%).",
    projectId: "visconf",
  },
  {
    id: "data-science",
    period: "Jul/2026 – Jun/2028",
    titlePt: "Ciência de Dados",
    titleEn: "Data Science Degree",
    detailPt:
      "Início da graduação em Tecnologia em Ciência de Dados na Universidade Cruzeiro do Sul (Jul/2026 – atual · conclusão prevista: Junho/2028).",
    detailEn:
      "Started Technologist Degree in Data Science at Universidade Cruzeiro do Sul (Jul 2026 – present · expected graduation: June 2028).",
  },
  {
    id: "the-cube",
    period: "2026",
    titlePt: "The Cube (Portfólio 3D)",
    titleEn: "The Cube (3D Portfolio)",
    detailPt:
      "Ambiente digital interativo em Next.js, Three.js, React Three Fiber e TypeScript organizado em quatro pilares.",
    detailEn:
      "Interactive digital environment built with Next.js, Three.js, React Three Fiber, and TypeScript across four pillars.",
    projectId: "the-cube",
  },
  {
    id: "synapse",
    period: "2026 (Atual)",
    titlePt: "SYNAPSE (Stage 6.4)",
    titleEn: "SYNAPSE (Stage 6.4)",
    detailPt:
      "Autonomous AI Workspace em TypeScript/Node.js: 33 módulos acíclicos, 17 migrations SQLite, 21 tools + 17 MCP STDIO, Ed25519/HMAC e WorkOrderOrchestrator.",
    detailEn:
      "Autonomous AI Workspace in TypeScript/Node.js: 33 acyclic modules, 17 SQLite migrations, 21 tools + 17 MCP STDIO, Ed25519/HMAC, and WorkOrderOrchestrator.",
    projectId: "synapse",
  },
];

export function ExperienceApp() {
  const { t, locale } = useI18n();
  const { openProject, openResume } = useWindows();
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>("summit");
  const isPt = locale === "pt-BR";
  const activeMilestone =
    MILESTONES.find((m) => m.id === selectedMilestoneId) ?? MILESTONES[0];

  return (
    <div className="min-w-0 space-y-5 p-4 sm:space-y-6 sm:p-6">
      {experience.map((job) => (
        <section key={job.id} className="min-w-0 space-y-3">
          <Eyebrow>{t("experience.title")}</Eyebrow>
          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold break-words text-ink sm:text-xl">
              {job.organization} — {t("experience.current.role")}
            </h3>
            <p className="text-xs break-words text-ink-secondary">
              {job.location} · {t("experience.current.period")}
            </p>
          </div>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed break-words text-ink-secondary">
            <li>{t("experience.current.b1")}</li>
            <li>{t("experience.current.b2")}</li>
            <li>{t("experience.current.b3")}</li>
            <li>{t("experience.current.b4")}</li>
            <li>{t("experience.current.b5")}</li>
          </ul>
          <div className="space-y-1.5 pt-1">
            <p className="font-mono text-[10px] tracking-[0.18em] text-ink-muted uppercase">
              {t("experience.mainTech")}
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {job.technologies.map((tech) => (
                <li key={tech}>
                  <Chip>{tech}</Chip>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => openProject("flow")}
              className={buttonClass}
            >
              {t("experience.ctaFlow")}
              <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-accent" />
            </button>
            <button
              type="button"
              onClick={() => openProject("visconf")}
              className={buttonClass}
            >
              {t("experience.ctaVisconf")}
              <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-accent" />
            </button>
          </div>
        </section>
      ))}

      {/* Linha do tempo visual interativa integrada à trajetória (sem duplicar seções) */}
      <section className="min-w-0 space-y-2.5 rounded-xl border border-line/55 bg-white/[0.02] p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Eyebrow>
            {isPt ? "Linha do tempo · 2022–2028" : "Visual Timeline · 2022–2028"}
          </Eyebrow>
          <span className="font-mono text-[10px] text-ink-muted">
            {isPt ? "Clique em um marco para explorar" : "Click a milestone to inspect"}
          </span>
        </div>

        <div className="flex max-w-full gap-1.5 overflow-x-auto pb-1">
          {MILESTONES.map((m) => {
            const active = m.id === activeMilestone.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedMilestoneId(m.id)}
                className={`min-w-[128px] shrink-0 rounded-lg border px-2.5 py-2 text-left transition-all ${
                  active
                    ? "border-accent bg-accent/14 text-ink"
                    : "border-line/50 bg-black/35 text-ink-secondary hover:border-accent/55 hover:text-ink"
                }`}
              >
                <span className="block font-mono text-[9.5px] text-accent">
                  {m.period}
                </span>
                <span className="mt-0.5 block truncate text-[11px] font-medium">
                  {isPt ? m.titlePt : m.titleEn}
                </span>
              </button>
            );
          })}
        </div>

        <div
          aria-live="polite"
          className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border border-line/45 bg-black/40 p-3"
        >
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="font-mono text-[10px] break-words text-accent-light">
              {activeMilestone.period} ·{" "}
              {isPt ? activeMilestone.titlePt : activeMilestone.titleEn}
            </p>
            <p className="text-xs leading-relaxed break-words text-ink-secondary">
              {isPt ? activeMilestone.detailPt : activeMilestone.detailEn}
            </p>
          </div>
          {activeMilestone.projectId && (
            <button
              type="button"
              onClick={() => openProject(activeMilestone.projectId!)}
              className={buttonClass}
            >
              {t("recruiter.openCase")}
              <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-accent" />
            </button>
          )}
        </div>
      </section>

      <section className="min-w-0 space-y-3">
        <Eyebrow>{t("experience.education")}</Eyebrow>
        <ul className="space-y-3">
          {education.map((e) => (
            <li key={e.id} className="min-w-0 border-l-2 border-accent/60 pl-3">
              <p className="text-sm font-medium break-words text-ink">
                {t(`experience.${e.textKey}`)}
              </p>
              <p className="text-xs break-words text-ink-secondary">{e.institution}</p>
              <p className="font-mono text-[11px] break-words text-ink-muted">
                {e.textKey === "cruzeiro"
                  ? t("experience.cruzeiroNote")
                  : t("experience.etecNote")}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="min-w-0 space-y-2">
        <Eyebrow>{t("experience.courses")}</Eyebrow>
        <ul className="space-y-1.5 text-xs text-ink-secondary">
          {courses.map((c) => (
            <li
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 rounded-lg border border-line/45 bg-white/[0.02] px-3 py-2"
            >
              <span className="min-w-0 flex-1 break-words text-ink">
                {locale === "pt-BR" ? c.name : c.nameEn}
              </span>
              <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                {formatCourseMeta(c)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="min-w-0 space-y-2">
        <Eyebrow>{t("experience.languages")}</Eyebrow>
        <div className="flex flex-wrap gap-2">
          {spokenLanguages.map((lang) => (
            <Chip key={lang.id}>{t(`experience.${lang.textKey}`)}</Chip>
          ))}
        </div>
      </section>

      <section className="min-w-0 space-y-2 rounded-xl border border-accent/35 bg-accent/[0.04] p-3.5 sm:p-4">
        <Eyebrow>{t("experience.resume")}</Eyebrow>
        <p className="text-xs break-words text-ink-secondary">
          {t("experience.resumeHint")}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={openResume} className={buttonClass}>
            <ArrowUpRight aria-hidden className="size-4 shrink-0 text-accent" />
            {t("recruiter.openResume")}
          </button>
          <a href={RESUME_FILES["pt-BR"]} download className={buttonClass}>
            <FileDown aria-hidden className="size-4 shrink-0 text-accent" />
            {t("experience.resumePt")}
          </a>
          <a href={RESUME_FILES.en} download className={buttonClass}>
            <FileDown aria-hidden className="size-4 shrink-0 text-accent" />
            {t("experience.resumeEn")}
          </a>
        </div>
        <p className="pt-1 font-mono text-[10px] break-words text-ink-muted">
          {t("experience.availability")}
        </p>
      </section>
    </div>
  );
}
