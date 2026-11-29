"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { DirectionalLight, PointLight } from "three";
import { introStore } from "@/lib/cube/introStore";
import { palette } from "@/lib/palette";

const CORE_BASE = 15;
const CORE_AMPLITUDE = 4.5;
const CORE_PERIOD = 3.2; // s

/**
 * Iluminação industrial PBR: luz principal laranja, secundária fria, recorte traseiro,
 * núcleo pulsante no miolo oco e Environment procedural (sem HDR externo).
 * Sincronizada com as 4 fases da abertura cinematográfica.
 */
export function CubeLighting({ reducedMotion }: { reducedMotion: boolean }) {
  const core = useRef<PointLight>(null);
  const keyLight = useRef<DirectionalLight>(null);
  const fillLight = useRef<DirectionalLight>(null);

  useFrame((state) => {
    const p = introStore.getProgress();
    const introKeyFactor = p < 1 ? 0.2 + Math.min(1, p / 0.56) * 0.8 : 1;

    if (keyLight.current) keyLight.current.intensity = 4.2 * introKeyFactor;
    if (fillLight.current) fillLight.current.intensity = 2.6 * introKeyFactor;

    if (core.current) {
      if (p < 0.16) {
        core.current.intensity = (p / 0.16) * 26;
      } else if (p >= 0.5 && p <= 0.68) {
        const local = (p - 0.5) / 0.18;
        core.current.intensity = CORE_BASE + Math.sin(local * Math.PI) * 16;
      } else {
        const pulse = reducedMotion
          ? 0
          : Math.sin((state.clock.elapsedTime * Math.PI * 2) / CORE_PERIOD);
        core.current.intensity = CORE_BASE + pulse * CORE_AMPLITUDE;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.72} />
      <directionalLight
        ref={keyLight}
        position={[5, 6, 4]}
        intensity={4.2}
        color={palette.accentLight}
      />
      <directionalLight
        ref={fillLight}
        position={[-6, 2.5, 5]}
        intensity={2.6}
        color="#d1d7e2"
      />
      <directionalLight position={[0, 3.5, -6]} intensity={1.8} color="#919aa8" />
      <pointLight
        ref={core}
        position={[0, 0.35, 0]}
        color={palette.accent}
        intensity={CORE_BASE}
        distance={9.5}
        decay={2}
      />

      <Environment resolution={128} frames={1} environmentIntensity={1.35}>
        <Lightformer
          form="rect"
          intensity={2.5}
          color={palette.accentLight}
          position={[5, 3, 2]}
          scale={[6, 3, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#dce1eb"
          position={[-5, 2, 4]}
          scale={[5, 2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#ffffff"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 3, 1]}
        />
      </Environment>
    </>
  );
}
