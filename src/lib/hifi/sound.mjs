// The morning's sound, made on the spot: a soft held chord, a light breeze, temple-bell notes and
// footfalls. It starts on the chord of the Jagdamba gate in TS Labs.

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const CHORD = [50, 57, 62, 69];

export class Sound {
  #ctx = null;
  #master;
  on;

  constructor(on) {
    this.on = on;
  }
  get enabled() {
    return this.on;
  }

  /** Must be called from a click or key press, or the browser keeps it silent. */
  start() {
    if (!this.on || typeof AudioContext === "undefined") return;
    if (this.#ctx) {
      void this.#ctx.resume();
      this.#fade(1, 1.2);
      return;
    }
    const ctx = (this.#ctx = new AudioContext());
    this.#master = new GainNode(ctx, { gain: 0 });
    this.#master.connect(ctx.destination);

    const soften = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 850, Q: 0.4 });
    soften.connect(new GainNode(ctx, { gain: 0.028 })).connect(this.#master);
    CHORD.forEach((midi, i) => {
      const voice = new OscillatorNode(ctx, { type: "triangle", frequency: hz(midi), detune: i % 2 ? 4 : -4 });
      const level = new GainNode(ctx, { gain: i ? 0.55 : 0.9 });
      const swell = new OscillatorNode(ctx, { frequency: 0.045 + i * 0.017 });
      swell.connect(new GainNode(ctx, { gain: 0.3 })).connect(level.gain);
      voice.connect(level).connect(soften);
      voice.start();
      swell.start();
    });

    const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const breeze = new AudioBufferSourceNode(ctx, { buffer: noise, loop: true });
    const band = new BiquadFilterNode(ctx, { type: "bandpass", frequency: 560, Q: 0.5 });
    const wash = new GainNode(ctx, { gain: 0.012 });
    const gust = new OscillatorNode(ctx, { frequency: 0.09 });
    gust.connect(new GainNode(ctx, { gain: 0.008 })).connect(wash.gain);
    breeze.connect(band).connect(wash).connect(this.#master);
    breeze.start();
    gust.start();
    this.#fade(1, 3);
  }
  toggle(on) {
    this.on = on;
    if (on) this.start();
    else this.#fade(0, 0.4);
  }
  rest() {
    if (this.#ctx?.state === "running") void this.#ctx.suspend();
  }
  wake() {
    if (this.on && this.#ctx?.state === "suspended") void this.#ctx.resume();
  }
  #fade(to, seconds) {
    if (!this.#ctx) return;
    const now = this.#ctx.currentTime;
    this.#master.gain.cancelScheduledValues(now);
    this.#master.gain.setValueAtTime(this.#master.gain.value, now);
    this.#master.gain.linearRampToValueAtTime(to, now + seconds);
  }
  #note(midi, gain, length, delay = 0) {
    const ctx = this.on && this.#ctx?.state === "running" ? this.#ctx : null;
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const tone = new OscillatorNode(ctx, { type: "sine", frequency: hz(midi) });
    const env = new GainNode(ctx, { gain: 0.0001 });
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    tone.connect(env).connect(this.#master);
    tone.start(t);
    tone.stop(t + length);
  }
  step() {
    this.#note(36 + Math.random() * 4, 0.05, 0.1);
  }
  /** A counter opening, or closing. */
  lift(up) {
    (up ? [74, 81] : [74]).forEach((midi, i) => this.#note(midi, 0.045, 1.5, i * 0.09));
  }
  /** The way out. */
  chime() {
    [62, 69, 74, 81].forEach((midi, i) => this.#note(midi, 0.05, 2.4, i * 0.11));
  }
  dispose() {
    void this.#ctx?.close().catch(() => undefined);
    this.#ctx = null;
  }
}
