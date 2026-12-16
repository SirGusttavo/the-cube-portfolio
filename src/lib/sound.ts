/**
 * Identidade sonora do The Cube — Trilha original "Quiet Worlds (V2)".
 *
 * - Trilha ambiente principal: `/audio/the_cube_quiet_worlds_v2.wav` (composição aprovada, intacta).
 * - Arquitetura singleton fora da árvore React: nunca recarrega nem cria múltiplas instâncias
 *   ao abrir/fechar janelas ou navegar entre áreas.
 * - Loop contínuo sem cortes nem silêncio via crossfade equal-power de 2,2 s entre dois decks.
 * - Autoplay ativo por padrão em volume discreto (10%), com fallback automático para a primeira
 *   interação do visitante caso o navegador bloqueie autoplay.
 * - Respeita `prefers-reduced-motion` (não inicia automaticamente; permite Play manual).
 * - Persiste preferências de reprodução, volume e SFX em `localStorage`.
 */

export type SoundEffect =
  "open" | "close" | "discover" | "command" | "click" | "copy" | "face";

export interface SoundState {
  /** Preferência geral de som (não silenciado). */
  enabled: boolean;
  /** Efeitos sutis de interface (opcionais). */
  sfx: boolean;
  /** Preferência de reprodução da trilha ambiente Quiet Worlds (V2). */
  ambient: boolean;
  /** Volume entre 0 e 1 (padrão inicial: 0.10 = 10%). */
  volume: number;
  /** Estado REAL de reprodução da trilha neste instante. */
  playing: boolean;
  /** True quando o navegador bloqueou autoplay e aguarda a 1ª interação do visitante. */
  autoplayBlocked: boolean;
}

interface StoredPrefs {
  enabled: boolean;
  sfx: boolean;
  ambient: boolean;
  volume: number;
}

export const SOUNDTRACK_URL = "/audio/the_cube_quiet_worlds_v2.wav";
export const AUDIO_STORAGE_KEY = "the-cube.audio.v3";
export const DEFAULT_VOLUME = 0.1;

const FADE_IN_MS = 1800;
const FADE_OUT_MS = 600;
const CROSSFADE_SEC = 2.2;

const DEFAULT_STATE: SoundState = {
  enabled: true,
  sfx: true,
  ambient: true,
  volume: DEFAULT_VOLUME,
  playing: false,
  autoplayBlocked: false,
};

const listeners = new Set<() => void>();
let initialized = false;
let autoplayBooted = false;
let state: SoundState = { ...DEFAULT_STATE };

// Singleton dual-deck fora do React para loop contínuo sem lacunas nem múltiplas instâncias.
let decks: [HTMLAudioElement, HTMLAudioElement] | null = null;
let activeDeckIdx: 0 | 1 = 0;
let fadeTimer: ReturnType<typeof setInterval> | null = null;
let crossfadeTimer: ReturnType<typeof setInterval> | null = null;
let crossfading = false;
let activeDeckGain = 0; // multiplicador 0..1 aplicado sobre state.volume
let unlockCleanup: (() => void) | null = null;
let unlockInFlight = false;
let sfxCtx: AudioContext | null = null;

interface IntroAudioSession {
  masterGain: GainNode;
  nodes: AudioNode[];
  oscillators: OscillatorNode[];
  cleanupTimer: ReturnType<typeof setTimeout> | null;
}

interface IntroCue {
  delay: number;
  freq: number;
  endFreq: number;
  duration: number;
  gain: number;
  attack: number;
  type: OscillatorType;
  filterHz?: number;
}

/**
 * Partitura sonora original da montagem do cubo (5,2 s) em Ré Maior (Dmaj9),
 * afinada com a tonalidade da trilha Quiet Worlds (V2) para tocar simultaneamente
 * sem choques harmônicos e encerrar naturalmente antes da transição ao desktop:
 * - 0,03 s: ignição grave do núcleo central (D2 + A2 + D3)
 * - 0,78 s..2,30 s: 5 cliques mecânicos + harmônicos sincronizados às 4 ondas dos 56 blocos
 * - 2,74 s: encaixe final / consolidação do cubo + revelação "The Cube" (acorde Dmaj9)
 * - 4,46 s: transição suave ao ambiente desktop (encerra em ~4,92 s)
 */
