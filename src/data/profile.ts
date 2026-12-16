import type { Profile } from "@/types/content";
import data from "./profile.json";

/**
 * Fonte única das informações pessoais. O mesmo `profile.json` é lido pelo
 * gerador de currículos em PDF (scripts/build_resume.mjs).
 */
export const profile: Profile = {
  ...data,
  tagline: "EXPLORE. DISCOVER. BUILD.",
};

export const CONTACT_EMAIL_SUBJECT = "Oportunidade Profissional";

/** Link mailto padronizado com destinatário e assunto predefinidos (sem corpo artificial). */
export const CONTACT_MAILTO_HREF = `mailto:${profile.email}?subject=${encodeURIComponent(CONTACT_EMAIL_SUBJECT)}`;
