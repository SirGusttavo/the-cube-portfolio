"use client";

import { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { PerspectiveCamera } from "three";
import { cameraDistance } from "@/lib/cube/camera";
import { introStore } from "@/lib/cube/introStore";

/**
 * Reenquadra o cubo quando o viewport muda e conduz o arco orbital cinematográfico
 * da abertura, encerrando exatamente em `[0, 0, baseDist]` sem corte nem salto.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / s.size.height);
  const baseDist = useRef(cameraDistance(aspect, camera.fov));

  useLayoutEffect(() => {
    baseDist.current = cameraDistance(aspect, camera.fov);
    if (introStore.getProgress() >= 1) {
      camera.position.set(0, 0, baseDist.current);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }
  }, [camera, aspect]);

  useFrame(() => {
    const p = introStore.getProgress();
    const dist = baseDist.current;
    if (p < 0.88) {
      const t = Math.min(1, p / 0.88);
      // Curva cúbica suave de aproximação orbital ampla
      const eased = 1 - Math.pow(1 - t, 3);
      const orbitAngle = (1 - eased) * 0.82;
      const radius = dist * (1 + (1 - eased) * 0.28);
      const x = Math.sin(orbitAngle) * radius * 0.5;
      const y = (1 - eased) * 1.85;
      const z = Math.cos(orbitAngle) * radius;
      camera.position.set(x, y, z);
      camera.lookAt(0, 0.18 * (1 - eased), 0);
    } else if (
      camera.position.x !== 0 ||
      camera.position.y !== 0 ||
      Math.abs(camera.position.z - dist) > 0.001
    ) {
      camera.position.set(0, 0, dist);
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
}