export const INTRO_ASSEMBLY_CUES: readonly IntroCue[] = [
  // Tempo 1 (0..15%): ignição quente do núcleo
  {
    delay: 0.03,
    freq: 73.42,
    endFreq: 73.42,
    duration: 0.95,
    gain: 0.11,
    attack: 0.18,
    type: "triangle",
    filterHz: 260,
  },
  {
    delay: 0.06,
    freq: 110.0,
    endFreq: 110.5,
    duration: 0.9,
    gain: 0.075,
    attack: 0.22,
    type: "sine",
    filterHz: 420,
  },
  {
    delay: 0.12,
    freq: 146.83,
    endFreq: 147.4,
    duration: 0.85,
    gain: 0.055,
    attack: 0.25,
    type: "sine",
  },

  // Tempo 2 (15..52%): encaixes escalonados das 4 ondas de blocos (vértices, arestas, centros, destaques laranja)
  // Cada onda combina um micro-transiente mecânico + ressonância harmônica em Ré Maior
  {
    delay: 0.78,
    freq: 1174.66,
    endFreq: 587.33,
    duration: 0.04,
    gain: 0.045,
    attack: 0.004,
    type: "triangle",
    filterHz: 1800,
  },
  {
    delay: 0.78,
    freq: 293.66,
    endFreq: 296.0,
    duration: 0.26,
    gain: 0.068,
    attack: 0.012,
    type: "sine",
  },

  {
    delay: 1.18,
    freq: 1318.51,
    endFreq: 659.25,
    duration: 0.04,
    gain: 0.048,
    attack: 0.004,
    type: "triangle",
    filterHz: 1900,
  },
  {
    delay: 1.18,
    freq: 329.63,
    endFreq: 332.2,
    duration: 0.26,
    gain: 0.072,
    attack: 0.012,
    type: "sine",
  },

  {
    delay: 1.56,
    freq: 1479.98,
    endFreq: 739.99,
    duration: 0.04,
    gain: 0.05,
    attack: 0.004,
    type: "triangle",
    filterHz: 2000,
  },
  {
    delay: 1.56,
    freq: 369.99,
    endFreq: 372.8,
    duration: 0.26,
    gain: 0.074,
    attack: 0.012,
    type: "sine",
  },

  {
    delay: 1.94,
    freq: 1760.0,
    endFreq: 880.0,
    duration: 0.042,
    gain: 0.052,
    attack: 0.004,
    type: "triangle",
    filterHz: 2200,
  },
  {
    delay: 1.94,
    freq: 440.0,
    endFreq: 443.2,
    duration: 0.28,
    gain: 0.076,
    attack: 0.012,
    type: "sine",
  },

  {
    delay: 2.3,
    freq: 2217.46,
    endFreq: 1108.73,
    duration: 0.045,
    gain: 0.054,
    attack: 0.004,
    type: "triangle",
    filterHz: 2400,
  },
  {
    delay: 2.3,
    freq: 554.37,
    endFreq: 558.0,
    duration: 0.3,
    gain: 0.072,
    attack: 0.012,
    type: "sine",
  },

  // Tempo 3 (52..85%): travamento final do cubo e revelação da marca (acorde Dmaj9)
  {
    delay: 2.74,
    freq: 73.42,
    endFreq: 73.0,
    duration: 1.45,
    gain: 0.115,
    attack: 0.03,
    type: "triangle",
    filterHz: 320,
  },
  {
    delay: 2.74,
    freq: 110.0,
    endFreq: 110.0,
    duration: 1.4,
    gain: 0.072,
    attack: 0.04,
    type: "sine",
  },
  {
    delay: 2.74,
    freq: 146.83,
    endFreq: 146.83,
    duration: 1.38,
    gain: 0.068,
    attack: 0.05,
    type: "sine",
  },
  {
    delay: 2.76,
    freq: 185.0,
    endFreq: 185.0,
    duration: 1.32,
    gain: 0.052,
    attack: 0.08,
    type: "sine",
  },
  {
    delay: 2.78,
    freq: 329.63,
    endFreq: 329.63,
    duration: 1.25,
    gain: 0.046,
    attack: 0.1,
    type: "sine",
  },
  {
    delay: 2.8,
    freq: 440.0,
    endFreq: 440.0,
    duration: 1.2,
    gain: 0.042,
    attack: 0.12,
    type: "sine",
  },

  // Tempo 5 (85..100%): brilho etéreo da transição ao desktop (encerra em ~4,90 s)
  {
    delay: 4.46,
    freq: 440.0,
    endFreq: 587.33,
    duration: 0.44,
    gain: 0.048,
    attack: 0.06,
    type: "sine",
  },
];

