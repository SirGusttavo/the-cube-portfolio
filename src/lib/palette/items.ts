import { profile } from "@/data/profile";
import { featuredProjects, projects } from "@/data/projects";
import { LOCALES, type Locale, type TKey, type Translate } from "@/i18n";
import { DIGIT_APPS_BY_APP } from "@/lib/palette/shortcuts";
import { APP_IDS } from "@/lib/windows/reducer";
import type { AppId, ProjectId } from "@/types/content";

export interface PaletteItem {
  id: string;
  label: string;
  group: "apps" | "projects" | "actions" | "language";
  keywords?: string;
  shortcut?: string;
  run: () => void;
}

export interface PaletteActions {
  openApp: (id: AppId) => void;
  openProject: (id: ProjectId) => void;
  openUrl: (url: string) => void;
  setLocale: (locale: Locale) => void;
  openTutorial: () => void;
  openResume: () => void;
  openRecruiter: () => void;
  replayIntro: () => void;
  toggleSound: () => void;
}

/** Tudo que a central pode abrir: áreas, estudos de caso, currículo, Recruiter Mode, abertura, GitHub, som, guia e idioma. */
export function buildPaletteItems(
  t: Translate,
  locale: Locale,
  actions: PaletteActions,
  altLabel: string,
): PaletteItem[] {
  const apps: PaletteItem[] = APP_IDS.map((id) => {
    const digit = DIGIT_APPS_BY_APP[id];
    return {
      id: `app-${id}`,
      group: "apps",
      label: t("palette.openApp", { app: t(`apps.${id}`) }),
      keywords: `${id} ${t(`apps.${id}`)}`,
      shortcut: digit ? `${altLabel}+${digit}` : undefined,
      run: () => actions.openApp(id),
    };
  });

  const projectItems: PaletteItem[] = featuredProjects.map((proj) => ({
    id: `project-${proj.id}`,
    group: "projects",
    label: t("palette.openProject", { project: proj.name }),
    keywords: `${proj.id} ${proj.name} ${proj.technologies.join(" ")}`,
    run: () => actions.openProject(proj.id),
  }));

  const flow = projects.find((p) => p.id === "flow")!;
  const synapse = projects.find((p) => p.id === "synapse")!;
  const actionItems: PaletteItem[] = [
    {
      id: "resume",
      group: "actions",
      label: t("palette.resume", { locale: locale === "pt-BR" ? "PT-BR" : "EN" }),
      keywords: t("palette.resumeKeywords"),
      run: () => actions.openResume(),
    },
    {
      id: "recruiter",
      group: "actions",
      label: t("palette.recruiter"),
      keywords: t("palette.recruiterKeywords"),
      run: () => actions.openRecruiter(),
    },
    {
      id: "replay-intro",
      group: "actions",
      label: t("palette.replayIntro"),
      keywords: t("palette.replayIntroKeywords"),
      run: () => actions.replayIntro(),
    },
    {
      id: "repo",
      group: "actions",
      label: t("palette.repo"),
      keywords: "flow github repositorio repository python automacao",
      run: () => actions.openUrl(flow.repository),
    },
    {
      id: "synapse-repo",
      group: "actions",
      label: t("palette.synapseRepo"),
      keywords: "synapse github ai agent typescript",
      run: () => actions.openUrl(synapse.repository),
    },
    {
      id: "profile",
      group: "actions",
      label: t("palette.profile"),
      keywords: "github perfil profile",
      run: () => actions.openUrl(profile.github),
    },
    {
      id: "tutorial",
      group: "actions",
      label: t("palette.tutorial"),
      keywords: t("palette.tutorialKeywords"),
      run: () => actions.openTutorial(),
    },
    {
      id: "sound",
      group: "actions",
      label: t("palette.toggleSound"),
      keywords: t("palette.soundKeywords"),
      run: () => actions.toggleSound(),
    },
  ];

  const languages: PaletteItem[] = LOCALES.map((l) => ({
    id: `lang-${l}`,
    group: "language",
    label: t("palette.switchTo", { language: t(`language.${l}` as TKey) }),
    keywords: t("palette.languageKeywords"),
    run: () => actions.setLocale(l),
  }));

  return [...apps, ...projectItems, ...actionItems, ...languages];
}
