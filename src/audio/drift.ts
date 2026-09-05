export type DriftSettings = {
  warmth: number;
  space: number;
  wander: number;
  volume: number;
};
export const defaultSettings: DriftSettings = {
  warmth: 62,
  space: 68,
  wander: 35,
  volume: 48,
};

export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let n = state;
    n = Math.imul(n ^ (n >>> 15), n | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const limit = (n: number) =>
  Math.min(100, Math.max(0, Number.isFinite(n) ? n : 0));
const roots = [48, 50, 53, 55];
const chords = [
  [0, 7, 14, 16],
  [-3, 4, 7, 14],
  [-7, 0, 9, 16],
  [-5, 2, 7, 14],
];
const pentatonic = [0, 2, 4, 7, 9];
type Voice = { gain: GainNode; oscillators: OscillatorNode[] };

// Shared by the real-time instrument and the offline audio verification harness.
export class DriftGraph {
  readonly analyser: AnalyserNode;
  readonly master: GainNode;
  private readonly bus: BiquadFilterNode;
  private readonly wet: GainNode;
  private readonly echoSend: GainNode;
  private readonly nodes: AudioNode[];
  private readonly voices = new Set<Voice>();

  constructor(
    readonly context: BaseAudioContext,
    settings: DriftSettings,
  ) {
    const ctx = context;
    this.bus = ctx.createBiquadFilter();
    this.bus.type = "lowpass";
    this.bus.Q.value = 0.35;
    const dry = ctx.createGain();
    dry.gain.value = 0.7;
    const reverb = ctx.createConvolver();
    const random = seededRandom(71207);
    const impulse = ctx.createBuffer(
      2,
      Math.floor(ctx.sampleRate * 5),
      ctx.sampleRate,
    );
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      let previous = 0;
      for (let i = 0; i < data.length; i++) {
        previous = (previous + (random() * 2 - 1) * 0.45) / 1.45;
        data[i] = previous * (1 - i / data.length) ** 2.7;
      }
    }
    reverb.buffer = impulse;
    this.wet = ctx.createGain();
    const delay = ctx.createDelay(3);
    delay.delayTime.value = 0.83;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const echoFilter = ctx.createBiquadFilter();
    echoFilter.frequency.value = 1800;
    this.echoSend = ctx.createGain();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 5;
    compressor.attack.value = 0.02;
    compressor.release.value = 0.8;
    this.master = ctx.createGain();
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.bus.connect(dry).connect(compressor);
    this.bus.connect(reverb).connect(this.wet).connect(compressor);
    this.bus.connect(this.echoSend).connect(delay).connect(echoFilter);
    echoFilter.connect(feedback).connect(delay);
    echoFilter.connect(compressor);
    compressor
      .connect(this.master)
      .connect(this.analyser)
      .connect(ctx.destination);
    this.nodes = [
      this.bus,
      dry,
      reverb,
      this.wet,
      delay,
      feedback,
      echoFilter,
      this.echoSend,
      compressor,
      this.master,
      this.analyser,
    ];
    this.update(settings, 0);
  }

  update(settings: DriftSettings, smoothing = 0.3) {
    const at = this.context.currentTime;
    this.bus.frequency.setTargetAtTime(
      400 + (1 - limit(settings.warmth) / 100) ** 2 * 4600,
      at,
      smoothing || 0.001,
    );
    this.wet.gain.setTargetAtTime(
      0.12 + (limit(settings.space) / 100) * 0.65,
      at,
      smoothing || 0.001,
    );
    this.echoSend.gain.setTargetAtTime(
      (limit(settings.space) / 100) * 0.18,
      at,
      smoothing || 0.001,
    );
    this.master.gain.setTargetAtTime(
      (limit(settings.volume) / 100) ** 2 * 1.4,
      at,
      smoothing || 0.001,
    );
  }

  tone(
    midi: number,
    time: number,
    duration: number,
    level: number,
    pan: number,
    pad: boolean,
  ) {
    const ctx = this.context;
    const envelope = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    envelope.connect(panner).connect(this.bus);
    const attack = pad ? 3.8 : 0.045;
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(level, time + attack);
    if (pad) envelope.gain.setValueAtTime(level * 0.82, time + duration * 0.56);
    envelope.gain.exponentialRampToValueAtTime(0.00001, time + duration);
    envelope.gain.linearRampToValueAtTime(0, time + duration + 0.05);
    const oscillators = [ctx.createOscillator(), ctx.createOscillator()];
    const voice: Voice = { gain: envelope, oscillators };
    this.voices.add(voice);
    oscillators.forEach((oscillator, i) => {
      oscillator.type = pad ? "triangle" : "sine";
      oscillator.frequency.value =
        frequency(midi) * (pad ? 1 : i === 0 ? 1 : 2);
      oscillator.detune.value = pad ? (i === 0 ? -3 : 3) : 0;
      const partial = ctx.createGain();
      partial.gain.value = pad ? 0.5 : i === 0 ? 0.85 : 0.15;
      oscillator.connect(partial).connect(envelope);
      oscillator.start(time);
      oscillator.stop(time + duration + 0.1);
      oscillator.onended = () => {
        oscillator.disconnect();
        partial.disconnect();
        if (i === 1) {
          envelope.disconnect();
          panner.disconnect();
          this.voices.delete(voice);
        }
      };
    });
  }

  fadeVoices() {
    const time = this.context.currentTime;
    for (const voice of this.voices) {
      voice.gain.gain.cancelAndHoldAtTime(time);
      voice.gain.gain.linearRampToValueAtTime(0, time + 1.8);
      for (const oscillator of voice.oscillators) oscillator.stop(time + 1.9);
    }
  }

  destroy() {
    for (const voice of this.voices) {
      for (const oscillator of voice.oscillators) {
        oscillator.onended = null;
        oscillator.stop();
        oscillator.disconnect();
      }
      voice.gain.disconnect();
    }
    this.voices.clear();
    this.nodes.forEach((node) => node.disconnect());
  }
}

