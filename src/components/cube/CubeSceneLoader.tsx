"use client";

import dynamic from "next/dynamic";
import { useEffect, useSyncExternalStore } from "react";
import { faces } from "@/data/faces";
import { useI18n } from "@/i18n/I18nProvider";
import { introStore } from "@/lib/cube/introStore";
import type { FaceId } from "@/types/content";

/**
 * `ssr: false` só é permitido em Client Components (docs do Next). O WebGL não
 * existe no servidor, então a cena carrega apenas no navegador, em chunk separado.
 */
const CubeScene = dynamic(() => import("./CubeScene").then((m) => m.CubeScene), {
  ssr: false,
});

const emptySubscribe = () => () => {};

let cachedWebglSupport: boolean | null = null;
function supportsWebGL(): boolean {
  if (cachedWebglSupport !== null) return cachedWebglSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    cachedWebglSupport = Boolean(gl);
  } catch {
    cachedWebglSupport = false;
  }
  return cachedWebglSupport;
}

/** Alternativa espacial acessível quando o navegador ou dispositivo não suporta WebGL. */
function CubeWebGLFallback({ onSelectFace }: { onSelectFace?: (face: FaceId) => void }) {
  const { t } = useI18n();
  useEffect(() => {
    introStore.finish();
  }, []);
  return (
    <section
      aria-label={t("cube.webglFallbackTitle")}
      className="absolute inset-0 flex items-center justify-center px-4 pt-20 pb-40"
    >
      <div className="w-full max-w-xl space-y-4 rounded-2xl border border-line/60 bg-[rgba(14,16,20,0.92)] p-6 shadow-2xl">
        <div className="space-y-1 text-center">
          <p className="font-mono text-[10px] tracking-[0.26em] text-accent uppercase">
            {t("cube.pillar")} · 3D FALLBACK
          </p>
          <h2 className="font-display text-lg font-semibold text-ink">
            {t("cube.webglFallbackTitle")}
          </h2>
          <p className="text-xs text-ink-secondary">{t("cube.webglFallbackHint")}</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {faces.map((face) => (
            <button
              key={face.id}
              type="button"
              onClick={() => onSelectFace?.(face.id)}
              className="group rounded-xl border border-line/60 bg-white/[0.02] p-3 text-left transition-all hover:border-accent/70 hover:bg-accent/10 active:scale-[0.98]"
            >
              <span className="block font-mono text-[10px] text-accent">
                {String(face.index).padStart(2, "0")} / {face.position.toUpperCase()}
              </span>
              <span className="mt-1 block font-display text-sm font-medium text-ink">
                {t(`faces.${face.id}.label`)}
              </span>
              <span className="mt-0.5 block text-[11px] text-ink-secondary">
                {t(`faces.${face.id}.hint`)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CubeSceneLoader(props: {
  ariaLabel: string;
  onSelectFace?: (face: FaceId) => void;
}) {
  // No servidor devolve true para não renderizar o fallback antes da hidratação.
  const webgl = useSyncExternalStore(emptySubscribe, supportsWebGL, () => true);

  if (!webgl) return <CubeWebGLFallback onSelectFace={props.onSelectFace} />;
  return <CubeScene {...props} />;
}