const INTRO_SEQUENCE_END_SEC = 5.05;
let activeIntroSession: IntroAudioSession | null = null;
let pendingIntroStartMs: number | null = null;

function introSfxGainMultiplier(volume: number): number {
  if (volume <= 0) return 0;
  // Equilíbrio perceptual: audível e discreto sobre a trilha em 10% (0.10),
  // escalando suavemente conforme o visitante ajusta o slider de volume.
  return Math.min(1, 0.36 + volume * 0.64);
}

function stopIntroSession(fadeMs = 60) {
  const session = activeIntroSession;
  if (!session) return;
  activeIntroSession = null;

  if (session.cleanupTimer !== null) {
    clearTimeout(session.cleanupTimer);
    session.cleanupTimer = null;
  }

  const teardown = () => {
    for (const osc of session.oscillators) {
      try {
        osc.stop();
      } catch {
        /* oscilador já encerrado */
      }
    }
    for (const node of session.nodes) {
      try {
        node.disconnect();
      } catch {
        /* nó já desconectado */
      }
    }
    try {
      session.masterGain.disconnect();
    } catch {
      /* nó já desconectado */
    }
  };

  if (fadeMs > 0 && sfxCtx && sfxCtx.state === "running") {
    try {
      const now = sfxCtx.currentTime;
      const g = session.masterGain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.exponentialRampToValueAtTime(0.0001, now + fadeMs / 1000);
      setTimeout(teardown, fadeMs + 20);
      return;
    } catch {
      /* fallback para teardown imediato */
    }
  }
  teardown();
}

function scheduleIntroCues(ctx: AudioContext, offsetSec = 0) {
  stopIntroSession(0);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(introSfxGainMultiplier(state.volume), ctx.currentTime);
  masterGain.connect(ctx.destination);

  const now = ctx.currentTime;
  const oscillators: OscillatorNode[] = [];
  const nodes: AudioNode[] = [];
  let maxEndOffset = 0;

  for (const cue of INTRO_ASSEMBLY_CUES) {
    const adjustedDelay = cue.delay - offsetSec;
    if (adjustedDelay + cue.duration <= 0.03) continue;

    const startOffset = Math.max(0.005, adjustedDelay);
    const trimmedDuration =
      adjustedDelay < 0 ? Math.max(0.04, cue.duration + adjustedDelay) : cue.duration;
    const attack = Math.min(cue.attack, trimmedDuration * 0.45);
    const startAt = now + startOffset;
    const stopAt = startAt + trimmedDuration;
    maxEndOffset = Math.max(maxEndOffset, startOffset + trimmedDuration);

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = cue.type;
    osc.frequency.setValueAtTime(cue.freq, startAt);
    if (cue.endFreq !== cue.freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, cue.endFreq), stopAt);
    }

    env.gain.setValueAtTime(0.0001, startAt);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, cue.gain), startAt + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    if (cue.filterHz && typeof ctx.createBiquadFilter === "function") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cue.filterHz, startAt);
      osc.connect(filter);
      filter.connect(env);
      nodes.push(filter);
    } else {
      osc.connect(env);
    }

    env.connect(masterGain);
    osc.start(startAt);
    osc.stop(stopAt + 0.03);
    oscillators.push(osc);
    nodes.push(osc, env);
  }

  if (oscillators.length === 0) {
    try {
      masterGain.disconnect();
    } catch {
      /* noop */
    }
    return;
  }

  const session: IntroAudioSession = {
    masterGain,
    nodes,
    oscillators,
    cleanupTimer: null,
  };
  session.cleanupTimer = setTimeout(
    () => {
      if (activeIntroSession === session) {
        stopIntroSession(0);
      }
    },
    Math.ceil((maxEndOffset + 0.15) * 1000),
  );
  activeIntroSession = session;
}