export class DriftScore {
  private random: () => number;
  private root: number;
  private chordIndex = 0;
  private nextChord: number;
  private nextNote: number;

  constructor(seed: number, start: number) {
    this.random = seededRandom(seed);
    this.root = roots[Math.floor(this.random() * roots.length)];
    this.nextChord = start;
    this.nextNote = start + 0.3;
  }

  schedule(graph: DriftGraph, until: number, wander: number) {
    const now = graph.context.currentTime;
    // Resume after background timer throttling without a burst of missed notes.
    if (this.nextChord < now) this.nextChord = now + 0.08;
    if (this.nextNote < now) this.nextNote = now + 0.1;
    while (this.nextChord < until) {
      const chord = chords[this.chordIndex % chords.length];
      chord.forEach((interval, i) => {
        graph.tone(
          this.root + interval,
          this.nextChord + i * 0.12,
          23,
          0.055,
          (i - 1.5) * 0.36,
          true,
        );
      });
      this.chordIndex++;
      this.nextChord += 17 + this.random() * 3;
    }
    while (this.nextNote < until) {
      const octave = this.random() < limit(wander) / 140 ? 24 : 12;
      const note = pentatonic[Math.floor(this.random() * pentatonic.length)];
      graph.tone(
        this.root + octave + note,
        this.nextNote,
        5.5 + this.random() * 3,
        0.055 + this.random() * 0.025,
        (this.random() - 0.5) * 1.4,
        false,
      );
      this.nextNote +=
        2.4 + (1 - limit(wander) / 100) * 5.5 + this.random() * 3;
    }
  }
}

export class DriftEngine {
  readonly context: AudioContext;
  readonly graph: DriftGraph;
  private score: DriftScore;
  private timer: ReturnType<typeof setInterval> | undefined;
  private stopped = false;
  private restoreAudioSession: (() => void) | undefined;

  constructor(
    private settings: DriftSettings,
    seed: number,
  ) {
    this.context = new AudioContext();
    this.graph = new DriftGraph(this.context, settings);
    this.score = new DriftScore(seed, this.context.currentTime + 0.1);
  }

  async start() {
    if (this.stopped) return;
    // iOS otherwise treats Web Audio as ambient sound and mutes it in Silent
    // Mode. Request music playback within the play button's user gesture.
    const session = (
      navigator as Navigator & { audioSession?: { type: string } }
    ).audioSession;
    if (session && !this.restoreAudioSession) {
      const previousType = session.type;
      session.type = "playback";
      this.restoreAudioSession = () => {
        if (session.type === "playback") session.type = previousType;
      };
    }
    await this.context.resume();
    if (this.stopped) return;
    const tick = () =>
      this.score.schedule(
        this.graph,
        this.context.currentTime + 2,
        this.settings.wander,
      );
    tick();
    clearInterval(this.timer);
    this.timer = setInterval(tick, 300);
  }

  update(settings: DriftSettings) {
    if (this.stopped) return;
    this.settings = settings;
    this.graph.update(settings);
  }

  reseed(seed: number) {
    if (this.stopped) return;
    this.graph.fadeVoices();
    this.score = new DriftScore(seed, this.context.currentTime + 0.15);
    this.score.schedule(
      this.graph,
      this.context.currentTime + 2,
      this.settings.wander,
    );
  }

  async stop() {
    if (this.stopped) return;
    this.stopped = true;
    clearInterval(this.timer);
    if (this.context.state === "running") {
      this.graph.master.gain.cancelAndHoldAtTime(this.context.currentTime);
      this.graph.master.gain.linearRampToValueAtTime(
        0,
        this.context.currentTime + 0.35,
      );
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
    try {
      this.graph.destroy();
      if (this.context.state !== "closed") await this.context.close();
    } finally {
      this.restoreAudioSession?.();
      this.restoreAudioSession = undefined;
    }
  }
}
