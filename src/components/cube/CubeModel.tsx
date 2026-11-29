"use client";

import { useEffect, useMemo, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { BoxGeometry, EdgesGeometry, LineBasicMaterial } from "three";
import type { Group } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  BLOCK_RADIUS,
  BLOCK_SIZE,
  CUBE_Y,
  FLOAT_AMPLITUDE,
  FLOAT_PERIOD,
  INITIAL_YAW,
  TILT,
} from "@/lib/cube/constants";
import { introStore } from "@/lib/cube/introStore";
import { buildCubeBlocks } from "@/lib/cube/layout";
import { createBrushedMetalTexture } from "@/lib/cube/textures";
import { palette } from "@/lib/palette";
import type { FaceId } from "@/types/content";
import { CubeBlock } from "./CubeBlock";
import { CubeCore } from "./CubeCore";

interface CubeModelProps {
  /** Grupo cuja rotação é controlada pelo CubeController. */
  groupRef: RefObject<Group | null>;
  reducedMotion: boolean;
  onSelectFace?: (face: FaceId) => void;
}

/** Geometria, núcleo interno e flutuação. A rotação (intro, automática e manual) é do CubeController. */
export function CubeModel({ groupRef, reducedMotion, onSelectFace }: CubeModelProps) {
  const blocks = useMemo(() => buildCubeBlocks(), []);
  const geometry = useMemo(
    () => new RoundedBoxGeometry(BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE, 4, BLOCK_RADIUS),
    [],
  );
  const edges = useMemo(() => {
    const box = new BoxGeometry(BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    const result = new EdgesGeometry(box);
    box.dispose();
    return result;
  }, []);
  const edgeMaterial = useMemo(
    () =>
      new LineBasicMaterial({ color: palette.border, transparent: true, opacity: 0.44 }),
    [],
  );
  const metalTexture = useMemo(() => createBrushedMetalTexture(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      edges.dispose();
      edgeMaterial.dispose();
      metalTexture.dispose();
    },
    [geometry, edges, edgeMaterial, metalTexture],
  );

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    const p = introStore.getProgress();
    const float =
      reducedMotion || p < 0.82
        ? 0
        : Math.sin((state.clock.elapsedTime * Math.PI * 2) / FLOAT_PERIOD) *
          FLOAT_AMPLITUDE;
    g.position.y = CUBE_Y + float;

    // Recuo mecânico sutil no instante em que o cubo fecha (Tempo 3: 0.51..0.64)
    if (p >= 0.51 && p <= 0.64) {
      const local = (p - 0.51) / 0.13;
      const recoil = 1 + Math.sin(local * Math.PI) * 0.036;
      g.scale.setScalar(recoil);
    } else if (g.scale.x !== 1) {
      g.scale.setScalar(1);
    }
  });

  return (
    <group ref={groupRef} rotation={[TILT, INITIAL_YAW, 0]} position={[0, CUBE_Y, 0]}>
      <CubeCore reducedMotion={reducedMotion} />
      {blocks.map((block) => (
        <CubeBlock
          key={block.id}
          block={block}
          geometry={geometry}
          edges={edges}
          edgeMaterial={edgeMaterial}
          metalTexture={metalTexture}
          onSelectFace={onSelectFace}
        />
      ))}
    </group>
  );
}
