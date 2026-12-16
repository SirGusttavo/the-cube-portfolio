"use client";

import { Briefcase, FileText, Mail } from "lucide-react";
import { siGithub } from "simple-icons";
import { CubeCompass } from "@/components/desktop/CubeCompass";
import { useWindows } from "@/contexts/WindowManager";
import { CONTACT_MAILTO_HREF, profile } from "@/data/profile";
import { useI18n } from "@/i18n/I18nProvider";
import type { FaceId } from "@/types/content";
import { BrandIcon } from "./BrandIcon";
import { Logo } from "./Logo";

const iconLinkClass =
  "grid size-9 place-items-center rounded-xl border border-line/65 bg-[rgba(12,14,18,0.85)] text-ink-secondary transition-all hover:border-accent/70 hover:text-accent active:scale-[0.97]";

export function Header({ onSelectFace }: { onSelectFace: (face: FaceId) => void }) {
  const { t } = useI18n();
  const { openResume, openRecruiter } = useWindows();

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-4 sm:py-3.5 md:px-8 md:py-5">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3.5">
        <Logo className="size-7 shrink-0 text-accent sm:size-8 md:size-9" />
        <div className="hidden h-7 w-px shrink-0 bg-line/80 sm:block" aria-hidden />
        <div className="min-w-0 leading-tight">
          <p className="truncate font-display text-xs font-semibold tracking-[0.12em] text-ink uppercase sm:text-sm sm:tracking-[0.18em]">
            {profile.name}
          </p>
          <p className="truncate font-mono text-[9.5px] tracking-[0.14em] text-ink-muted uppercase sm:text-[10px] sm:tracking-[0.18em]">
            <span className="sm:hidden">{t("header.shortRole")}</span>
            <span className="hidden sm:inline">{t("header.role")}</span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <CubeCompass onSelectFace={onSelectFace} />

        {/* Modo Recrutador discreto */}
        <button
          type="button"
          onClick={openRecruiter}
          aria-label={t("header.recruiterAria")}
          title={t("header.recruiterAria")}
          className="chrome pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-xl border border-line/65 bg-[rgba(12,14,18,0.85)] px-2 font-mono text-[11px] text-ink-secondary transition-all hover:border-accent/65 hover:text-ink active:scale-[0.97] sm:px-2.5"
        >
          <Briefcase aria-hidden className="size-3.5 text-accent" />
          <span className="hidden md:inline">{t("header.recruiterCta")}</span>
        </button>

        {/* Visualizador dedicado de currículo (sem download forçado) */}
        <button
          type="button"
          onClick={openResume}
          aria-label={t("header.resumeAria")}
          title={t("header.resumeAria")}
          className="chrome pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-xl border border-accent/55 bg-accent/10 px-2 font-mono text-[11px] font-medium text-ink transition-all hover:bg-accent/20 active:scale-[0.97] sm:px-2.5"
        >
          <FileText aria-hidden className="size-3.5 text-accent" />
          <span>{t("header.resumeCta")}</span>
        </button>

        <nav
          aria-label={t("contact.title")}
          className="pointer-events-auto hidden items-center gap-1.5 md:flex"
        >
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub"
            aria-label={`GitHub (${t("common.newTab")})`}
            className={iconLinkClass}
          >
            <BrandIcon path={siGithub.path} className="size-4" />
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            title="LinkedIn"
            aria-label={`LinkedIn (${t("common.newTab")})`}
            className={iconLinkClass}
          >
            <span aria-hidden className="font-display text-xs leading-none font-bold">
              in
            </span>
          </a>
          <a
            href={CONTACT_MAILTO_HREF}
            title={t("contact.emailTooltip")}
            aria-label={t("contact.emailTooltip")}
            className={`${iconLinkClass} group relative`}
          >
            <Mail aria-hidden className="size-4" />
            <span
              role="tooltip"
              className="pointer-events-none absolute top-full right-0 mt-2 hidden rounded-lg border border-line/70 bg-[rgba(10,12,16,0.96)] px-2.5 py-1 font-mono text-[10px] whitespace-nowrap text-ink opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
            >
              {t("contact.emailTooltip")}
            </span>
          </a>
        </nav>
      </div>
    </header>
  );
}
