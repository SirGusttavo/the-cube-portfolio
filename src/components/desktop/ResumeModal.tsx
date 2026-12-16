"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileDown, FileText, X } from "lucide-react";
import { RESUME_FILES } from "@/components/panels/ExperienceApp";
import { useI18n } from "@/i18n/I18nProvider";
import type { Locale } from "@/i18n";

/**
 * Visualizador dedicado de currículo (PT-BR e EN).
 * Substitui o download automático imediato: permite pré-visualizar o PDF,
 * alternar o idioma, abrir em nova aba ou baixar quando o visitante desejar.
 */
export function ResumeModal({ onClose }: { onClose: () => void }) {
  const { t, locale } = useI18n();
  const [docLocale, setDocLocale] = useState<Locale>(locale);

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

  const pdfUrl = RESUME_FILES[docLocale];

  return (
    <div
      className="chrome fixed inset-0 z-[65] flex items-center justify-center bg-black/72 p-2 sm:p-5"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("resumeModal.title")}
        className="window-enter flex h-[min(92dvh,860px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-accent/45 bg-[rgba(12,14,18,0.98)] shadow-[0_32px_90px_-14px_rgba(0,0,0,0.95)]"
      >
        {/* Cabeçalho */}
        <header className="flex shrink-0 flex-col gap-2.5 border-b border-line/55 px-3.5 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 items-start justify-between gap-2 sm:flex-1">
            <div className="flex min-w-0 items-center gap-2.5">
              <FileText aria-hidden className="size-4 shrink-0 text-accent" />
              <div className="min-w-0">
                <h2 className="truncate font-display text-sm font-semibold text-ink sm:text-base">
                  {t("resumeModal.title")}
                </h2>
                <p className="font-mono text-[10px] tracking-[0.1em] break-words text-ink-muted sm:tracking-[0.12em]">
                  {t("resumeModal.meta")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("resumeModal.close")}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-white/10 hover:text-ink sm:hidden"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Alternância de idioma do PDF */}
            <div
              role="group"
              aria-label={t("taskbar.language")}
              className="flex rounded-lg border border-line/65 bg-black/50 p-0.5 text-[11px]"
            >
              <button
                type="button"
                aria-pressed={docLocale === "pt-BR"}
                onClick={() => setDocLocale("pt-BR")}
                className={`rounded-md px-2.5 py-1 font-mono transition-colors ${
                  docLocale === "pt-BR"
                    ? "bg-accent/20 text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <span className="sm:hidden">PT-BR</span>
                <span className="hidden sm:inline">Português</span>
              </button>
              <button
                type="button"
                aria-pressed={docLocale === "en"}
                onClick={() => setDocLocale("en")}
                className={`rounded-md px-2.5 py-1 font-mono transition-colors ${
                  docLocale === "en"
                    ? "bg-accent/20 text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <span className="sm:hidden">EN</span>
                <span className="hidden sm:inline">English</span>
              </button>
            </div>

            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line/70 px-2.5 text-xs text-ink-secondary transition-colors hover:border-accent hover:text-ink"
            >
              <ExternalLink aria-hidden className="size-3.5 shrink-0 text-accent" />
              <span>{t("resumeModal.openPdf")}</span>
            </a>

            <a
              href={pdfUrl}
              download
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-accent/65 bg-accent/15 px-3 text-xs font-medium text-ink transition-colors hover:bg-accent/25"
            >
              <FileDown aria-hidden className="size-3.5 shrink-0 text-accent" />
              <span>{t("resumeModal.downloadPdf")}</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label={t("resumeModal.close")}
              className="hidden size-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-white/10 hover:text-ink sm:grid"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        </header>

        {/* Pré-visualização embutida do PDF */}
        <div className="min-h-0 flex-1 bg-black/60 p-2 sm:p-3">
          <iframe
            key={pdfUrl}
            src={`${pdfUrl}#view=FitH&navpanes=0`}
            title={`${t("resumeModal.previewTitle")} (${docLocale})`}
            className="h-full w-full rounded-xl border border-line/50 bg-[#1a1c20]"
          />
        </div>

        {/* Rodapé discreto */}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 border-t border-line/45 px-3.5 py-2 text-[11px] text-ink-muted sm:px-5">
          <span>{t("resumeModal.subtitle")}</span>
          <span>{t("resumeModal.fallbackHint")}</span>
        </footer>
      </div>
    </div>
  );
}
