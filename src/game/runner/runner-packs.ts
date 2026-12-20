// Optional synthesized music packs (lo-fi / chiptune) and per-level jingles. All WebAudio, no files.
export type PackId = 'default' | 'lofi' | 'chip';
export const PACKS: PackId[] = ['default', 'lofi', 'chip'];
export const PACK_LABEL: Record<PackId, string> = { default: 'Classic', lofi: 'Lo-fi', chip: 'Chiptune' };
const KEY = 'shayan-runner-pack';

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

export function readPack(): PackId {
  try {
    const v = localStorage.getItem(KEY) as PackId | null;
    if (v && PACKS.includes(v)) return v;
  } catch {}
  return 'default';
}
export function savePack(p: PackId) {
  try {
    localStorage.setItem(KEY, p);
  } catch {}
}

const LOFI_CHORDS = [[57, 60, 64, 67], [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59]]; // Am7 Dm7 G7 Cmaj7
const CHIP_ROOTS = [57, 53, 48, 55];

export class RunnerPacks {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer = 0;
  private step = 0;
  private next = 0;
  private pack: PackId = 'default';
  private muted = false;

  private ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) this.stop();
  }

  private tone(freq: number, t: number, dur: number, type: OscillatorType, vol: number, lp = 0) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node: AudioNode = osc;
    if (lp) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lp;
      osc.connect(f);
      node = f;
    }
    node.connect(gain).connect(this.master!);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private noise(t: number, dur: number, vol: number, hp: number) {
    const ctx = this.ctx!;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master!);
    src.start(t);
  }

  private schedule(step: number, t: number, spb: number) {
    if (this.pack === 'lofi') {
      const chord = LOFI_CHORDS[Math.floor(step / 8) % 4];
      const i = step % 8;
      if (i === 0) chord.forEach((n) => this.tone(midi(n), t, spb * 3.6, 'triangle', 0.07, 1400));
      if (i === 0 || i === 5) this.tone(midi(chord[0] - 12), t, spb * 0.9, 'sine', 0.2);
      if (i % 2 === 1) this.noise(t, 0.05, 0.05, 7000);
      if (i === 4) this.noise(t, 0.12, 0.08, 1800);
      if (i === 3 || i === 6) this.tone(midi(chord[(step * 3) % 4] + 12), t, spb * 0.8, 'sine', 0.05, 2200);
    } else if (this.pack === 'chip') {
      const root = CHIP_ROOTS[Math.floor(step / 16) % 4];
      const i = step % 16;
      const arp = [0, 4, 7, 12][i % 4];
      this.tone(midi(root + 12 + arp), t, spb * 0.45, 'square', 0.05);
      if (i % 4 === 0) this.tone(midi(root - 12), t, spb * 1.6, 'triangle', 0.2);
      if (i % 8 === 4) this.noise(t, 0.09, 0.09, 2500);
      if (i % 2 === 0) this.noise(t, 0.025, 0.035, 9000);
      if (i % 8 === 6) this.tone(midi(root + 24 + [0, 7, 5, 3][(i >> 3) & 3]), t, spb * 0.5, 'square', 0.035);
    }
  }

  start(pack: PackId, getSpeed: () => number) {
    this.stop();
    this.pack = pack;
    if (pack === 'default' || this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    this.step = 0;
    this.next = ctx.currentTime + 0.05;
    this.timer = window.setInterval(() => {
      const bpm = (pack === 'lofi' ? 76 : 138) * (0.9 + (Math.min(520, getSpeed()) - 265) / 1400);
      const spb = 60 / bpm / (pack === 'lofi' ? 2 : 4);
      while (this.next < ctx.currentTime + 0.3) {
        this.schedule(this.step++, this.next, spb);
        this.next += spb;
      }
    }, 90);
  }

  isPlaying(pack: PackId) {
    return this.timer !== 0 && this.pack === pack;
  }

  stop() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = 0;
  }

  /** Rising arpeggio, higher with every level. */
  jingle(level: number) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const base = 72 + (level - 1) * 2;
    const t = ctx.currentTime + 0.02;
    [0, 4, 7, 12, level >= 4 ? 16 : 19].forEach((n, i) => this.tone(midi(base + n), t + i * 0.085, 0.22, 'square', 0.06));
  }

  dispose() {
    this.stop();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }
}
