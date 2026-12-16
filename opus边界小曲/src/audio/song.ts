import { ARR, BPM, IMPACT_BARS, ACCENTS, RISER_BARS, ROLL_BARS, TOTAL_BARS, TAIL_SEC, has } from "../engine/time";

const SPB = 60 / BPM;
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

// vi - IV - I - V  (Am F C G)
const BASS = [45, 41, 48, 43];
const ARP = [
  [69, 72, 76, 81],
  [65, 69, 72, 77],
  [64, 67, 72, 76],
  [62, 67, 71, 74],
];
const PAD = [
  [57, 60, 64, 69],
  [53, 57, 60, 65],
  [55, 60, 64, 67],
  [55, 59, 62, 67],
];
const ARP_PAT = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 3, 1, 2];
// 8th-note lead motif, 4 bars (0 = rest, -1 = hold)
const LEAD_A = [
  [76, 0, 74, 76, 0, 79, 76, 74],
  [72, -1, 0, 69, 72, 0, 74, 0],
  [76, 0, 74, 76, 0, 79, 81, 79],
  [74, -1, 0, 71, 74, -1, 0, 0],
];
const LEAD_B = [
  [81, 0, 79, 81, 0, 84, 81, 79],
  [77, -1, 0, 76, 77, 0, 79, 0],
  [79, 0, 76, 79, 0, 84, 83, 79],
  [83, -1, 0, 79, 86, -1, -1, 0],
];

