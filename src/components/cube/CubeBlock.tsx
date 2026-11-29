"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Color, MeshStandardMaterial } from "three";
import type {
  BufferGeometry,
  CanvasTexture,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  Mesh,
} from "three";
import { CLICK_THRESHOLD_MOUSE } from "@/lib/cube/constants";
import { interaction } from "@/lib/cube/interactionStore";
import { introStore } from "@/lib/cube/introStore";
import {
  faceIdFromPosition,
  facePositionFromNormal,
  type CubeBlockData,
} from "@/lib/cube/layout";
import { palette } from "@/lib/palette";
import { sound } from "@/lib/sound";
import type { FaceId } from "@/types/content";

/**
 * Em PBR, a refletância de um metal vem da própria cor base. Com o grafite da
 * paleta (#171A20, ~1% linear) o bloco renderiza preto, sem reflexo algum.
 * Por isso o metal usa um grafite mais claro; a paleta segue valendo para a UI.
 */
const BASE_METAL = "#414854";
const ACCENT_EMISSION = 0.85;
const HOVER_EMISSION = 0.36;
const PULSE_EMISSION = 0.78;
const PULSE_DURATION_MS = 380;

interface CubeBlockProps {
  block: CubeBlockData;
  geometry: BufferGeometry;
  edges: EdgesGeometry;
  edgeMaterial: LineBasicMaterial;
  metalTexture: CanvasTexture;
  onSelectFace?: (face: FaceId) => void;
}

/** Face atingida pelo raio, a partir da normal local; cai na 1ª face do bloco se não bater. */
function faceFromEvent(
  e: ThreeEvent<MouseEvent | PointerEvent>,
  block: CubeBlockData,
): FaceId {
  const n = e.face?.normal;
  if (!n) return block.faces[0];
  const id = faceIdFromPosition(facePositionFromNormal(n.x, n.y, n.z));
  return block.faces.includes(id) ? id : block.faces[0];
}