function flushPendingIntroIfActive() {
  if (pendingIntroStartMs === null) return;
  const startedAt = pendingIntroStartMs;
  pendingIntroStartMs = null;

  if (!state.enabled || !state.sfx || state.volume <= 0 || prefersReducedMotion()) {
    return;
  }
  const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
  const elapsedSec = Math.max(0, (nowMs - startedAt) / 1000);
  if (elapsedSec >= INTRO_SEQUENCE_END_SEC - 0.15) {
    return;
  }

  const ctx = getSfxContext();
  if (!ctx) return;
  try {
    scheduleIntroCues(ctx, elapsedSec);
  } catch {
    /* áudio indisponível */
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function setState(patch: Partial<SoundState>) {
  let changed = false;
  for (const key of Object.keys(patch) as Array<keyof SoundState>) {
    if (state[key] !== patch[key]) {
      changed = true;
      break;
    }
  }
  if (!changed) return;
  state = { ...state, ...patch };
  emit();
}

function readStored(): StoredPrefs {
  if (typeof window === "undefined") {
    return {
      enabled: DEFAULT_STATE.enabled,
      sfx: DEFAULT_STATE.sfx,
      ambient: DEFAULT_STATE.ambient,
      volume: DEFAULT_STATE.volume,
    };
  }
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) {
      return {
        enabled: DEFAULT_STATE.enabled,
        sfx: DEFAULT_STATE.sfx,
        ambient: DEFAULT_STATE.ambient,
        volume: DEFAULT_STATE.volume,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    return {
      enabled: parsed.enabled !== false,
      sfx: parsed.sfx !== false,
      ambient: parsed.ambient !== false,
      volume:
        typeof parsed.volume === "number" && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : DEFAULT_STATE.volume,
    };
  } catch {
    return {
      enabled: DEFAULT_STATE.enabled,
      sfx: DEFAULT_STATE.sfx,
      ambient: DEFAULT_STATE.ambient,
      volume: DEFAULT_STATE.volume,
    };
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredPrefs = {
      enabled: state.enabled,
      sfx: state.sfx,
      ambient: state.ambient,
      volume: state.volume,
    };
    window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* storage bloqueado */
  }
}

function ensureInitialized() {
  if (initialized) return;
  initialized = true;
  const stored = readStored();
  state = {
    ...DEFAULT_STATE,
    ...stored,
    playing: false,
    autoplayBlocked: false,
  };
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

function effectiveTargetVolume(): number {
  if (!state.enabled || !state.ambient) return 0;
  return Math.max(0, Math.min(1, state.volume));
}

function cancelFades() {
  if (fadeTimer !== null) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
  if (crossfadeTimer !== null) {
    clearInterval(crossfadeTimer);
    crossfadeTimer = null;
  }
  crossfading = false;
}

function removeUnlockListeners() {
  unlockInFlight = false;
  if (unlockCleanup) {
    unlockCleanup();
    unlockCleanup = null;
  }
}

function completeCrossfade(fromIdx: 0 | 1, toIdx: 0 | 1) {
  if (!decks) return;
  if (crossfadeTimer !== null) {
    clearInterval(crossfadeTimer);
    crossfadeTimer = null;
  }
  crossfading = false;
  const fromDeck = decks[fromIdx];
  const toDeck = decks[toIdx];
  fromDeck.pause();
  fromDeck.currentTime = 0;
  fromDeck.volume = 0;
  activeDeckIdx = toIdx;
  activeDeckGain = 1;
  toDeck.volume = effectiveTargetVolume();
}

function ensureDecks(): [HTMLAudioElement, HTMLAudioElement] | null {
  if (typeof window === "undefined" || typeof Audio === "undefined") return null;
  if (decks) return decks;

  const makeDeck = (preload: "auto" | "none") => {
    const el = new Audio();
    el.src = SOUNDTRACK_URL;
    el.preload = preload;
    el.loop = false;
    el.volume = 0;
    return el;
  };

  const a = makeDeck("auto");
  const b = makeDeck("none");
  decks = [a, b];

  const attachDeckEvents = (idx: 0 | 1, el: HTMLAudioElement) => {
    el.addEventListener("timeupdate", () => {
      if (idx !== activeDeckIdx || crossfading || !state.playing) return;
      const dur = el.duration;
      if (!Number.isFinite(dur) || dur <= CROSSFADE_SEC * 2) return;
      const remaining = dur - el.currentTime;
      if (remaining <= CROSSFADE_SEC && remaining > 0.05) {
        beginCrossfade(idx);
      }
    });

    // Segurança caso a aba fique em segundo plano e o timeupdate atrase até o final:
    el.addEventListener("ended", () => {
      if (idx !== activeDeckIdx || !state.enabled || !state.ambient) return;
      if (crossfading) {
        completeCrossfade(idx, idx === 0 ? 1 : 0);
        return;
      }
      el.currentTime = 0;
      el.volume = effectiveTargetVolume();
      el.play().catch(() => {
        setState({ playing: false });
      });
    });

    el.addEventListener("playing", () => {
      if (idx === activeDeckIdx && !crossfading && state.enabled && state.ambient) {
        removeUnlockListeners();
        if (!state.playing || state.autoplayBlocked) {
          setState({ playing: true, autoplayBlocked: false });
        }
        if (activeDeckGain < 1 && fadeTimer === null) {
          fadeActiveTo(1, FADE_IN_MS);
        }
      }
    });

    el.addEventListener("pause", () => {
      // Atualiza estado real caso o sistema operacional ou fone pause o áudio externamente.
      if (idx === activeDeckIdx && !crossfading && decks) {
        const other = decks[idx === 0 ? 1 : 0];
        if (other.paused && state.playing) {
          setState({ playing: false });
        }
      }
    });
  };

  attachDeckEvents(0, a);
  attachDeckEvents(1, b);
  return decks;
}

/**
 * Crossfade equal-power de 2,2 s entre o deck atual e o deck reserva,
 * misturando a cauda natural da faixa com o início suave sem silêncio nem corte.
 * Usa `setInterval` para continuar operando mesmo se a aba ficar em segundo plano.
 */
function beginCrossfade(fromIdx: 0 | 1) {
  if (!decks || crossfading || !state.enabled || !state.ambient) return;
  const toIdx: 0 | 1 = fromIdx === 0 ? 1 : 0;
  const fromDeck = decks[fromIdx];
  const toDeck = decks[toIdx];

  crossfading = true;
  toDeck.currentTime = 0;
  toDeck.volume = 0;

  toDeck
    .play()
    .then(() => {
      if (!crossfading) {
        toDeck.pause();
        return;
      }
      const start = performance.now();
      const durationMs = CROSSFADE_SEC * 1000;

      const step = () => {
        if (!crossfading || !state.enabled || !state.ambient) {
          if (crossfadeTimer !== null) {
            clearInterval(crossfadeTimer);
            crossfadeTimer = null;
          }
          return;
        }
        const t = Math.min(1, (performance.now() - start) / durationMs);
        const target = effectiveTargetVolume();
        // Curva equal-power (seno/cosseno) mantém energia constante na emenda.
        fromDeck.volume = Math.max(0, Math.min(1, Math.cos(t * Math.PI * 0.5) * target));
        toDeck.volume = Math.max(0, Math.min(1, Math.sin(t * Math.PI * 0.5) * target));

        if (t >= 1) {
          completeCrossfade(fromIdx, toIdx);
        }
      };

      crossfadeTimer = setInterval(step, 25);
    })
    .catch(() => {
      crossfading = false;
    });
}

function fadeActiveTo(targetGain: number, durationMs: number, onDone?: () => void) {
  if (!decks || typeof window === "undefined") {
    onDone?.();
    return;
  }
  if (fadeTimer !== null) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
  const deck = decks[activeDeckIdx];
  const startGain = activeDeckGain;
  const startTime = performance.now();

  const step = () => {
    const t =
      durationMs <= 0 ? 1 : Math.min(1, (performance.now() - startTime) / durationMs);
    // Suavização quadrática ease-in-out
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    activeDeckGain = startGain + (targetGain - startGain) * eased;
    if (!crossfading) {
      deck.volume = Math.max(0, Math.min(1, activeDeckGain * Math.max(0, state.volume)));
    }
    if (t >= 1) {
      if (fadeTimer !== null) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
      activeDeckGain = targetGain;
      onDone?.();
    }
  };

  if (durationMs <= 0) {
    step();
    return;
  }
  fadeTimer = setInterval(step, 25);
}

function armFirstInteractionUnlock() {
  if (typeof window === "undefined" || unlockCleanup) return;

  const events = ["pointerdown", "click", "touchend", "keydown"] as const;

  const onInteract = (e: Event) => {
    // Se o clique inicial foi diretamente no controle de áudio, deixa o controle agir sem conflito.
    const target = e.target as { closest?: (selector: string) => unknown } | null;
    if (target?.closest?.("[data-audio-control]")) return;
    if (pendingIntroStartMs !== null) {
      flushPendingIntroIfActive();
    }
    if (unlockInFlight) return;
    if (!state.enabled || !state.ambient || state.volume <= 0 || state.playing) {
      if (pendingIntroStartMs === null) removeUnlockListeners();
      return;
    }
    unlockInFlight = true;
    startDeckPlayback(true);
  };

  const onVisibility = () => {
    if (
      typeof document !== "undefined" &&
      document.visibilityState === "visible" &&
      state.autoplayBlocked &&
      !state.playing &&
      !unlockInFlight &&
      state.enabled &&
      state.ambient &&
      state.volume > 0
    ) {
      unlockInFlight = true;
      startDeckPlayback(true);
    }
  };

  for (const ev of events) {
    window.addEventListener(ev, onInteract, { capture: true, passive: true });
  }
  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("visibilitychange", onVisibility);
  }

  unlockCleanup = () => {
    for (const ev of events) {
      window.removeEventListener(ev, onInteract, true);
    }
    if (typeof document !== "undefined" && document.removeEventListener) {
      document.removeEventListener("visibilitychange", onVisibility);
    }
  };
}

function startDeckPlayback(isAutoplayAttempt: boolean) {
  const pair = ensureDecks();
  if (!pair) return;
  const deck = pair[activeDeckIdx];

  if (state.volume <= 0) {
    setState({ playing: false, autoplayBlocked: false });
    return;
  }

  cancelFades();
  if (deck.paused) {
    activeDeckGain = 0;
    deck.volume = 0;
  }

  const playPromise = deck.play();
  if (!playPromise) {
    removeUnlockListeners();
    setState({ playing: true, autoplayBlocked: false });
    fadeActiveTo(1, FADE_IN_MS);
    return;
  }

  playPromise
    .then(() => {
      removeUnlockListeners();
      setState({ playing: true, autoplayBlocked: false });
      fadeActiveTo(1, FADE_IN_MS);
    })
    .catch(() => {
      unlockInFlight = false;
      if (isAutoplayAttempt) {
        setState({ playing: false, autoplayBlocked: true });
        armFirstInteractionUnlock();
      } else {
        setState({ playing: false });
      }
    });
}

function stopDeckPlayback(immediate = false) {
  removeUnlockListeners();
  if (!decks) {
    setState({ playing: false, autoplayBlocked: false });
    return;
  }
  const pair = decks;
  if (crossfadeTimer !== null) {
    clearInterval(crossfadeTimer);
    crossfadeTimer = null;
  }
  crossfading = false;

  const finalize = () => {
    pair[0].pause();
    pair[1].pause();
    pair[0].volume = 0;
    pair[1].volume = 0;
    activeDeckGain = 0;
    setState({ playing: false, autoplayBlocked: false });
  };

  if (immediate || !state.playing) {
    cancelFades();
    finalize();
    return;
  }

  // Atualiza estado visual imediatamente para refletir a ação do usuário enquanto executa fade-out.
  setState({ playing: false, autoplayBlocked: false });
  fadeActiveTo(0, FADE_OUT_MS, finalize);
}

/* --------------------- Efeitos sutis opcionais de UI (SFX) --------------------- */

const TONES: Record<
  SoundEffect,
  { freq: number; endFreq: number; duration: number; gain: number }
> = {
  open: { freq: 330, endFreq: 494, duration: 0.09, gain: 0.032 },
  close: { freq: 415, endFreq: 277, duration: 0.08, gain: 0.028 },
  discover: { freq: 392, endFreq: 523.25, duration: 0.085, gain: 0.03 },
  command: { freq: 440, endFreq: 523.25, duration: 0.05, gain: 0.024 },
  click: { freq: 370, endFreq: 349, duration: 0.04, gain: 0.022 },
  copy: { freq: 494, endFreq: 659.25, duration: 0.08, gain: 0.03 },
  face: { freq: 293.66, endFreq: 440, duration: 0.11, gain: 0.035 },
};

function getSfxContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!sfxCtx) sfxCtx = new Ctor();
  if (sfxCtx.state === "suspended") {
    sfxCtx.resume().catch(() => {});
  }
  return sfxCtx;
}

