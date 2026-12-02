"use client";

import { ArrowUpRight, MapPin } from "lucide-react";
import { Eyebrow, buttonClass } from "@/components/interface/ui";
import { useWindows } from "@/contexts/WindowManager";
import { profile } from "@/data/profile";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Painel ABOUT — posicionamento profissional e foco de carreira.
 * Mantém a trajetória detalhada em `ExperienceApp` e os estudos de caso em
 * `ProjectsApp`, evitando duplicação entre painéis.
 */
export function AboutApp() {
  const { t } = useI18n();
  const { open, openResume } = useWindows();
  const [first, ...rest] = profile.name.split(" ");
  return (
    <article className="min-w-0 space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Eyebrow>{t("header.role")}</Eyebrow>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
          <MapPin aria-hidden className="size-3.5 shrink-0 text-accent" />
          {t("about.location")}
        </span>
      </div>
      <h3 className="font-display text-2xl leading-tight font-semibold break-words text-ink sm:text-3xl">
        {first} <span className="text-accent">{rest.join(" ")}</span>
      </h3>
      <p className="text-sm leading-relaxed break-words text-ink">{t("about.p1")}</p>
      <p className="text-sm leading-relaxed break-words text-ink-secondary">
        {t("about.p2")}
      </p>
      <p className="text-sm leading-relaxed break-words text-ink-secondary">
        {t("about.p3")}
      </p>

      <section className="rounded-xl border border-line/55 bg-white/[0.02] p-3.5">
        <Eyebrow>{t("about.focusTitle")}</Eyebrow>
        <p className="mt-1.5 text-xs leading-relaxed break-words text-ink-secondary">
          {t("about.focusAreas")}
        </p>
      </section>

      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" onClick={() => open("experience")} className={buttonClass}>
          {t("about.ctaExperience")}
          <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-accent" />
        </button>
        <button type="button" onClick={() => open("projects")} className={buttonClass}>
          {t("about.ctaProjects")}
          <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-accent" />
        </button>
        <button type="button" onClick={openResume} className={buttonClass}>
          {t("recruiter.openResume")}
          <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-accent" />
        </button>
      </div>
    </article>
  );
}
