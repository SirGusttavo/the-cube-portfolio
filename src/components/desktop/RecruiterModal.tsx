"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Copy,
  FileDown,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  X,
} from "lucide-react";
import { Chip, Eyebrow, ExternalLink, buttonClass } from "@/components/interface/ui";
import { RESUME_FILES } from "@/components/panels/ExperienceApp";
import { useWindows } from "@/contexts/WindowManager";
import { courses, education, experience, spokenLanguages } from "@/data/experience";
import { CONTACT_MAILTO_HREF, profile } from "@/data/profile";
import { featuredProjects } from "@/data/projects";
import { technologies } from "@/data/technologies";
import { useI18n } from "@/i18n/I18nProvider";
import type { TKey } from "@/i18n";
import { sound } from "@/lib/sound";
import type { ProjectId, TechUsageContext } from "@/types/content";

const TECH_CONTEXTS: readonly TechUsageContext[] = ["professional", "project", "study"];

/**
 * Modo Recrutador — visualização objetiva e escaneável com as informações
 * essenciais (resumo, experiência, formação, 4 projetos, stack, PDF e contato)
 * sem exigir navegação pelo cubo 3D.
 */
export function RecruiterModal({ onClose }: { onClose: () => void }) {
  const { t, locale } = useI18n();
  const { openProject, openResume } = useWindows();
  const [copied, setCopied] = useState<"email" | "phone" | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const copyText = (field: "email" | "phone", value: string) => {
    sound.play("copy");
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(field);
    window.setTimeout(() => setCopied((cur) => (cur === field ? null : cur)), 1800);
  };

  const jumpToCase = (id: ProjectId) => {
    onClose();
    openProject(id);
  };

  const openViewer = () => {
    onClose();
    openResume();
  };

  const job = experience[0];

  return (
    <div
      className="chrome fixed inset-0 z-[65] flex items-center justify-center bg-black/75 p-2 sm:p-5"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("recruiter.title")}
        className="window-enter flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-accent/45 bg-[rgba(11,13,17,0.98)] shadow-[0_32px_90px_-14px_rgba(0,0,0,0.95)]"
      >
        {/* Cabeçalho */}
        <header className="flex shrink-0 items-start justify-between gap-2.5 border-b border-line/55 px-3.5 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="rounded border border-accent/50 bg-accent/12 px-2 py-0.5 font-mono text-[10px] tracking-[0.16em] text-accent-light uppercase">
                {t("recruiter.title")}
              </span>
              <span className="inline-flex min-w-0 items-center gap-1 font-mono text-[11px] text-ink-muted">
                <MapPin aria-hidden className="size-3 shrink-0 text-accent" />
                <span className="truncate">{t("about.location")}</span>
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-xl font-semibold break-words text-ink sm:text-2xl">
              {profile.name}
            </h2>
            <p className="text-xs leading-snug break-words text-ink-secondary">
              {t("header.role")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("recruiter.close")}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-white/10 hover:text-ink"
          >
            <X aria-hidden className="size-4" />
          </button>
        </header>

        {/* Conteúdo escaneável */}
        <div className="min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto p-3.5 sm:space-y-6 sm:p-5">
          {/* Resumo + Ações de Currículo */}
          <section className="grid min-w-0 gap-3.5 rounded-xl border border-line/55 bg-white/[0.02] p-3.5 sm:gap-4 sm:p-4 md:grid-cols-[1.4fr_1fr]">
            <div className="min-w-0 space-y-2">
              <Eyebrow>{t("recruiter.summaryTitle")}</Eyebrow>
              <p className="text-sm leading-relaxed break-words text-ink">
                {t("about.p1")}
              </p>
              <p className="text-xs leading-relaxed break-words text-ink-secondary">
                {t("about.focusAreas")}
              </p>
              <p className="font-mono text-[10px] leading-relaxed break-words text-accent-light">
                {t("experience.availability")}
              </p>
            </div>
            <div className="flex min-w-0 flex-col justify-between gap-2.5 rounded-xl border border-accent/35 bg-accent/[0.05] p-3 sm:p-3.5">
              <div className="min-w-0">
                <Eyebrow>{t("recruiter.resumeTitle")}</Eyebrow>
                <p className="mt-1 font-mono text-[10px] leading-relaxed break-words text-ink-muted">
                  {t("resumeModal.meta")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={openViewer} className={buttonClass}>
                  <FileText aria-hidden className="size-3.5 shrink-0 text-accent" />
                  <span>{t("recruiter.openResume")}</span>
                </button>
                <a href={RESUME_FILES["pt-BR"]} download className={buttonClass}>
                  <FileDown aria-hidden className="size-3.5 shrink-0 text-accent" />
                  PT-BR
                </a>
                <a href={RESUME_FILES.en} download className={buttonClass}>
                  <FileDown aria-hidden className="size-3.5 shrink-0 text-accent" />
                  EN
                </a>
              </div>
            </div>
          </section>

          {/* Experiência & Formação */}
          <div className="grid min-w-0 gap-3.5 sm:gap-4 md:grid-cols-2">
            <section className="min-w-0 space-y-2.5 rounded-xl border border-line/55 bg-white/[0.02] p-3.5 sm:p-4">
              <div className="flex items-center gap-2">
                <Briefcase aria-hidden className="size-4 shrink-0 text-accent" />
                <Eyebrow>{t("recruiter.experienceTitle")}</Eyebrow>
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-base leading-snug font-semibold break-words text-ink">
                  {job.organization} — {t("experience.current.role")}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] break-words text-ink-muted">
                  {job.location} · {t("experience.current.period")}
                </p>
              </div>
              <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed break-words text-ink-secondary">
                <li>{t("experience.current.b1")}</li>
                <li>{t("experience.current.b2")}</li>
                <li>{t("experience.current.b3")}</li>
                <li>{t("experience.current.b4")}</li>
              </ul>
            </section>

            <section className="min-w-0 space-y-3 rounded-xl border border-line/55 bg-white/[0.02] p-3.5 sm:p-4">
              <div className="flex items-center gap-2">
                <GraduationCap aria-hidden className="size-4 shrink-0 text-accent" />
                <Eyebrow>{t("recruiter.educationTitle")}</Eyebrow>
              </div>
              <ul className="space-y-2.5">
                {education.map((ed) => (
                  <li key={ed.id} className="min-w-0 border-l-2 border-accent/60 pl-3">
                    <p className="text-xs font-medium break-words text-ink">
                      {t(`experience.${ed.textKey}`)}
                    </p>
                    <p className="text-[11px] break-words text-ink-secondary">
                      {ed.institution}
                    </p>
                    <p className="font-mono text-[10px] break-words text-ink-muted">
                      {ed.textKey === "cruzeiro"
                        ? t("experience.cruzeiroNote")
                        : t("experience.etecNote")}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {spokenLanguages.map((l) => (
                  <Chip key={l.id}>{t(`experience.${l.textKey}`)}</Chip>
                ))}
                <Chip>
                  {locale === "pt-BR"
                    ? `${courses.length} cursos`
                    : `${courses.length} courses`}
                </Chip>
              </div>
            </section>
          </div>

          {/* 4 Projetos principais */}
          <section className="min-w-0 space-y-2.5">
            <Eyebrow>{t("recruiter.projectsTitle")}</Eyebrow>
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              {featuredProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex min-w-0 flex-col justify-between gap-2.5 rounded-xl border border-line/55 bg-white/[0.02] p-3 sm:p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-1.5">
                      <h3 className="font-display text-base font-semibold break-words text-ink">
                        {proj.name}
                      </h3>
                      <span className="max-w-full rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] leading-tight break-words text-accent-light">
                        {t(`projects.statuses.${proj.status}`)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed break-words text-ink-secondary">
                      {t(`projects.${proj.textKey}.results` as TKey)}
                    </p>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="min-w-0 flex-1 font-mono text-[10px] leading-relaxed break-words text-ink-muted">
                      {proj.technologies.slice(0, 4).join(" · ")}
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToCase(proj.id)}
                      className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-accent hover:text-accent-light"
                    >
                      {t("recruiter.openCase")}
                      <ArrowUpRight aria-hidden className="size-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Tecnologias por contexto */}
          <section className="min-w-0 space-y-2.5">
            <Eyebrow>{t("recruiter.techTitle")}</Eyebrow>
            <div className="grid min-w-0 gap-2.5 sm:grid-cols-3">
              {TECH_CONTEXTS.map((ctx) => {
                const items = technologies.filter((x) => x.context === ctx);
                return (
                  <div
                    key={ctx}
                    className="min-w-0 rounded-xl border border-line/50 bg-white/[0.02] p-3"
                  >
                    <p className="font-mono text-[10px] tracking-[0.14em] break-words text-accent uppercase">
                      {t(`tech.contexts.${ctx}`)}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed break-words text-ink-secondary">
                      {items
                        .map((x) =>
                          x.levelNote === "basic"
                            ? `${x.name} (${t("tech.levelBasic")})`
                            : x.name,
                        )
                        .join(" · ")}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Contato direto */}
          <section className="min-w-0 space-y-2.5 rounded-xl border border-line/55 bg-white/[0.02] p-3.5 sm:p-4">
            <Eyebrow>{t("recruiter.contactTitle")}</Eyebrow>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyText("email", profile.email)}
                className={`${buttonClass} max-w-full`}
              >
                <Mail aria-hidden className="size-3.5 shrink-0 text-accent" />
                <span className="truncate">{profile.email}</span>
                {copied === "email" ? (
                  <Check aria-hidden className="size-3.5 shrink-0 text-success" />
                ) : (
                  <Copy aria-hidden className="size-3 shrink-0 text-ink-muted" />
                )}
              </button>
              <button
                type="button"
                onClick={() => copyText("phone", profile.phone)}
                className={buttonClass}
              >
                <span>{profile.phone}</span>
                {copied === "phone" ? (
                  <Check aria-hidden className="size-3.5 shrink-0 text-success" />
                ) : (
                  <Copy aria-hidden className="size-3 shrink-0 text-ink-muted" />
                )}
              </button>
              <ExternalLink
                href={profile.linkedin}
                newTabLabel={t("common.newTab")}
                className={buttonClass}
              >
                LinkedIn
              </ExternalLink>
              <a
                href={CONTACT_MAILTO_HREF}
                title={t("contact.emailTooltip")}
                aria-label={t("contact.emailTooltip")}
                className={buttonClass}
              >
                <Mail aria-hidden className="size-3.5 shrink-0 text-accent" />
                <span>{t("contact.sendEmail")}</span>
              </a>
              <ExternalLink
                href={profile.github}
                newTabLabel={t("common.newTab")}
                className={buttonClass}
              >
                GitHub
              </ExternalLink>
            </div>
          </section>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line/45 px-3.5 py-2.5 text-[11px] text-ink-muted sm:px-5">
          <span>{t("recruiter.subtitle")}</span>
          <span className="hidden font-mono text-[10px] sm:inline">
            {t("recruiter.hint")}
          </span>
        </footer>
      </div>
    </div>
  );
}