/** Curva suave com leve assentamento mecânico no encaixe final. */
function easeOutBackSoft(x: number): number {
  const c1 = 1.05;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/**
 * Calcula janela temporal (início/fim em 0..1) de cada bloco na Fase 2 da abertura:
 * onda 1 = vértices (3 faces), onda 2 = arestas (2 faces), onda 3 = centros escuros,
 * onda 4 = 6 destaques laranja.
 */
function introWindow(block: CubeBlockData): [number, number] {
  const jitter =
    ((block.grid[0] * 7 + block.grid[1] * 13 + block.grid[2] * 19) % 10) * 0.0065;
  if (block.kind === "accent") return [0.37 + jitter, 0.52 + jitter];
  if (block.faces.length === 3) return [0.15 + jitter, 0.35 + jitter];
  if (block.faces.length === 2) return [0.23 + jitter, 0.43 + jitter];
  return [0.3 + jitter, 0.48 + jitter];
}

/**
 * Um bloco físico modular com acabamento de metal escovado procedural.
 * Participa diretamente da construção cinematográfica da abertura e termina
 * exatamente em sua posição de repouso (`block.position`), sem cortes.
 */
export function CubeBlock({
  block,
  geometry,
  edges,
  edgeMaterial,
  metalTexture,
  onSelectFace,
}: CubeBlockProps) {
  const accent = block.kind === "accent";
  const [introStart, introEnd] = useMemo(() => introWindow(block), [block]);

  const material = useMemo(() => {
    const color = accent
      ? new Color(palette.accent).multiplyScalar(0.2)
      : new Color(BASE_METAL).offsetHSL(0, 0, block.tint * 0.022);
    return new MeshStandardMaterial({
      color,
      metalness: accent ? 0.55 : 0.74,
      roughness: accent ? 0.3 : 0.34 + block.roughnessJitter * 0.07,
      bumpMap: accent ? null : metalTexture,
      bumpScale: accent ? 0 : 0.012,
      roughnessMap: accent ? null : metalTexture,
      emissive: new Color(palette.accent),
      emissiveIntensity: accent ? ACCENT_EMISSION : 0,
    });
  }, [block, accent, metalTexture]);

  useEffect(() => () => material.dispose(), [material]);

  const hoverFace = useSyncExternalStore(
    interaction.subscribe,
    interaction.getHoverFace,
    () => null,
  );
  const hovered = hoverFace !== null && block.faces.includes(hoverFace);
  const level = useRef(0);
  const groupRef = useRef<Group>(null);
  const mesh = useRef<Mesh>(null);

  useFrame((_, delta) => {
    const g = groupRef.current;
    const m = mesh.current?.material as MeshStandardMaterial | undefined;
    if (!g || !m) return;

    const p = introStore.getProgress();
    let introEmissionBoost = 0;

    if (p < 1) {
      if (p <= introStart) {
        g.visible = false;
      } else {
        g.visible = true;
        const localT = Math.min(1, (p - introStart) / (introEnd - introStart));
        const eased = easeOutBackSoft(localT);
        const factor = 1 + (1 - eased) * 1.25;
        g.position.set(
          block.position[0] * factor,
          block.position[1] * factor,
          block.position[2] * factor,
        );
        const s = Math.min(1, 0.25 + localT * 0.75);
        g.scale.setScalar(s);
        // Flash laranja sutil quando o bloco encaixa
        if (localT > 0.82 && localT < 1) {
          introEmissionBoost = (1 - localT) * 1.4;
        }
      }
      // Pulso coletivo nas 6 faces de destaque no Tempo 3 (cubo consolidado)
      if (accent && p >= 0.51 && p <= 0.67) {
        introEmissionBoost += Math.sin(((p - 0.51) / 0.16) * Math.PI) * 0.72;
      }
    } else {
      if (!g.visible) g.visible = true;
      if (g.scale.x !== 1) g.scale.setScalar(1);
      if (
        g.position.x !== block.position[0] ||
        g.position.y !== block.position[1] ||
        g.position.z !== block.position[2]
      ) {
        g.position.set(block.position[0], block.position[1], block.position[2]);
      }
    }

    const pulse = interaction.getPulse();
    let pulseBoost = 0;
    if (pulse.face && block.faces.includes(pulse.face)) {
      const elapsed = performance.now() - pulse.at;
      if (elapsed >= 0 && elapsed < PULSE_DURATION_MS) {
        pulseBoost = (1 - elapsed / PULSE_DURATION_MS) * PULSE_EMISSION;
      }
    }

    const target = p >= 1 && hovered ? 1 : 0;
    const settled = Math.abs(target - level.current) < 0.002 && level.current === target;
    if (!settled) {
      level.current +=
        (target - level.current) * (1 - Math.exp(-Math.min(delta, 0.1) * 12));
      if (Math.abs(target - level.current) < 0.002) level.current = target;
    }

    const baseAccent = accent ? ACCENT_EMISSION * (p < introStart ? 0 : 1) : 0;
    const nextIntensity =
      baseAccent + level.current * HOVER_EMISSION + pulseBoost + introEmissionBoost;
    if (Math.abs(m.emissiveIntensity - nextIntensity) > 0.001) {
      m.emissiveIntensity = nextIntensity;
    }
  });

  return (
    <group ref={groupRef} position={block.position as [number, number, number]}>
      <mesh
        ref={mesh}
        geometry={geometry}
        material={material}
        onPointerMove={(e) => {
          if (
            e.pointerType === "touch" ||
            interaction.dragging ||
            introStore.getProgress() < 1
          )
            return;
          e.stopPropagation();
          interaction.setHover(faceFromEvent(e, block), e.clientX, e.clientY, true);
        }}
        onPointerOut={() => interaction.setHover(null)}
        onClick={(e) => {
          if (
            e.delta > CLICK_THRESHOLD_MOUSE * 2 ||
            interaction.wasDrag ||
            introStore.getProgress() < 1
          )
            return;
          e.stopPropagation();
          const selected = faceFromEvent(e, block);
          sound.play("face");
          interaction.pulseFace(selected);
          onSelectFace?.(selected);
        }}
      />
      <lineSegments geometry={edges} material={edgeMaterial} />
    </group>
  );
}
