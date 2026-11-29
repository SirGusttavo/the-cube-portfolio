/**
 * Controlador de estado da abertura cinematográfica do THE CUBE (~5,2 s).
 *
 * Estados:
 * - `pending`: estado inicial SSR/hidratação — evita qualquer flash visual do
 *   desktop antes de a cena 3D assumir a abertura (ou libera imediatamente se
 *   a abertura já foi vista na sessão, `prefers-reduced-motion` ou sem WebGL).
 * - `playing`: sequência ativa em 5 tempos (~5,2 s) conduzida no mesmo Canvas 3D.
 * - `done`: cubo em repouso interativo e interface principal visível.
 */

export type IntroPhase = "pending" | "playing" | "done";

export const INTRO_DURATION_MS = 5200;
export const INTRO_SESSION_KEY = "the-cube.intro.seen";

interface IntroSnapshot {
  phase: IntroPhase;
  runId: number;
}

const SERVER_SNAPSHOT: IntroSnapshot = { phase: "pending", runId: 0 };
let snapshot: IntroSnapshot = SERVER_SNAPSHOT;
let startTimeMs = 0;
let initialized = false;
let pendingFallbackTimer: number | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function clearPendingTimer() {
  if (pendingFallbackTimer !== null && typeof window !== "undefined") {
    window.clearTimeout(pendingFallbackTimer);
    pendingFallbackTimer = null;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

function markSeen() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
  } catch {
    /* sessionStorage indisponível */
  }
}

function wasSeenThisSession(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export const introStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): IntroSnapshot {
    return snapshot;
  },

  getServerSnapshot(): IntroSnapshot {
    return SERVER_SNAPSHOT;
  },

  /**
   * Chamado na montagem do DesktopShell: se não houver motivo para rodar a intro
   * (já vista na sessão ou reduced-motion), libera a interface imediatamente sem
   * atraso artificial. Caso contrário mantém `pending` até o Canvas 3D montar.
   */
  resolveInitial() {
    if (snapshot.phase !== "pending") return;
    if (prefersReducedMotion() || wasSeenThisSession()) {
      this.finish();
      return;
    }
    // Guarda de segurança: nunca prender a interface caso o WebGL falhe silenciosamente.
    if (typeof window !== "undefined" && pendingFallbackTimer === null) {
      pendingFallbackTimer = window.setTimeout(() => {
        if (snapshot.phase === "pending") this.finish();
      }, 2800);
    }
  },

  /** Inicia automaticamente no primeiro acesso da sessão assim que a cena WebGL monta. */
  initOnMount() {
    if (initialized) return;
    initialized = true;
    clearPendingTimer();
    if (prefersReducedMotion() || wasSeenThisSession()) {
      this.finish();
      return;
    }
    this.start(false);
  },

  /** Dispara a abertura (na primeira carga ou no replay manual). */
  start(force = true) {
    clearPendingTimer();
    if (!force && prefersReducedMotion()) {
      this.finish();
      return;
    }
    markSeen();
    startTimeMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    snapshot = { phase: "playing", runId: snapshot.runId + 1 };
    emit();
  },

  /** Progresso normalizado `0..1` lido a cada frame dentro do `useFrame` sem re-renderizar React. */
  getProgress(
    now = typeof performance !== "undefined" ? performance.now() : Date.now(),
  ): number {
    if (snapshot.phase === "pending") return 0;
    if (snapshot.phase !== "playing") return 1;
    const raw = (now - startTimeMs) / INTRO_DURATION_MS;
    if (raw >= 1) {
      this.finish();
      return 1;
    }
    return Math.max(0, raw);
  },

  skip() {
    if (snapshot.phase === "done") return;
    clearPendingTimer();
    markSeen();
    this.finish();
  },

  finish() {
    clearPendingTimer();
    if (snapshot.phase === "done") return;
    markSeen();
    snapshot = { phase: "done", runId: snapshot.runId };
    emit();
  },
};
