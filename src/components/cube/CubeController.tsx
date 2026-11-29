"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { faces } from "@/data/faces";
import {
  CLICK_THRESHOLD_MOUSE,
  CLICK_THRESHOLD_TOUCH,
  DRAG_SENSITIVITY,
  INITIAL_YAW,
  TILT,
  WHEEL_SENSITIVITY,
} from "@/lib/cube/constants";
import { interaction } from "@/lib/cube/interactionStore";
import { introStore } from "@/lib/cube/introStore";
import { faceIdFromPosition } from "@/lib/cube/layout";
import {
  beginDrag,
  createRotationState,
  dragBy,
  endDrag,
  frontFacePosition,
  nudge,
  rotationConfig,
  stepRotation,
  type KeyInput,
} from "@/lib/cube/rotation";
import type { FaceId } from "@/types/content";

interface CubeControllerProps {
  target: RefObject<Group | null>;
  /** Elemento focável que recebe ponteiro, roda e teclado. */
  root: RefObject<HTMLElement | null>;
  reducedMotion: boolean;
  onSelectFace?: (face: FaceId) => void;
}

const ARROWS: Record<string, keyof KeyInput> = {
  ArrowLeft: "yaw",
  ArrowRight: "yaw",
  ArrowUp: "pitch",
  ArrowDown: "pitch",
};

/**
 * Liga eventos de ponteiro/roda/teclado à física de `lib/cube/rotation.ts`.
 *
 * Não usa setPointerCapture: com captura, o `click` seria entregue ao elemento
 * raiz e o R3F nunca veria o clique nos blocos. Os listeners de movimento ficam
 * na `window` durante o arraste.
 *
 * Teclado: setas giram, `Enter`/`Space` abre a face frontal atual e `1`–`6`
 * abrem diretamente as faces 01–06.
 */
export function CubeController({
  target,
  root,
  reducedMotion,
  onSelectFace,
}: CubeControllerProps) {
  const state = useRef(createRotationState(INITIAL_YAW, TILT));
  const keys = useRef<KeyInput>({ yaw: 0, pitch: 0 });
  const focused = useRef(false);
  const selectRef = useRef(onSelectFace);
  const config = useMemo(() => rotationConfig(reducedMotion), [reducedMotion]);
  const configRef = useRef(config);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    selectRef.current = onSelectFace;
  }, [onSelectFace]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const s = state.current;
    const pressed = new Set<string>();

    let activePointer: number | null = null;
    let pointerType = "mouse";
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;

    const currentFrontFace = (): FaceId =>
      faceIdFromPosition(frontFacePosition(s.pitch, s.yaw));

    const triggerFace = (face: FaceId) => {
      interaction.pulseFace(face);
      selectRef.current?.(face);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== activePointer) return;
      const dt = Math.max((e.timeStamp - lastT) / 1000, 0.001);
      dragBy(
        s,
        (e.clientX - lastX) * DRAG_SENSITIVITY,
        (e.clientY - lastY) * DRAG_SENSITIVITY,
        dt,
        configRef.current,
      );
      s.dragDistance = Math.hypot(e.clientX - startX, e.clientY - startY);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = e.timeStamp;
    };

    const stop = (e: PointerEvent) => {
      if (e.pointerId !== activePointer) return;
      activePointer = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      const threshold =
        pointerType === "touch" ? CLICK_THRESHOLD_TOUCH : CLICK_THRESHOLD_MOUSE;
      endDrag(s, (e.timeStamp - lastT) / 1000, threshold);
      interaction.dragging = false;
      interaction.wasDrag = s.wasDrag;
    };

    const onDown = (e: PointerEvent) => {
      if (activePointer !== null) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      activePointer = e.pointerId;
      pointerType = e.pointerType;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      lastT = e.timeStamp;
      beginDrag(s);
      interaction.dragging = true;
      interaction.wasDrag = false;
      interaction.setHover(null);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", stop);
      window.addEventListener("pointercancel", stop);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : 1;
      const clampPx = (v: number) => Math.max(-120, Math.min(120, v * unit));
      nudge(
        s,
        clampPx(e.deltaX) * WHEEL_SENSITIVITY,
        clampPx(e.deltaY) * WHEEL_SENSITIVITY,
        configRef.current,
      );
    };

    const syncKeys = () => {
      keys.current = {
        yaw: (pressed.has("ArrowRight") ? 1 : 0) - (pressed.has("ArrowLeft") ? 1 : 0),
        pitch: (pressed.has("ArrowDown") ? 1 : 0) - (pressed.has("ArrowUp") ? 1 : 0),
      };
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key in ARROWS) {
        e.preventDefault();
        pressed.add(e.key);
        syncKeys();
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerFace(currentFrontFace());
        return;
      }
      const digit = Number(e.key);
      if (Number.isInteger(digit) && digit >= 1 && digit <= faces.length) {
        const match = faces.find((f) => f.index === digit);
        if (match) {
          e.preventDefault();
          triggerFace(match.id);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (pressed.delete(e.key)) syncKeys();
    };

    const onFocus = () => {
      focused.current = true;
      interaction.setKeyboardFace(currentFrontFace());
    };

    const onBlur = () => {
      focused.current = false;
      pressed.clear();
      syncKeys();
      interaction.setKeyboardFace(null);
    };

    const onHover = () => {
      el.style.cursor = interaction.getHoverFace() ? "pointer" : "";
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("keydown", onKeyDown);
    el.addEventListener("keyup", onKeyUp);
    el.addEventListener("focus", onFocus);
    el.addEventListener("blur", onBlur);
    const unsubscribe = interaction.subscribe(onHover);

    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("keydown", onKeyDown);
      el.removeEventListener("keyup", onKeyUp);
      el.removeEventListener("focus", onFocus);
      el.removeEventListener("blur", onBlur);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      unsubscribe();
      interaction.setKeyboardFace(null);
    };
  }, [root]);

  const wasIntro = useRef(false);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = introStore.getProgress();
    if (p < 1) {
      wasIntro.current = true;
      const t = Math.min(1, p / 0.88);
      const eased = 1 - Math.pow(1 - t, 3);
      const yaw = INITIAL_YAW - (1 - eased) * Math.PI * 1.35;
      const pitch = TILT - (1 - eased) * 0.36;
      state.current.yaw = yaw;
      state.current.pitch = pitch;
      state.current.yawVelocity = 0;
      state.current.pitchVelocity = 0;
      state.current.autoWeight = 0.6;
      state.current.idleTime = 2;
      target.current?.rotation.set(pitch, yaw, 0);
      return;
    }
    if (wasIntro.current) {
      wasIntro.current = false;
      state.current.yaw = INITIAL_YAW;
      state.current.pitch = TILT;
      state.current.yawVelocity = 0;
      state.current.pitchVelocity = 0;
    }
    stepRotation(state.current, dt, configRef.current, keys.current);
    target.current?.rotation.set(state.current.pitch, state.current.yaw, 0);
    if (focused.current) {
      interaction.setKeyboardFace(
        faceIdFromPosition(frontFacePosition(state.current.pitch, state.current.yaw)),
      );
    }
  });

  return null;
}
