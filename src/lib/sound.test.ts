import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface ListenerEntry {
  fn: (ev: unknown) => void;
}

class FakeAudio {
  static instances: FakeAudio[] = [];
  static blockNextPlay = false;

  src = "";
  preload = "";
  loop = false;
  volume = 1;
  currentTime = 0;
  duration = 58.182;
  paused = true;
  playCount = 0;
  pauseCount = 0;

  private listeners = new Map<string, ListenerEntry[]>();

  constructor() {
    FakeAudio.instances.push(this);
  }

  addEventListener(type: string, fn: (ev: unknown) => void) {
    const arr = this.listeners.get(type) ?? [];
    arr.push({ fn });
    this.listeners.set(type, arr);
  }

  dispatch(type: string) {
    const arr = this.listeners.get(type) ?? [];
    for (const entry of arr) entry.fn({});
  }

  play(): Promise<void> {
    this.playCount += 1;
    if (FakeAudio.blockNextPlay) {
      FakeAudio.blockNextPlay = false;
      this.paused = true;
      return Promise.reject(new DOMException("Autoplay blocked", "NotAllowedError"));
    }
    this.paused = false;
    return Promise.resolve();
  }

  pause() {
    this.pauseCount += 1;
    this.paused = true;
    this.dispatch("pause");
  }
}

function setupBrowserEnv(opts?: {
  reducedMotion?: boolean;
  stored?: Record<string, unknown>;
}) {
  const storage = new Map<string, string>();
  if (opts?.stored) {
    storage.set("the-cube.audio.v3", JSON.stringify(opts.stored));
  }

  const windowListeners = new Map<string, Set<(ev: unknown) => void>>();

  const fakeWindow = {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, val: string) => {
        storage.set(key, val);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    },
    matchMedia: (query: string) => ({
      matches:
        query === "(prefers-reduced-motion: reduce)"
          ? Boolean(opts?.reducedMotion)
          : false,
    }),
    addEventListener: (type: string, fn: (ev: unknown) => void) => {
      const set = windowListeners.get(type) ?? new Set();
      set.add(fn);
      windowListeners.set(type, set);
    },
    removeEventListener: (type: string, fn: (ev: unknown) => void) => {
      windowListeners.get(type)?.delete(fn);
    },
    dispatch: (type: string, ev: unknown = {}) => {
      const set = windowListeners.get(type);
      if (!set) return;
      for (const fn of [...set]) fn(ev);
    },
  };

  vi.stubGlobal("window", fakeWindow);
  vi.stubGlobal("Audio", FakeAudio);
  return { fakeWindow, storage };
}

