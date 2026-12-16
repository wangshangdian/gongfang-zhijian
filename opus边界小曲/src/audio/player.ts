import { BPM, SPB } from "../engine/time";

export type Mode = "synth" | "custom";

export class Player {
  ctx: AudioContext;
  out: GainNode;
  rec: MediaStreamAudioDestinationNode;
  buffer: AudioBuffer | null = null;
  src: AudioBufferSourceNode | null = null;
  el: HTMLAudioElement;
  elNode: MediaElementAudioSourceNode | null = null;
  mode: Mode = "synth";
  playing = false;
  startCtx = 0;
  startSec = 0;
  pausedSec = 0;
  customBpm = BPM;
  customOffset = 0;
  onEnded: (() => void) | null = null;

  constructor() {
    this.ctx = new AudioContext();
    this.out = this.ctx.createGain();
    this.out.connect(this.ctx.destination);
    this.rec = this.ctx.createMediaStreamDestination();
    this.out.connect(this.rec);
    this.el = new Audio();
    this.el.crossOrigin = "anonymous";
    this.el.addEventListener("ended", () => { this.playing = false; this.onEnded?.(); });
  }

  setCustomFile(file: File) {
    this.el.src = URL.createObjectURL(file);
    if (!this.elNode) { this.elNode = this.ctx.createMediaElementSource(this.el); this.elNode.connect(this.out); }
  }

  private spb() { return this.mode === "synth" ? SPB : 60 / this.customBpm; }

  /** current timeline position in beats */
  beat(): number {
    if (this.mode === "custom") return (this.el.currentTime - this.customOffset) / this.spb();
    const sec = this.playing ? this.ctx.currentTime - this.startCtx + this.startSec : this.pausedSec;
    return sec / SPB;
  }

  async play(fromBeat?: number) {
    await this.ctx.resume();
    const beat = fromBeat ?? this.beat();
    this.stopSrc();
    if (this.mode === "custom") {
      this.el.currentTime = Math.max(0, beat * this.spb() + this.customOffset);
      await this.el.play();
      this.playing = true;
      return;
    }
    if (!this.buffer) return;
    const sec = Math.max(0, beat * SPB);
    if (sec >= this.buffer.duration) return;
    const s = this.ctx.createBufferSource();
    s.buffer = this.buffer;
    s.connect(this.out);
    s.onended = () => { if (this.src === s) { this.playing = false; this.pausedSec = this.buffer!.duration; this.onEnded?.(); } };
    this.startCtx = this.ctx.currentTime + 0.02;
    this.startSec = sec;
    s.start(this.startCtx, sec);
    this.src = s;
    this.playing = true;
  }

  pause() {
    if (this.mode === "custom") { this.el.pause(); this.playing = false; return; }
    this.pausedSec = this.beat() * SPB;
    this.stopSrc();
    this.playing = false;
  }

  seek(beat: number) {
    if (this.playing) { this.play(beat); return; }
    if (this.mode === "custom") this.el.currentTime = Math.max(0, beat * this.spb() + this.customOffset);
    else this.pausedSec = Math.max(0, beat * SPB);
  }

  setMode(m: Mode) {
    const b = this.beat();
    this.pause();
    this.mode = m;
    this.seek(b);
  }

  private stopSrc() {
    if (this.src) { const s = this.src; this.src = null; try { s.stop(); } catch { /* noop */ } }
  }
}
