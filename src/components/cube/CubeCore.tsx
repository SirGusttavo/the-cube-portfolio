"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh, MeshStandardMaterial } from "three";
import { CUBE_EXTENT } from "@/lib/cube/constants";
import { introStore } from "@/lib/cube/introStore";
import { palette } from "@/lib/palette";

/**
 * Núcleo energético e estrutura mecânica interna no miolo oco 2×2×2 do cubo.
 *
 * - Durante a Fase 1 da abertura (0..0,25), ignita o núcleo laranja e expande a
 *   grade geométrica construtiva que enquadra a montagem dos 56 blocos.
 * - Em repouso, mantém um cristal facetado com pulso suave e dois anéis
 *   mecânicos internos visíveis pelas frestas do cubo.
 */
export function CubeCore({ reducedMotion }: { reducedMotion: boolean }) {
  const coreRef = useRef<Mesh>(null);
  const ringA = useRef<Mesh>(null);
  const ringB = useRef<Mesh>(null);
  const cageRef = useRef<Group>(null);
  const cageMat = useRef<MeshStandardMaterial>(null);
  const coreMat = useRef<MeshStandardMaterial>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = introStore.getProgress();
    const t = state.clock.elapsedTime;

    if (coreRef.current) {
      const ignite = p < 0.16 ? Math.min(1, p / 0.14) : 1;
      const pulse = reducedMotion ? 1 : 1 + Math.sin(t * 2.4) * 0.05;
      const flare =
        p >= 0.5 && p <= 0.68 ? 1 + Math.sin(((p - 0.5) / 0.18) * Math.PI) * 0.32 : 1;
      coreRef.current.scale.setScalar(0.01 + ignite * 0.56 * pulse * flare);
      if (!reducedMotion) {
        coreRef.current.rotation.y += dt * 0.65;
        coreRef.current.rotation.x += dt * 0.35;
      }
    }

    if (coreMat.current) {
      const peak = p >= 0.49 && p <= 0.68 ? 2.55 : 1.45;
      coreMat.current.emissiveIntensity =
        peak + (reducedMotion ? 0 : Math.sin(t * 2.4) * 0.25);
    }

    if (ringA.current && ringB.current) {
      const ringScale = p < 0.16 ? p / 0.16 : 1;
      ringA.current.scale.setScalar(ringScale);
      ringB.current.scale.setScalar(ringScale);
      if (!reducedMotion) {
        ringA.current.rotation.z += dt * 0.45;
        ringB.current.rotation.x -= dt * 0.38;
      }
    }

    // Grade geométrica visível na inicialização/construção, desvanecendo quando o cubo fecha.
    if (cageRef.current && cageMat.current) {
      const visible = p < 0.64;
      cageRef.current.visible = visible;
      if (visible) {
        const grow = Math.min(1, p / 0.18);
        const fade = p > 0.44 ? Math.max(0, 1 - (p - 0.44) / 0.2) : 1;
        cageRef.current.scale.setScalar(0.42 + grow * 0.61);
        cageMat.current.opacity = 0.28 * grow * fade;
      }
    }
  });

  return (
    <group>
      {/* Núcleo cristalino laranja */}
      <mesh ref={coreRef}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          ref={coreMat}
          color="#2b1200"
          emissive={palette.accent}
          emissiveIntensity={1.5}
          metalness={0.4}
          roughness={0.25}
        />
      </mesh>

      {/* Anéis mecânicos internos discretos */}
      <mesh ref={ringA} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[0.92, 0.025, 10, 36]} />
        <meshStandardMaterial
          color="#2f3540"
          metalness={0.85}
          roughness={0.28}
          emissive={palette.accent}
          emissiveIntensity={0.2}
        />
      </mesh>
      <mesh ref={ringB} rotation={[0, Math.PI / 4, Math.PI / 2]}>
        <torusGeometry args={[0.78, 0.02, 10, 36]} />
        <meshStandardMaterial color="#424a57" metalness={0.85} roughness={0.3} />
      </mesh>

      {/* Estrutura wireframe construtiva da Fase 1–2 da intro */}
      <group ref={cageRef} visible={false}>
        <mesh>
          <boxGeometry
            args={[CUBE_EXTENT * 1.03, CUBE_EXTENT * 1.03, CUBE_EXTENT * 1.03]}
          />
          <meshStandardMaterial
            ref={cageMat}
            color={palette.accent}
            emissive={palette.accent}
            emissiveIntensity={0.9}
            wireframe
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