export async function renderSong(sampleRate = 44100): Promise<AudioBuffer> {
  const dur = TOTAL_BARS * 4 * SPB + TAIL_SEC;
  const ctx = new OfflineAudioContext(2, Math.ceil(dur * sampleRate), sampleRate);

  // ---------- buses ----------
  const master = ctx.createGain();
  master.gain.value = 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.15;
  master.connect(comp).connect(ctx.destination);

  const drums = ctx.createGain(); drums.gain.value = 0.9; drums.connect(master);
  const music = ctx.createGain(); music.gain.value = 1; music.connect(master); // sidechained

  // reverb
  const rev = ctx.createConvolver();
  const irLen = Math.floor(sampleRate * 2.4);
  const ir = ctx.createBuffer(2, irLen, sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.2);
  }
  rev.buffer = ir;
  const revOut = ctx.createGain(); revOut.gain.value = 0.32;
  rev.connect(revOut).connect(master);

  // delay (dotted 8th)
  const dly = ctx.createDelay(2); dly.delayTime.value = SPB * 0.75;
  const fb = ctx.createGain(); fb.gain.value = 0.32;
  const dlf = ctx.createBiquadFilter(); dlf.type = "lowpass"; dlf.frequency.value = 3000;
  dly.connect(dlf).connect(fb).connect(dly);
  const dlyOut = ctx.createGain(); dlyOut.gain.value = 0.22;
  dlf.connect(dlyOut).connect(music);

  const noise = ctx.createBuffer(1, sampleRate * 2, sampleRate);
  { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const noiseSrc = (t: number, len: number) => {
    const s = ctx.createBufferSource(); s.buffer = noise; s.start(t, Math.random() * 0.5, len); return s;
  };

  // ---------- instruments ----------
  const kick = (t: number, v = 1) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    g.gain.setValueAtTime(1.1 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(g).connect(drums); o.start(t); o.stop(t + 0.45);
    const n = noiseSrc(t, 0.02); const ng = ctx.createGain(); const nf = ctx.createBiquadFilter();
    nf.type = "highpass"; nf.frequency.value = 2000;
    ng.gain.setValueAtTime(0.35 * v, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.02);
    n.connect(nf).connect(ng).connect(drums);
    // sidechain pump
    music.gain.setValueAtTime(0.35, t);
    music.gain.linearRampToValueAtTime(1, t + SPB * 0.55);
  };
  const clap = (t: number, v = 1) => {
    const n = noiseSrc(t, 0.3); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
    f.type = "bandpass"; f.frequency.value = 1700; f.Q.value = 0.9;
    g.gain.setValueAtTime(0, t);
    for (let i = 0; i < 3; i++) { g.gain.setValueAtTime(0.75 * v, t + i * 0.011); g.gain.exponentialRampToValueAtTime(0.1, t + i * 0.011 + 0.01); }
    g.gain.setValueAtTime(0.7 * v, t + 0.034); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    n.connect(f).connect(g).connect(drums);
    const sg = ctx.createGain(); sg.gain.value = 0.25; g.connect(sg).connect(rev);
    const o = ctx.createOscillator(); const og = ctx.createGain(); o.type = "triangle";
    o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(160, t + 0.08);
    og.gain.setValueAtTime(0.3 * v, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(og).connect(drums); o.start(t); o.stop(t + 0.12);
  };
  const hat = (t: number, v = 1, open = false) => {
    const len = open ? 0.22 : 0.05;
    const n = noiseSrc(t, len + 0.02); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
    f.type = "highpass"; f.frequency.value = 8500;
    g.gain.setValueAtTime(0.22 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    n.connect(f).connect(g).connect(drums);
  };
  const bass = (t: number, m: number, d: number) => {
    const o = ctx.createOscillator(); const o2 = ctx.createOscillator();
    const f = ctx.createBiquadFilter(); const g = ctx.createGain();
    o.type = "sawtooth"; o2.type = "square"; o.frequency.value = mtof(m); o2.frequency.value = mtof(m - 12);
    f.type = "lowpass"; f.Q.value = 6;
    f.frequency.setValueAtTime(2200, t); f.frequency.exponentialRampToValueAtTime(260, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    const g2 = ctx.createGain(); g2.gain.value = 0.5;
    o.connect(f); o2.connect(g2).connect(f); f.connect(g).connect(music);
    o.start(t); o2.start(t); o.stop(t + d + 0.02); o2.stop(t + d + 0.02);
  };
  const pluck = (t: number, m: number, v = 1) => {
    const o = ctx.createOscillator(); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
    o.type = "square"; o.frequency.value = mtof(m);
    f.type = "lowpass"; f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.16);
    g.gain.setValueAtTime(0.075 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(f).connect(g); g.connect(music); g.connect(dly);
    o.start(t); o.stop(t + 0.22);
  };
  const lead = (t: number, m: number, d: number) => {
    const g = ctx.createGain(); const f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.setValueAtTime(4200, t); f.frequency.exponentialRampToValueAtTime(1600, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.085, t + 0.01);
    g.gain.setValueAtTime(0.075, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.08);
    for (const det of [-9, 9, 0]) {
      const o = ctx.createOscillator(); o.type = det === 0 ? "square" : "sawtooth";
      o.frequency.value = mtof(m); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + d + 0.1);
    }
    f.connect(g); g.connect(music); g.connect(dly);
    const rs = ctx.createGain(); rs.gain.value = 0.4; g.connect(rs).connect(rev);
  };
  const pad = (t: number, ms: number[], d: number) => {
    const g = ctx.createGain(); const f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 1100;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.5);
    g.gain.setValueAtTime(0.05, t + d - 0.2); g.gain.linearRampToValueAtTime(0, t + d + 0.6);
    for (const m of ms) for (const det of [-12, 12]) {
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = mtof(m); o.detune.value = det;
      o.connect(f); o.start(t); o.stop(t + d + 0.7);
    }
    f.connect(g); g.connect(master); const rs = ctx.createGain(); rs.gain.value = 0.8; g.connect(rs).connect(rev);
  };
  const piano = (t: number, ms: number[], v = 1) => {
    for (const m of ms) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.09 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 2.6);
      const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = mtof(m);
      const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = mtof(m + 12);
      const g2 = ctx.createGain(); g2.gain.value = 0.35;
      o.connect(g); o2.connect(g2).connect(g); g.connect(master);
      const rs = ctx.createGain(); rs.gain.value = 0.9; g.connect(rs).connect(rev);
      o.start(t); o2.start(t); o.stop(t + 2.7); o2.stop(t + 2.7);
    }
  };
  const riser = (t: number, d: number) => {
    const n = ctx.createBufferSource(); n.buffer = noise; n.loop = true;
    const f = ctx.createBiquadFilter(); const g = ctx.createGain();
    f.type = "bandpass"; f.Q.value = 3;
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(9000, t + d);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.35, t + d);
    g.gain.linearRampToValueAtTime(0, t + d + 0.02);
    n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + d + 0.05);
    const o = ctx.createOscillator(); const og = ctx.createGain(); o.type = "sawtooth";
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(880, t + d);
    og.gain.setValueAtTime(0.001, t); og.gain.exponentialRampToValueAtTime(0.04, t + d); og.gain.linearRampToValueAtTime(0, t + d + 0.02);
    const of = ctx.createBiquadFilter(); of.type = "lowpass"; of.frequency.value = 2500;
    o.connect(of).connect(og).connect(master); o.start(t); o.stop(t + d + 0.05);
  };
  const impact = (t: number, v = 1) => {
    const n = noiseSrc(t, 2); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
    f.type = "highpass"; f.frequency.value = 2500;
    g.gain.setValueAtTime(0.4 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
    n.connect(f).connect(g).connect(master); const rs = ctx.createGain(); rs.gain.value = 0.5; g.connect(rs).connect(rev);
    const o = ctx.createOscillator(); const og = ctx.createGain();
    o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(28, t + 1.2);
    og.gain.setValueAtTime(1.0 * v, t); og.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
    o.connect(og).connect(master); o.start(t); o.stop(t + 1.5);
  };

  // ---------- sequence ----------
  for (let bar = 0; bar < TOTAL_BARS; bar++) {
    const t0 = bar * 4 * SPB;
    const ch = bar % 4;
    const s16 = SPB / 4;

    if (has("pad", bar)) pad(t0, PAD[ch], 4 * SPB);
    if (has("piano", bar)) {
      if (bar === 63) piano(t0, [45, 57, 64, 69, 72, 76], 1.3);
      else { piano(t0, PAD[ch], 1); piano(t0 + 2.5 * SPB, [PAD[ch][3] + 12], 0.6); }
    }
    if (has("arp", bar)) {
      const soft = bar < 4 || bar >= 60;
      for (let i = 0; i < 16; i++) {
        if (soft && i % 2 === 1) continue;
        pluck(t0 + i * s16, ARP[ch][ARP_PAT[i]], soft ? 0.8 : 1);
      }
    }
    if (has("bass", bar)) for (let i = 0; i < 4; i++) {
      bass(t0 + (i + 0.5) * SPB, BASS[ch], SPB * 0.45);
      if (i === 3) bass(t0 + (i + 0.75) * SPB, BASS[ch] + 12, SPB * 0.2);
    }
    if (has("kick", bar)) for (let i = 0; i < 4; i++) kick(t0 + i * SPB);
    if (has("kickHalf", bar)) { kick(t0); kick(t0 + 2 * SPB, 0.8); if (bar === 7) { kick(t0 + 3 * SPB, 0.7); kick(t0 + 3.5 * SPB, 0.7); } }
    if (has("clap", bar)) { clap(t0 + SPB); clap(t0 + 3 * SPB); }
    if (has("hat16", bar)) for (let i = 0; i < 16; i++) hat(t0 + i * s16, i % 2 ? 0.5 : 0.8, i % 4 === 2);
    else if (has("hat8", bar)) for (let i = 0; i < 4; i++) hat(t0 + (i + 0.5) * SPB, 1, i === 3);
    if (has("lead", bar)) {
      const mot = bar >= 44 ? LEAD_B : LEAD_A;
      const row = mot[ch];
      for (let i = 0; i < 8; i++) {
        const m = row[i]; if (m <= 0) continue;
        let len = 1; while (i + len < 8 && row[i + len] === -1) len++;
        lead(t0 + i * SPB / 2, m, (SPB / 2) * len * 0.92);
      }
    }
    if (RISER_BARS.includes(bar)) riser(t0, 4 * SPB);
    if (ROLL_BARS.includes(bar)) {
      for (let i = 0; i < 16; i++) clap(t0 + i * s16, 0.25 + (i / 16) * 0.6);
      for (let i = 0; i < 8; i++) clap(t0 + 3 * SPB + i * SPB / 8, 0.7);
    }
    if (IMPACT_BARS.includes(bar)) impact(t0, bar === 63 ? 1.3 : 1);
  }
  for (const ab of ACCENTS) impact(ab * SPB, 0.6);
  void ARR;

  return ctx.startRendering();
}

export function bufferToWav(buf: AudioBuffer): Blob {
  const ch = buf.numberOfChannels, sr = buf.sampleRate, len = buf.length;
  const out = new ArrayBuffer(44 + len * ch * 2);
  const v = new DataView(out);
  const ws = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, "RIFF"); v.setUint32(4, 36 + len * ch * 2, true); ws(8, "WAVE"); ws(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
  ws(36, "data"); v.setUint32(40, len * ch * 2, true);
  const data = Array.from({ length: ch }, (_, i) => buf.getChannelData(i));
  let o = 44;
  for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) {
    const s = Math.max(-1, Math.min(1, data[c][i]));
    v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2;
  }
  return new Blob([out], { type: "audio/wav" });
}
