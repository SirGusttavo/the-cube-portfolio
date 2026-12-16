"use client";

import { useState } from "react";
import { Check, Copy, Mail, MapPin, Phone } from "lucide-react";
import { siGithub } from "simple-icons";
import { BrandIcon } from "@/components/interface/BrandIcon";
import { ExternalLink, buttonClass } from "@/components/interface/ui";
import { CONTACT_MAILTO_HREF, profile } from "@/data/profile";
import { useI18n } from "@/i18n/I18nProvider";
import { sound } from "@/lib/sound";

const row =
  "flex items-center gap-3 rounded-lg border border-line/50 bg-white/[0.02] px-3 py-3 text-sm text-ink transition-colors hover:border-accent/60";

export function ContactApp() {
  const { t } = useI18n();
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);

  const copyText = async (field: "email" | "phone", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      sound.play("copy");
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      /* clipboard indisponível: links continuam clicáveis */
    }
  };

  return (
    <div className="min-w-0 space-y-4 p-4 sm:p-6">
      <p className="text-sm break-words text-ink-secondary">{t("contact.intro")}</p>
      <ul className="space-y-2">
        <li className="flex min-w-0 items-stretch gap-2">
          <a
            href={CONTACT_MAILTO_HREF}
            title={t("contact.emailTooltip")}
            aria-label={t("contact.emailTooltip")}
            className={`${row} min-w-0 flex-1`}
          >
            <Mail aria-hidden className="size-5 shrink-0 text-accent" />
            <span className="min-w-0">
              <span className="block text-[11px] text-ink-muted">
                {t("contact.email")}
              </span>
              <span className="block truncate text-xs sm:text-sm">{profile.email}</span>
            </span>
          </a>
          <button
            type="button"
            onClick={() => copyText("email", profile.email)}
            className={`${buttonClass} shrink-0 px-2.5 sm:px-3`}
            aria-label={t("contact.copyEmail")}
          >
            {copiedField === "email" ? (
              <Check aria-hidden className="size-4 text-success" />
            ) : (
              <Copy aria-hidden className="size-4" />
            )}
            <span aria-live="polite" className="hidden sm:inline">
              {copiedField === "email" ? t("common.copied") : t("common.copy")}
            </span>
          </button>
        </li>

        <li className="flex min-w-0 items-stretch gap-2">
          <a
            href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
            className={`${row} min-w-0 flex-1`}
          >
            <Phone aria-hidden className="size-5 shrink-0 text-accent" />
            <span className="min-w-0">
              <span className="block text-[11px] text-ink-muted">
                {t("contact.phone")}
              </span>
              <span className="block truncate text-xs sm:text-sm">{profile.phone}</span>
            </span>
          </a>
          <button
            type="button"
            onClick={() => copyText("phone", profile.phone)}
            className={`${buttonClass} shrink-0 px-2.5 sm:px-3`}
            aria-label={t("contact.copyPhone")}
          >
            {copiedField === "phone" ? (
              <Check aria-hidden className="size-4 text-success" />
            ) : (
              <Copy aria-hidden className="size-4" />
            )}
            <span aria-live="polite" className="hidden sm:inline">
              {copiedField === "phone" ? t("common.copied") : t("common.copy")}
            </span>
          </button>
        </li>

        <li className={row}>
          <MapPin aria-hidden className="size-5 shrink-0 text-accent" />
          <span className="min-w-0">
            <span className="block text-[11px] text-ink-muted">
              {t("contact.location")}
            </span>
            <span className="block truncate">{profile.location}</span>
          </span>
        </li>

        <li>
          <ExternalLink
            href={profile.linkedin}
            newTabLabel={t("common.newTab")}
            className={row}
          >
            <span
              aria-hidden
              className="grid size-5 place-items-center font-display text-sm font-bold text-accent"
            >
              in
            </span>
            {t("contact.linkedin")}
          </ExternalLink>
        </li>
        <li>
          <ExternalLink
            href={profile.github}
            newTabLabel={t("common.newTab")}
            className={row}
          >
            <BrandIcon path={siGithub.path} className="size-5 text-accent" />
            {t("contact.github")}
          </ExternalLink>
        </li>
      </ul>
    </div>
  );
}
