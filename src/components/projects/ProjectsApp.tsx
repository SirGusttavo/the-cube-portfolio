"use client";

import { useState, type KeyboardEvent } from "react";
import {
  Code2,
  ExternalLink as ExternalLinkIcon,
  FileText,
  Info,
  Layers,
  PlayCircle,
  RefreshCw,
} from "lucide-react";
import { Chip, Eyebrow, ExternalLink, buttonClass } from "@/components/interface/ui";
import { useWindows } from "@/contexts/WindowManager";
import { complementaryProjects, featuredProjects, projects } from "@/data/projects";
import { useGithubRepos } from "@/hooks/useGithubRepos";
import { useI18n } from "@/i18n/I18nProvider";
import type { TKey } from "@/i18n";
import type { Project, ProjectId, ProjectViewTab } from "@/types/content";
import { ArchitectureExplorer } from "./ArchitectureExplorer";
import { GithubPanel } from "./GithubPanel";
import { ProjectDemo } from "./ProjectDemos";
import { SynapseOverview } from "./SynapseOverview";

const TABS = [
  ...featuredProjects.map((p) => p.id),
  ...complementaryProjects.map((p) => p.id),
  "github",
] as const;

type TabId = (typeof TABS)[number];

const textKey = (
  p: Project,
  field:
    | "tagline"
    | "summary"
    | "problem"
    | "solution"
    | "features"
    | "participation"
    | "results",
) => `projects.${p.textKey}.${field}` as TKey;

/**
 * Project Explorer — estudo de caso completo com separação explícita de:
 * - Overview (estudo de caso)
 * - Architecture (fluxo interativo clicável)
 * - Live Demo (deploy verificado ou simulação conceitual transparente)
 * - Source Code (integração GitHub com atualização manual + metadados)
 */
export function ProjectsApp() {
  const { t } = useI18n();
  const { activeProject, activeProjectTab, setActiveProject, setActiveProjectTab } =
    useWindows();
  const [showGithub, setShowGithub] = useState(false);

  const tab: TabId = showGithub ? "github" : activeProject;

  const selectTab = (id: TabId) => {
    if (id === "github") {
      setShowGithub(true);
    } else {
      setShowGithub(false);
      setActiveProject(id as ProjectId, "overview");
    }
  };

  // Navegação por setas entre abas (padrão WAI-ARIA tabs).
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.indexOf(tab);
    const next =
      e.key === "ArrowRight"
        ? i + 1
        : e.key === "ArrowLeft"
          ? i - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? TABS.length - 1
              : null;
    if (next === null) return;
    e.preventDefault();
    const id = TABS[(next + TABS.length) % TABS.length];
    selectTab(id);
    document.getElementById(`ptab-${id}`)?.focus();
  };

  const project = projects.find((p) => p.id === tab);

  return (
    <div className="flex h-full flex-col">
      <div
        role="tablist"
        aria-label={t("projects.tabsLabel")}
        onKeyDown={onTabKey}
        className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-line/45 px-3 pt-2"
      >
        {featuredProjects.map((p) => {
          const active = tab === p.id;
          return (
            <button
              key={p.id}
              id={`ptab-${p.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls="ppanel"
              tabIndex={active ? 0 : -1}
              onClick={() => selectTab(p.id)}
              className={`shrink-0 rounded-t-lg border-b-2 px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? "border-accent text-ink"
                  : "border-transparent text-ink-secondary hover:text-ink"
              }`}
            >
              {p.name}
            </button>
          );
        })}

        <span aria-hidden className="mx-1 h-4 w-px shrink-0 bg-line/60" />

        {complementaryProjects.map((p) => {
          const active = tab === p.id;
          return (
            <button
              key={p.id}
              id={`ptab-${p.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls="ppanel"
              tabIndex={active ? 0 : -1}
              onClick={() => selectTab(p.id)}
              className={`shrink-0 rounded-t-lg border-b-2 px-2.5 py-2 text-xs whitespace-nowrap transition-colors ${
                active
                  ? "border-accent text-ink"
                  : "border-transparent text-ink-muted hover:text-ink-secondary"
              }`}
            >
              {p.name}
            </button>
          );
        })}

        <button
          id="ptab-github"
          role="tab"
          type="button"
          aria-selected={tab === "github"}
          aria-controls="ppanel"
          tabIndex={tab === "github" ? 0 : -1}
          onClick={() => selectTab("github")}
          className={`shrink-0 rounded-t-lg border-b-2 px-2.5 py-2 text-xs whitespace-nowrap transition-colors ${
            tab === "github"
              ? "border-accent text-ink"
              : "border-transparent text-ink-muted hover:text-ink-secondary"
          }`}
        >
          GitHub
        </button>
      </div>

      <div
        id="ppanel"
        role="tabpanel"
        aria-labelledby={`ptab-${tab}`}
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-3.5 sm:p-5"
      >
        {tab === "github" ? (
          <>
            <Eyebrow>{t("github.title")}</Eyebrow>
            <div className="mt-3">
              <GithubPanel />
            </div>
          </>
        ) : project ? (
          <ProjectExplorerView
            project={project}
            subtab={activeProjectTab}
            onChangeSubtab={setActiveProjectTab}
          />
        ) : null}
      </div>
    </div>
  );
}

