"use client";

import { AlertTriangle, CheckCircle2, GitFork, RefreshCw } from "lucide-react";
import { Chip, ExternalLink, buttonClass } from "@/components/interface/ui";
import { projects } from "@/data/projects";
import { useGithubRepos } from "@/hooks/useGithubRepos";
import { useI18n } from "@/i18n/I18nProvider";
import type { RepoSummary } from "@/lib/github";

/** Reserva quando a API falha e não há cache: apenas repositórios públicos verificados. */
const localFallback: RepoSummary[] = Array.from(
  new Map(
    projects
      .filter((p) => p.repository.split("/").length > 4)
      .map((p) => [
        p.repository,
        {
          name: p.repoName,
          url: p.repository,
          description: null,
          language: p.technologies[0] ?? null,
          updatedAt: "",
          homepage: p.demoUrl ?? null,
          fork: false,
        },
      ]),
  ).values(),
);

export function GithubPanel() {
  const { t, locale } = useI18n();
  const { result, refreshing, refresh, retry } = useGithubRepos();
  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, opts).format(new Date(iso));

  if (result === null) {
    return (
      <p role="status" className="text-sm text-ink-secondary">
        {t("github.loading")}
      </p>
    );
  }

  const repos = result.status === "error" ? localFallback : result.repos;

  return (
    <div className="min-w-0 space-y-3">
      {/* Barra de status e atualização manual */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-line/55 bg-white/[0.02] px-3 py-2.5 sm:px-3.5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-xs">
          {result.status === "ok" && (
            <>
              <CheckCircle2 aria-hidden className="size-3.5 shrink-0 text-success" />
              <span className="font-medium text-ink">
                {result.source === "live" ? t("github.connected") : t("github.cached")}
              </span>
              <span className="font-mono text-[11px] break-words text-ink-muted">
                ·{" "}
                {t("github.lastSync", {
                  when: fmt(result.fetchedAt, {
                    dateStyle: "short",
                    timeStyle: "short",
                  }),
                })}
              </span>
            </>
          )}
          {result.status === "stale" && (
            <span className="font-mono text-[11px] break-words text-accent-light">
              {t("github.stale", {
                when: fmt(result.fetchedAt, {
                  dateStyle: "medium",
                  timeStyle: "short",
                }),
              })}
            </span>
          )}
          {result.status === "error" && (
            <span className="text-xs break-words text-ink-secondary">
              {t("github.fallback")}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={refresh}
          className={`${buttonClass} shrink-0 disabled:opacity-60`}
        >
          <RefreshCw
            aria-hidden
            className={`size-3.5 shrink-0 text-accent ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? t("github.updating") : t("github.update")}
        </button>
      </div>

      {result.status !== "ok" && (
        <div
          role="alert"
          className="flex gap-2 rounded-lg border border-accent/40 bg-accent/5 p-3 text-xs break-words text-ink-secondary"
        >
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-ink">{t(`github.errors.${result.error}`)}</p>
            <p>
              {result.status === "stale"
                ? t("github.stale", {
                    when: fmt(result.fetchedAt, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }),
                  })
                : t("github.fallback")}
            </p>
            <button type="button" onClick={retry} className={`${buttonClass} mt-1`}>
              {t("common.retry")}
            </button>
          </div>
        </div>
      )}

      {repos.length === 0 ? (
        <p className="text-sm text-ink-secondary">{t("github.none")}</p>
      ) : (
        <ul className="space-y-2">
          {repos.map((r) => (
            <li
              key={r.url}
              className="min-w-0 rounded-lg border border-line/50 bg-white/[0.02] p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <ExternalLink
                  href={r.url}
                  newTabLabel={t("common.newTab")}
                  className="text-sm font-medium break-all text-ink hover:text-accent"
                >
                  {r.name}
                </ExternalLink>
                {r.language && <Chip>{r.language}</Chip>}
                {r.fork && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-line/70 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                    <GitFork aria-hidden className="size-3 shrink-0" />
                    {t("github.fork")}
                  </span>
                )}
                {r.homepage && (
                  <ExternalLink
                    href={r.homepage}
                    newTabLabel={t("common.newTab")}
                    className="rounded-md border border-success/40 bg-success/10 px-2 py-0.5 font-mono text-[10px] text-success hover:bg-success/20"
                  >
                    {t("github.homepage")}
                  </ExternalLink>
                )}
              </div>
              {r.description && (
                <p className="mt-1 text-xs break-words text-ink-secondary">
                  {r.description}
                </p>
              )}
              {r.updatedAt && (
                <p className="mt-1 font-mono text-[11px] text-ink-muted">
                  {t("github.updated", {
                    date: fmt(r.updatedAt, { dateStyle: "medium" }),
                  })}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
