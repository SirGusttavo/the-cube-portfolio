"use client";

import { useEffect, useRef, useState } from "react";
import { interaction } from "@/lib/cube/interactionStore";

/**
 * Digital Observatory — atmosfera espacial discreta ao redor do cubo.
 *
 * - Camada atmosférica: gradientes radiais profundos, halo quente central atrás
 *   da composição 3D e vinheta periférica.
 * - Camada geométrica SVG: anéis orbitais sutis, arcos de precisão com marcações
 *   angulares e pontos nodais discretos (sem chuva de partículas ou excessos).
 * - Reatividade leve: parallax via CSS custom properties (`--obs-x`, `--obs-y`)
 *   atualizado por `requestAnimationFrame` sem re-renderizar React, além de
 *   resposta sutil ao hover/interação no cubo.
 */
export function BackgroundGrid() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [engaged, setEngaged] = useState(false);

  useEffect(() => {
    const unsubscribe = interaction.subscribe(() => {
      const next = interaction.getHoverFace() !== null || interaction.dragging;
      setEngaged((prev) => (prev === next ? prev : next));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia?.("(pointer: coarse)").matches) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let raf = 0;

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      el.style.setProperty("--obs-x", `${curX.toFixed(2)}px`);
      el.style.setProperty("--obs-y", `${curY.toFixed(2)}px`);
      if (Math.abs(targetX - curX) > 0.05 || Math.abs(targetY - curY) > 0.05) {
        raf = window.requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetX = nx * -16;
      targetY = ny * -12;
      if (!raf) raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={
        {
          "--obs-x": "0px",
          "--obs-y": "0px",
        } as React.CSSProperties
      }
    >
      {/* 1. Profundidade atmosférica + vinheta */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 68% at 50% 48%, rgba(20, 24, 34, 0.92) 0%, rgba(9, 11, 16, 0.96) 52%, var(--color-bg) 100%)",
        }}
      />

      {/* 2. Halo atrás do cubo com resposta suave à interação */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: engaged ? 0.95 : 0.62,
          transform:
            "translate3d(calc(var(--obs-x) * 0.45), calc(var(--obs-y) * 0.45), 0)",
          background:
            "radial-gradient(circle 420px at 50% 48%, rgba(255, 121, 0, 0.11) 0%, rgba(255, 121, 0, 0.03) 42%, transparent 72%)",
        }}
      />

      {/* 3. Micro-grade arquitetônica quase imperceptível */}
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at center, black 22%, transparent 74%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 22%, transparent 74%)",
        }}
      />

      {/* 4. Camada geométrica do Digital Observatory (anéis orbitais, arcos e nodos) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-opacity duration-700"
        style={{
          opacity: engaged ? 0.56 : 0.4,
          transform: "translate3d(var(--obs-x), var(--obs-y), 0)",
        }}
      >
        <defs>
          <radialGradient id="obs-ring-fade" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stopColor="#ff7900" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#6b7485" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#6b7485" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform="translate(720 432)" fill="none">
          {/* Anéis orbitais concêntricos de precisão */}
          <circle
            r="245"
            stroke="url(#obs-ring-fade)"
            strokeWidth="0.75"
            strokeDasharray="3 9"
          />
          <circle r="350" stroke="#3a4150" strokeOpacity="0.45" strokeWidth="0.7" />
          <circle
            r="485"
            stroke="#2c323f"
            strokeOpacity="0.38"
            strokeWidth="0.65"
            strokeDasharray="2 14"
          />

          {/* Arcos geométricos parciais (quadrantes de observatório) */}
          <path
            d="M -292 -196 A 350 350 0 0 1 196 -292"
            stroke="#ff7900"
            strokeOpacity={engaged ? "0.42" : "0.24"}
            strokeWidth="1.15"
          />
          <path
            d="M 292 196 A 350 350 0 0 1 -196 292"
            stroke="#ff7900"
            strokeOpacity="0.2"
            strokeWidth="1"
          />

          {/* Eixos cardeais curtos */}
          <line
            x1="-540"
            y1="0"
            x2="-375"
            y2="0"
            stroke="#3f4756"
            strokeOpacity="0.35"
            strokeWidth="0.7"
          />
          <line
            x1="375"
            y1="0"
            x2="540"
            y2="0"
            stroke="#3f4756"
            strokeOpacity="0.35"
            strokeWidth="0.7"
          />
          <line
            x1="0"
            y1="-390"
            x2="0"
            y2="-280"
            stroke="#3f4756"
            strokeOpacity="0.3"
            strokeWidth="0.7"
          />

          {/* Conexões e pontos luminosos discretos (constelação técnica mínima) */}
          <polyline
            points="-460,-230 -340,-145 -245,-190"
            stroke="#4c5566"
            strokeOpacity="0.32"
            strokeWidth="0.65"
          />
          <polyline
            points="470,210 355,140 280,225"
            stroke="#4c5566"
            strokeOpacity="0.3"
            strokeWidth="0.65"
          />

          <circle cx="-340" cy="-145" r="2.2" fill="#ff7900" fillOpacity="0.68" />
          <circle cx="-460" cy="-230" r="1.5" fill="#9aa4b5" fillOpacity="0.5" />
          <circle cx="-245" cy="-190" r="1.5" fill="#9aa4b5" fillOpacity="0.45" />
          <circle cx="355" cy="140" r="2.2" fill="#ff7900" fillOpacity="0.62" />
          <circle cx="470" cy="210" r="1.5" fill="#9aa4b5" fillOpacity="0.48" />
          <circle cx="280" cy="225" r="1.4" fill="#9aa4b5" fillOpacity="0.4" />
          <circle cx="290" cy="-235" r="1.7" fill="#ff9a3c" fillOpacity="0.5" />
          <circle cx="-395" cy="195" r="1.6" fill="#9aa4b5" fillOpacity="0.42" />
        </g>
      </svg>
    </div>
  );
}
