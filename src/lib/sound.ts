/**
 * Identidade sonora do THE CUBE — Trilha original "Quiet Worlds (V2)".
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
    if (unlockInFlight) return;
    if (!state.enabled || !state.ambient || state.volume <= 0 || state.playing) {
      removeUnlockListeners();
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
    if (next && state.enabled) this.play("click");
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
      stopDeckPlayback(false);
      return;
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

  /** Mantido como no-op seguro para não sobrepor notas sintéticas à composição Quiet Worlds V2. */
  playIntroSequence() {
    /* A composição original Quiet Worlds V2 conduz a atmosfera desde a abertura. */
  },

  cancelIntroSequence() {
    /* Nenhuma sequência sintética a cancelar. */
  },
};
