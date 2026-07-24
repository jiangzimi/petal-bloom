/** 轻量 WebAudio 音效，无需资源文件 */
export class AudioBus {
  enabled = true;
  volume = 0.35;
  private ctx: AudioContext | null = null;

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  private beep(
    freq: number,
    dur: number,
    type: OscillatorType = "square",
    gain = 0.08,
  ): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain * this.volume, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  hit(): void {
    this.beep(520, 0.05, "square", 0.05);
  }
  kill(): void {
    this.beep(280, 0.08, "triangle", 0.07);
    setTimeout(() => this.beep(420, 0.06, "triangle", 0.05), 40);
  }
  pickup(): void {
    this.beep(880, 0.07, "sine", 0.06);
  }
  craftOk(): void {
    this.beep(523, 0.08, "sine", 0.07);
    setTimeout(() => this.beep(659, 0.1, "sine", 0.07), 70);
  }
  craftFail(): void {
    this.beep(180, 0.12, "sawtooth", 0.04);
  }
  hurt(): void {
    this.beep(140, 0.1, "sawtooth", 0.06);
  }
  levelUp(): void {
    this.beep(392, 0.08, "sine", 0.07);
    setTimeout(() => this.beep(523, 0.08, "sine", 0.07), 80);
    setTimeout(() => this.beep(659, 0.12, "sine", 0.08), 160);
  }
  portal(): void {
    this.beep(300, 0.15, "sine", 0.05);
  }
  ui(): void {
    this.beep(660, 0.04, "sine", 0.04);
  }
  death(): void {
    this.beep(200, 0.15, "triangle", 0.08);
    setTimeout(() => this.beep(120, 0.2, "triangle", 0.07), 100);
  }
}

export const audio = new AudioBus();
