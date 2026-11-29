import type { FaceId } from "@/types/content";

/**
 * Estado de interação compartilhado entre a árvore do R3F (que é outra raiz do
 * React e não enxerga Contexts da página) e o DOM (tooltip, cursor, pulso visual,
 * foco por teclado). Um módulo singleton atravessa as duas raízes sem pontes.
 */
interface Pointer {
  face: FaceId | null;
  x: number;
  y: number;
  /** Só exibe o tooltip flutuante quando o hover vem do próprio cubo 3D. */
  showTooltip: boolean;
}

interface Pulse {
  face: FaceId | null;
  at: number;
}

let pointer: Pointer = { face: null, x: 0, y: 0, showTooltip: false };
let pulse: Pulse = { face: null, at: 0 };
let keyboardFace: FaceId | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export const interaction = {
  /** Flags não reativas, lidas dentro de handlers. */
  dragging: false,
  wasDrag: false,

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getPointer: () => pointer,
  /** Snapshot primitivo: quem usa só re-renderiza quando a face muda. */
  getHoverFace: () => pointer.face,
  getKeyboardFace: () => keyboardFace,
  getPulse: () => pulse,
  setHover(
    face: FaceId | null,
    x = pointer.x,
    y = pointer.y,
    showTooltip = face !== null,
  ) {
    if (
      pointer.face === face &&
      pointer.x === x &&
      pointer.y === y &&
      pointer.showTooltip === showTooltip
    )
      return;
    pointer = { face, x, y, showTooltip };
    emit();
  },
  setKeyboardFace(face: FaceId | null) {
    if (keyboardFace === face) return;
    keyboardFace = face;
    emit();
  },
  /** Feedback visual breve na face selecionada para conectar o cubo à janela aberta. */
  pulseFace(face: FaceId) {
    pulse = { face, at: performance.now() };
    emit();
  },
};