describe("motor de áudio Quiet Worlds V2 (src/lib/sound.ts)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.resetModules();
    FakeAudio.instances = [];
    FakeAudio.blockNextPlay = false;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("inicia autoplay com fade-in até 10% (0.10) usando o WAV original e sem duplicar instâncias", async () => {
    setupBrowserEnv();
    const { sound, SOUNDTRACK_URL, DEFAULT_VOLUME } = await import("@/lib/sound");

    expect(SOUNDTRACK_URL).toBe("/audio/the_cube_quiet_worlds_v2.wav");
    expect(DEFAULT_VOLUME).toBe(0.1);

    sound.initAutoplay();
    // Chamar initAutoplay novamente não pode recarregar nem criar novos decks
    sound.initAutoplay();
    await Promise.resolve();

    expect(FakeAudio.instances).toHaveLength(2);
    expect(FakeAudio.instances[0].src).toBe(SOUNDTRACK_URL);
    expect(FakeAudio.instances[0].preload).toBe("auto");
    expect(FakeAudio.instances[1].preload).toBe("none");
    expect(sound.getState().playing).toBe(true);
    expect(sound.getState().autoplayBlocked).toBe(false);
    expect(FakeAudio.instances[0].volume).toBe(0);

    // Após o fade-in (1800 ms), o volume atinge exatamente 10%
    vi.advanceTimersByTime(1900);
    expect(FakeAudio.instances[0].volume).toBeCloseTo(0.1, 3);
  });

  it("quando o navegador bloqueia autoplay, sinaliza autoplayBlocked e inicia na 1ª interação fora dos controles de áudio", async () => {
    const { fakeWindow } = setupBrowserEnv();
    FakeAudio.blockNextPlay = true;
    const { sound } = await import("@/lib/sound");

    sound.initAutoplay();
    await Promise.resolve();
    await Promise.resolve();

    expect(sound.getState().playing).toBe(false);
    expect(sound.getState().autoplayBlocked).toBe(true);

    // Clique dentro de um controle [data-audio-control] não deve disparar o desbloqueio automático
    fakeWindow.dispatch("pointerdown", {
      target: { closest: (sel: string) => (sel === "[data-audio-control]" ? {} : null) },
    });
    await Promise.resolve();
    expect(sound.getState().playing).toBe(false);
    expect(sound.getState().autoplayBlocked).toBe(true);

    // Primeira interação comum na página desbloqueia e inicia reprodução suavemente
    fakeWindow.dispatch("pointerdown", {
      target: { closest: () => null },
    });
    await Promise.resolve();
    expect(sound.getState().playing).toBe(true);
    expect(sound.getState().autoplayBlocked).toBe(false);

    vi.advanceTimersByTime(1900);
    expect(FakeAudio.instances[0].volume).toBeCloseTo(0.1, 3);
  });

  it("mantém o desbloqueio armado se pointerdown for rejeitado (Safari/iOS) e inicia no click/touchend seguinte", async () => {
    const { fakeWindow } = setupBrowserEnv();
    FakeAudio.blockNextPlay = true;
    const { sound } = await import("@/lib/sound");

    sound.initAutoplay();
    await Promise.resolve();
    await Promise.resolve();
    expect(sound.getState().autoplayBlocked).toBe(true);

    // Simula Safari/iOS rejeitando play() no pointerdown
    FakeAudio.blockNextPlay = true;
    fakeWindow.dispatch("pointerdown", { target: { closest: () => null } });
    await Promise.resolve();
    await Promise.resolve();
    expect(sound.getState().playing).toBe(false);
    expect(sound.getState().autoplayBlocked).toBe(true);

    // Evento click/touchend imediatamente seguinte desbloqueia e inicia fade-in
    fakeWindow.dispatch("click", { target: { closest: () => null } });
    await Promise.resolve();
    expect(sound.getState().playing).toBe(true);
    expect(sound.getState().autoplayBlocked).toBe(false);

    vi.advanceTimersByTime(1900);
    expect(FakeAudio.instances[0].volume).toBeCloseTo(0.1, 3);
  });

  it("respeita prefers-reduced-motion sem autoplay, mas permite Play manual", async () => {
    setupBrowserEnv({ reducedMotion: true });
    const { sound } = await import("@/lib/sound");

    sound.initAutoplay();
    await Promise.resolve();

    expect(FakeAudio.instances).toHaveLength(0);
    expect(sound.getState().playing).toBe(false);
    expect(sound.getState().autoplayBlocked).toBe(false);

    // Visitante decide dar Play manualmente
    sound.playAmbient();
    await Promise.resolve();
    expect(sound.getState().playing).toBe(true);
    expect(FakeAudio.instances).toHaveLength(2);
  });

  it("executa crossfade equal-power contínuo entre Deck A e Deck B próximo ao final da faixa", async () => {
    setupBrowserEnv();
    const { sound } = await import("@/lib/sound");

    sound.initAutoplay();
    await Promise.resolve();
    vi.advanceTimersByTime(1900);

    const [deckA, deckB] = FakeAudio.instances;
    expect(deckA.paused).toBe(false);
    expect(deckB.paused).toBe(true);

    // Simula chegada aos últimos 2,0 s da faixa (CROSSFADE_SEC = 2.2 s)
    deckA.currentTime = deckA.duration - 2.0;
    deckA.dispatch("timeupdate");
    await Promise.resolve();

    expect(deckB.paused).toBe(false);

    // Meio do crossfade (~1,1 s): ambos os decks tocam em curva equal-power (~0.0707 cada)
    vi.advanceTimersByTime(1100);
    expect(deckA.volume).toBeGreaterThan(0.04);
    expect(deckB.volume).toBeGreaterThan(0.04);

    // Fim do crossfade (~2,3 s): Deck A pausado e zerado, Deck B em 10%
    vi.advanceTimersByTime(1300);
    expect(deckA.paused).toBe(true);
    expect(deckA.volume).toBe(0);
    expect(deckB.paused).toBe(false);
    expect(deckB.volume).toBeCloseTo(0.1, 3);
    expect(sound.getState().playing).toBe(true);
  });

  it("persiste volume e pausa no localStorage e respeita preferência pausada na próxima visita", async () => {
    const { storage } = setupBrowserEnv();
    const { sound, AUDIO_STORAGE_KEY } = await import("@/lib/sound");

    sound.initAutoplay();
    await Promise.resolve();
    vi.advanceTimersByTime(1900);

    sound.setVolume(0.25);
    expect(FakeAudio.instances[0].volume).toBeCloseTo(0.25, 3);

    sound.pauseAmbient();
    expect(sound.getState().playing).toBe(false);
    expect(sound.getState().ambient).toBe(false);

    // Fade-out conclui após 600 ms e pausa fisicamente o elemento
    vi.advanceTimersByTime(700);
    expect(FakeAudio.instances[0].paused).toBe(true);
    expect(FakeAudio.instances[0].volume).toBe(0);

    const saved = JSON.parse(storage.get(AUDIO_STORAGE_KEY) ?? "{}");
    expect(saved.volume).toBeCloseTo(0.25, 3);
    expect(saved.ambient).toBe(false);

    // Nova sessão carregando preferências salvas não inicia autoplay
    vi.resetModules();
    FakeAudio.instances = [];
    setupBrowserEnv({ stored: saved });
    const reloaded = await import("@/lib/sound");
    reloaded.sound.initAutoplay();
    await Promise.resolve();

    expect(reloaded.sound.getState().volume).toBeCloseTo(0.25, 3);
    expect(reloaded.sound.getState().ambient).toBe(false);
    expect(reloaded.sound.getState().playing).toBe(false);
    expect(FakeAudio.instances).toHaveLength(0);
  });
});