export const sound = {
  subscribe(listener: () => void) {
    ensureInitialized();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getState(): SoundState {
    ensureInitialized();
    return state;
  },

  getServerState(): SoundState {
    return DEFAULT_STATE;
  },

  isEnabled(): boolean {
    ensureInitialized();
    return state.enabled;
  },

  getServerSnapshot(): boolean {
    return DEFAULT_STATE.enabled;
  },

  /**
   * Inicializa a trilha ambiente uma única vez na entrada do site:
   * - Tenta autoplay se o usuário não silenciou/pausou anteriormente e não usa reduced-motion.
   * - Se bloqueado pelo navegador, agenda início automático na primeira interação.
   */
  initAutoplay() {
    ensureInitialized();
    if (autoplayBooted) return;
    autoplayBooted = true;

    if (prefersReducedMotion()) {
      setState({ playing: false, autoplayBlocked: false });
      return;
    }
    if (!state.enabled || !state.ambient || state.volume <= 0) {
      setState({ playing: false, autoplayBlocked: false });
      return;
    }
    startDeckPlayback(true);
  },

  /** Inicia explicitamente a trilha ambiente (reproduzir). */
  playAmbient() {
    ensureInitialized();
    const nextVolume = state.volume <= 0 ? DEFAULT_VOLUME : state.volume;
    setState({ enabled: true, ambient: true, volume: nextVolume });
    persist();
    if (!state.playing) {
      startDeckPlayback(false);
    }
  },

  /** Pausa suavemente a trilha ambiente (com fade-out) e salva preferência. */
  pauseAmbient() {
    ensureInitialized();
    setState({ ambient: false });
    persist();
    stopDeckPlayback(false);
  },

  /** Alterna Reproduzir / Pausar na Taskbar. */
  togglePlayback() {
    ensureInitialized();
    if (state.playing) {
      this.pauseAmbient();
    } else {
      this.playAmbient();
    }
  },

  /** Silencia ou reativa todo o áudio preservando preferências. */
  setEnabled(next: boolean) {
    ensureInitialized();
    if (state.enabled === next && (!next || state.playing || !state.ambient)) return;
    setState({ enabled: next });
    persist();
    if (!next) {
      this.cancelIntroSequence();
      stopDeckPlayback(false);
    } else if (state.ambient && state.volume > 0) {
      startDeckPlayback(false);
    }
  },

  setSfxEnabled(next: boolean) {
    ensureInitialized();
    if (state.sfx === next) return;
    setState({ sfx: next });
    persist();
    if (!next) {
      this.cancelIntroSequence();
    } else if (state.enabled) {
      this.play("click");
    }
  },

  setAmbientEnabled(next: boolean) {
    if (next) this.playAmbient();
    else this.pauseAmbient();
  },

  setVolume(vol: number) {
    ensureInitialized();
    const clamped = Math.max(0, Math.min(1, vol));
    if (Math.abs(state.volume - clamped) < 0.004 && (clamped <= 0 || state.enabled))
      return;
    const shouldResume = !state.enabled || state.volume <= 0 || state.autoplayBlocked;
    setState({ volume: clamped, enabled: clamped > 0 ? true : state.enabled });
    persist();

    if (clamped <= 0) {
      this.cancelIntroSequence();
      stopDeckPlayback(false);
      return;
    }
    if (activeIntroSession && sfxCtx) {
      try {
        activeIntroSession.masterGain.gain.setValueAtTime(
          introSfxGainMultiplier(clamped),
          sfxCtx.currentTime,
        );
      } catch {
        /* ignora */
      }
    }
    if (shouldResume && state.ambient && !state.playing) {
      startDeckPlayback(false);
      return;
    }
    if (decks && state.playing && !crossfading) {
      decks[activeDeckIdx].volume = Math.max(0, Math.min(1, activeDeckGain * clamped));
    }
  },

  toggle() {
    this.setEnabled(!this.isEnabled());
  },

  play(effect: SoundEffect) {
    ensureInitialized();
    if (!state.enabled || !state.sfx || state.volume <= 0 || prefersReducedMotion())
      return;
    const ctx = getSfxContext();
    if (!ctx) return;
    try {
      const cfg = TONES[effect];
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(cfg.freq, now);
      osc.frequency.exponentialRampToValueAtTime(cfg.endFreq, now + cfg.duration);
      const peak = Math.max(0.0002, cfg.gain * Math.max(0.18, state.volume));
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(peak, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + cfg.duration);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + cfg.duration + 0.02);
    } catch {
      /* áudio indisponível */
    }
  },

  /**
   * Reproduz o efeito sonoro da montagem do cubo sincronizado à abertura de 5,2 s.
   * - Toca simultaneamente à trilha Quiet Worlds (V2) sem reiniciá-la nem duplicar instâncias.
   * - Se o navegador suspender o AudioContext no carregamento inicial, agenda a continuação
   *   sincronizada (apenas cues restantes) na primeira interação enquanto a abertura durar.
   */
  playIntroSequence() {
    ensureInitialized();
    stopIntroSession(0);
    pendingIntroStartMs = null;

    if (!state.enabled || !state.sfx || state.volume <= 0 || prefersReducedMotion()) {
      return;
    }

    const ctx = getSfxContext();
    if (!ctx) return;

    const startedAtMs =
      typeof performance !== "undefined" ? performance.now() : Date.now();
    if (ctx.state === "suspended") {
      pendingIntroStartMs = startedAtMs;
      armFirstInteractionUnlock();
      ctx
        .resume()
        .then(() => {
          if (ctx.state === "running" && pendingIntroStartMs === startedAtMs) {
            flushPendingIntroIfActive();
          }
        })
        .catch(() => {
          /* mantém pendingIntroStartMs aguardando a 1ª interação do visitante */
        });
      return;
    }

    try {
      scheduleIntroCues(ctx, 0);
    } catch {
      /* áudio indisponível */
    }
  },

  /** Interrompe suavemente o efeito sonoro da abertura (skip, mute ou desmontagem). */
  cancelIntroSequence() {
    pendingIntroStartMs = null;
    stopIntroSession(60);
  },
};
