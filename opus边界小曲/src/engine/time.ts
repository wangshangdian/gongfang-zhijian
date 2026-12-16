export const BPM = 128;
export const SPB = 60 / BPM;
export const TOTAL_BARS = 64;
export const TOTAL_BEATS = TOTAL_BARS * 4;
export const TAIL_SEC = 3;
export const DURATION = TOTAL_BEATS * SPB;

/** Bars where a big "drop / impact" lands (crash + sub boom + flash + shake) */
export const IMPACT_BARS = [4, 8, 28, 40, 52, 60, 63];
export const IMPACTS = IMPACT_BARS.map((b) => b * 4);
/** Smaller accent hits (in global beats) */
export const ACCENTS = [112 + 24, 160 + 22];

type R = [number, number][];
const inR = (bar: number, r: R) => r.some(([a, b]) => bar >= a && bar < b);

export const ARR = {
  pad: [[0, 8], [24, 28], [60, 64]] as R,
  arp: [[1, 24], [28, 63]] as R,
  kickHalf: [[4, 8]] as R,
  kick: [[8, 24], [28, 60]] as R,
  clap: [[8, 24], [28, 60]] as R,
  hat8: [[6, 24], [28, 60]] as R,
  hat16: [[20, 24], [36, 40], [48, 52], [56, 60]] as R,
  bass: [[8, 24], [28, 60]] as R,
  lead: [[16, 24], [32, 40], [44, 52], [56, 60]] as R,
  piano: [[24, 28], [60, 64]] as R,
};
export const RISER_BARS = [3, 7, 27, 39, 51, 59];
export const ROLL_BARS = [7, 27, 51];

export const has = (k: keyof typeof ARR, bar: number) => inR(bar, ARR[k]);
export const kickActive = (gb: number) => {
  const bar = Math.floor(gb / 4);
  return has("kick", bar) || has("kickHalf", bar);
};