function ProjectExplorerView({
  project,
  subtab,
  onChangeSubtab,
}: {
  project: Project;
  subtab: ProjectViewTab;
  onChangeSubtab: (tab: ProjectViewTab) => void;
}) {
  const { t } = useI18n();
  const statusAccent =
    project.status === "awarded" || project.status === "active"
      ? "border-accent/50 bg-accent/12 text-accent-light"
      : project.status === "live"
        ? "border-success/45 bg-success/10 text-success"
        : "border-line/70 bg-white/[0.04] text-ink-secondary";

  const availableTabs: Array<{
    id: ProjectViewTab;
    label: string;
    icon: typeof FileText;
  }> = [
    { id: "overview", label: t("projects.subtabs.overview"), icon: FileText },
    ...(project.architectureAvailable
      ? [
          {
            id: "architecture" as const,
            label: t("projects.subtabs.architecture"),
            icon: Layers,
          },
        ]
      : []),
    ...(project.demo || project.demoUrl
      ? [{ id: "demo" as const, label: t("projects.subtabs.demo"), icon: PlayCircle }]
      : []),
    { id: "source", label: t("projects.subtabs.source"), icon: Code2 },
  ];

  const effectiveTab = availableTabs.some((x) => x.id === subtab) ? subtab : "overview";

  return (
    <article className="min-w-0 space-y-4 sm:space-y-5">
      {/* Cabeçalho do projeto */}
      <header className="relative min-w-0 overflow-hidden rounded-xl border border-line/60 bg-gradient-to-br from-white/[0.04] via-black/40 to-accent/[0.07] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <Eyebrow>{t(`projects.kinds.${project.kind}`)}</Eyebrow>
          <span
            className={`max-w-full rounded-md border px-2 py-0.5 font-mono text-[10px] leading-tight break-words ${statusAccent}`}
          >
            {t(`projects.statuses.${project.status}`)}
          </span>
        </div>
        <h3 className="mt-2 font-display text-xl font-semibold break-words text-ink sm:text-2xl">
          {project.name}
        </h3>
        <p className="mt-0.5 text-sm leading-snug break-words text-ink-secondary">
          {t(textKey(project, "tagline"))}
        </p>

        {/* Sub-navegação do Project Explorer: Overview · Architecture · Live Demo · Source Code */}
        <div
          role="group"
          aria-label={t("projects.subtabs.label")}
          className="mt-3.5 flex flex-wrap gap-1.5"
        >
          {availableTabs.map((item) => {
            const Icon = item.icon;
            const active = effectiveTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeSubtab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-all active:scale-[0.98] ${
                  active
                    ? "border-accent bg-accent/18 text-ink"
                    : "border-line/60 bg-black/35 text-ink-secondary hover:border-accent/55 hover:text-ink"
                }`}
              >
                <Icon
                  aria-hidden
                  className={`size-3.5 shrink-0 ${active ? "text-accent" : "text-ink-muted"}`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {effectiveTab === "overview" && (
        <ProjectOverviewTab project={project} onChangeSubtab={onChangeSubtab} />
      )}

      {effectiveTab === "architecture" && <ArchitectureExplorer project={project} />}

      {effectiveTab === "demo" && (
        <ProjectDemoTab project={project} onChangeSubtab={onChangeSubtab} />
      )}

      {effectiveTab === "source" && <ProjectSourceTab project={project} />}
    </article>
  );
}

const VISCONF_COLLABORATOR = {
  name: "João Pedro Gama",
  linkedinUrl: "https://www.linkedin.com/in/jo%C3%A3o-pedro-53335522b/",
} as const;

function ProjectOverviewTab({
  project,
  onChangeSubtab,
}: {
  project: Project;
  onChangeSubtab: (tab: ProjectViewTab) => void;
}) {
  const { t } = useI18n();
  if (project.id === "synapse") {
    return <SynapseOverview project={project} onChangeSubtab={onChangeSubtab} />;
  }
  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <div className="min-w-0 space-y-2">
        <p className="text-sm leading-relaxed break-words text-ink">
          {t(textKey(project, "summary"))}
        </p>

        {project.id === "visconf" && (
          <p className="text-sm leading-relaxed break-words text-ink-secondary">
            {t("projects.visconf.collabBefore")}
            <a
              href={VISCONF_COLLABORATOR.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex cursor-pointer items-center gap-1 font-medium text-accent underline decoration-accent/45 underline-offset-4 transition-all hover:text-accent-light hover:decoration-accent hover:drop-shadow-[0_0_8px_rgba(255,121,0,0.45)]"
            >
              <span>{VISCONF_COLLABORATOR.name}</span>
              <ExternalLinkIcon
                aria-hidden
                className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
              <span className="sr-only"> ({t("common.newTab")})</span>
            </a>
            {t("projects.visconf.collabAfter")}
          </p>
        )}
      </div>

      {project.id === "flow" && (
        <p
          role="note"
          className="flex gap-2 rounded-lg border border-accent/40 bg-accent/5 p-3 text-xs leading-relaxed break-words text-ink-secondary"
        >
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
          <span className="min-w-0 flex-1">{t("projects.flow.notice")}</span>
        </p>
      )}

      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <section className="min-w-0 space-y-1 rounded-xl border border-line/50 bg-white/[0.02] p-3 sm:p-3.5">
          <Eyebrow>{t("projects.labels.problem")}</Eyebrow>
          <p className="text-xs leading-relaxed break-words text-ink-secondary">
            {t(textKey(project, "problem"))}
          </p>
        </section>
        <section className="min-w-0 space-y-1 rounded-xl border border-line/50 bg-white/[0.02] p-3 sm:p-3.5">
          <Eyebrow>{t("projects.labels.solution")}</Eyebrow>
          <p className="text-xs leading-relaxed break-words text-ink-secondary">
            {t(textKey(project, "solution"))}
          </p>
        </section>
      </div>

      {/* Resumo visual / módulos */}
      <ProjectDemo project={project} />

      <section className="min-w-0 space-y-1.5">
        <Eyebrow>{t("projects.labels.features")}</Eyebrow>
        <p className="text-xs leading-relaxed break-words text-ink-secondary">
          {t(textKey(project, "features"))}
        </p>
      </section>

      <section
        aria-label={t("projects.labels.technologies")}
        className="min-w-0 space-y-2"
      >
        <Eyebrow>{t("projects.labels.technologies")}</Eyebrow>
        <ul className="flex flex-wrap gap-1.5">
          {project.technologies.map((name) => (
            <li key={name}>
              <Chip>{name}</Chip>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <section className="min-w-0 space-y-1 rounded-xl border border-line/50 bg-white/[0.02] p-3 sm:p-3.5">
          <Eyebrow>{t("projects.labels.participation")}</Eyebrow>
          <p className="text-xs leading-relaxed break-words text-ink-secondary">
            {t(textKey(project, "participation"))}
          </p>
        </section>
        <section className="min-w-0 space-y-1 rounded-xl border border-accent/35 bg-accent/[0.04] p-3 sm:p-3.5">
          <Eyebrow>{t("projects.labels.results")}</Eyebrow>
          <p className="text-xs leading-relaxed break-words text-ink">
            {t(textKey(project, "results"))}
          </p>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap gap-2">
          <ExternalLink
            href={project.repository}
            newTabLabel={t("common.newTab")}
            className={buttonClass}
          >
            {t("common.viewRepo")}
          </ExternalLink>
          {project.architectureAvailable && (
            <button
              type="button"
              onClick={() => onChangeSubtab("architecture")}
              className={buttonClass}
            >
              <Layers aria-hidden className="size-3.5 shrink-0 text-accent" />
              {t("projects.explorer.openArchitecture")}
            </button>
          )}
          {project.demoUrl && (
            <ExternalLink
              href={project.demoUrl}
              newTabLabel={t("common.newTab")}
              className={buttonClass}
            >
              {t("projects.explorer.openLiveDemo")}
            </ExternalLink>
          )}
        </div>
        {project.id === "flow" && (
          <p className="text-[11px] break-words text-ink-muted">
            {t("projects.flow.resultsNote")}
          </p>
        )}
      </div>
    </div>
  );
}

function ProjectDemoTab({
  project,
  onChangeSubtab,
}: {
  project: Project;
  onChangeSubtab: (tab: ProjectViewTab) => void;
}) {
  const { t } = useI18n();
  const badgeLabel =
    project.deploymentStatus === "live"
      ? t("projects.explorer.liveBadge")
      : project.deploymentStatus === "local-cli"
        ? t("projects.explorer.localCliBadge")
        : t("projects.explorer.conceptualBadge");

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-line/55 bg-white/[0.02] p-3 sm:px-3.5 sm:py-2.5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span
            className={`inline-block max-w-full shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] leading-tight ${
              project.deploymentStatus === "live"
                ? "border-success/45 bg-success/10 text-success"
                : "border-accent/40 bg-accent/10 text-accent-light"
            }`}
          >
            {badgeLabel}
          </span>
          <p
            className={`min-w-0 text-xs text-ink-secondary ${
              project.demoUrl ? "break-all" : "break-words"
            }`}
          >
            {project.demoUrl ? project.demoUrl : t("projects.explorer.noHostedDemo")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {project.demoUrl && (
            <ExternalLink
              href={project.demoUrl}
              newTabLabel={t("common.newTab")}
              className={buttonClass}
            >
              {t("projects.explorer.openLiveDemo")}
            </ExternalLink>
          )}
          {project.architectureAvailable && (
            <button
              type="button"
              onClick={() => onChangeSubtab("architecture")}
              className={buttonClass}
            >
              <Layers aria-hidden className="size-3.5 shrink-0 text-accent" />
              {t("projects.explorer.openArchitecture")}
            </button>
          )}
        </div>
      </div>

      <ProjectDemo project={project} />
    </div>
  );
}

function ProjectSourceTab({ project }: { project: Project }) {
  const { t, locale } = useI18n();
  const { result, refreshing, refresh } = useGithubRepos();

  const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, opts).format(new Date(iso));

  const liveRepo =
    result && result.status !== "error"
      ? result.repos.find((r) => r.name.toLowerCase() === project.repoName.toLowerCase())
      : undefined;

  const statusLine =
    result === null
      ? t("github.loading")
      : result.status === "ok"
        ? result.source === "live"
          ? t("projects.explorer.sourceLive")
          : t("projects.explorer.sourceCache")
        : result.status === "stale"
          ? t("github.stale", {
              when: fmt(result.fetchedAt, { dateStyle: "medium", timeStyle: "short" }),
            })
          : t("projects.explorer.repoNotFound");

  return (
    <div className="min-w-0 space-y-4">
      <section className="min-w-0 space-y-3 rounded-xl border border-line/60 bg-white/[0.02] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <Eyebrow>{t("projects.explorer.repoStatus")}</Eyebrow>
            <p className="font-mono text-xs break-all text-ink">{project.repoName}</p>
            <p className="text-[11px] break-words text-ink-secondary">{statusLine}</p>
          </div>
          <button
            type="button"
            disabled={refreshing}
            onClick={refresh}
            className={`${buttonClass} disabled:opacity-60`}
          >
            <RefreshCw
              aria-hidden
              className={`size-3.5 shrink-0 text-accent ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing
              ? t("projects.explorer.updating")
              : t("projects.explorer.updateFromGithub")}
          </button>
        </div>

        {project.id === "visconf" && (
          <p className="flex gap-2 rounded-lg border border-accent/35 bg-accent/[0.05] p-2.5 text-xs leading-relaxed break-words text-ink-secondary">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
            <span className="min-w-0 flex-1">
              {t("projects.explorer.visconfRepoNote")}
            </span>
          </p>
        )}

        <dl className="grid min-w-0 gap-3 rounded-lg border border-line/50 bg-black/35 p-3 text-xs sm:grid-cols-2 sm:p-3.5">
          <div className="min-w-0">
            <dt className="font-mono text-[10px] text-ink-muted uppercase">
              {t("projects.explorer.repoLanguage")}
            </dt>
            <dd className="mt-0.5 break-words text-ink">
              {liveRepo?.language ?? project.technologies[0]}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-mono text-[10px] text-ink-muted uppercase">
              {t("projects.explorer.repoUpdated")}
            </dt>
            <dd className="mt-0.5 font-mono break-words text-ink">
              {liveRepo?.updatedAt
                ? fmt(liveRepo.updatedAt, { dateStyle: "medium" })
                : "—"}
            </dd>
          </div>
          {liveRepo?.description && (
            <div className="min-w-0 sm:col-span-2">
              <dt className="font-mono text-[10px] text-ink-muted uppercase">
                {t("projects.explorer.repoDescription")}
              </dt>
              <dd className="mt-0.5 break-words text-ink-secondary">
                {liveRepo.description}
              </dd>
            </div>
          )}
        </dl>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <ExternalLink
            href={liveRepo?.url ?? project.repository}
            newTabLabel={t("common.newTab")}
            className={buttonClass}
          >
            {t("common.viewRepo")}
          </ExternalLink>
          {(liveRepo?.homepage ?? project.demoUrl) && (
            <ExternalLink
              href={(liveRepo?.homepage ?? project.demoUrl)!}
              newTabLabel={t("common.newTab")}
              className={buttonClass}
            >
              <ExternalLinkIcon aria-hidden className="size-3.5 shrink-0 text-accent" />
              {t("projects.explorer.openLiveDemo")}
            </ExternalLink>
          )}
        </div>
      </section>
    </div>
  );
}
