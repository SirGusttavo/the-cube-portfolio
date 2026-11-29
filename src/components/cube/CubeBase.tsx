"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CanvasTexture } from "three";
import type { Group } from "three";
import { BASE_Y } from "@/lib/cube/constants";
import { introStore } from "@/lib/cube/introStore";
import { palette } from "@/lib/palette";

const TICK_ANGLES = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

/**
 * Base mecânica industrial sob o cubo:
 * - Colar metálico chanfrado escuro + 8 marcações de precisão + 1 anel laranja fino.
 * - Reduz o excesso de elipses luminosas e sobe suavemente na Fase 3 da abertura.
 */
export function CubeBase() {
  const groupRef = useRef<Group>(null);

  const glow = useMemo(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    g.addColorStop(0, "rgba(255,121,0,0.38)");
    g.addColorStop(0.45, "rgba(255,121,0,0.09)");
    g.addColorStop(1, "rgba(255,121,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new CanvasTexture(canvas);
  }, []);

  useEffect(() => () => glow.dispose(), [glow]);

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    const p = introStore.getProgress();
    if (p < 0.45) {
      g.visible = false;
      return;
    }
    g.visible = true;
    const t = Math.min(1, (p - 0.45) / 0.21);
    const eased = 1 - Math.pow(1 - t, 3);
    g.position.y = BASE_Y - (1 - eased) * 0.48;
    g.scale.setScalar(0.84 + eased * 0.16);
  });

  return (
    <group ref={groupRef} position={[0, BASE_Y, 0]}>
      {/* Halo de projeção contido */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[3.4, 64]} />
        <meshBasicMaterial
          map={glow}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>

      {/* Colar mecânico metálico escuro */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.18, 2.52, 64]} />
        <meshStandardMaterial
          color="#1d222b"
          metalness={0.82}
          roughness={0.36}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Anel de precisão laranja único */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[2.32, 2.36, 96]} />
        <meshBasicMaterial
          color={palette.accent}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </mesh>

      {/* 8 marcações radiais mecânicas */}
      {TICK_ANGLES.map((angle) => (
        <mesh
          key={angle}
          position={[Math.cos(angle) * 2.48, 0.018, Math.sin(angle) * 2.48]}
          rotation={[0, -angle, 0]}
        >
          <boxGeometry args={[0.16, 0.022, 0.035]} />
          <meshStandardMaterial
            color="#353c48"
            metalness={0.8}
            roughness={0.35}
            emissive={palette.accent}
            emissiveIntensity={0.22}
          />
        </mesh>
      ))}
    </group>
  );
}
