import type { CSSProperties, ReactNode } from "react";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const outExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const inCubic = (t: number) => t * t * t;
export const inOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const outBack = (t: number) => {
  const c1 = 2.2, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
export const prog = (b: number, start: number, dur = 0.5, e = outExpo) =>
  e(clamp((b - start) / dur));
export const env = (b: number, at: number, decay = 5) =>
  b < at ? 0 : Math.exp(-(b - at) * decay);
export const win = (b: number, a: number, z: number) => b >= a && b < z;
export const beatHit = (b: number, decay = 6) =>
  b < 0 ? 0 : Math.exp(-(b - Math.floor(b)) * decay);
/** deterministic pseudo random */
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const typed = (text: string, b: number, at: number, cps = 6) => {
  const n = Math.floor((b - at) * cps);
  return n <= 0 ? "" : Array.from(text).slice(0, n).join("");
};

export const C = {
  ai: "#22d3ee",
  atk: "#ff2d55",
  def: "#2bff9e",
  data: "#ffb020",
  dim: "#6b7280",
};

export const chroma = (h: number, px = 14) =>
  h > 0.01
    ? `${h * px}px 0 rgba(255,45,85,0.85), ${-h * px}px 0 rgba(34,211,238,0.85)`
    : undefined;

type Kind = "zoom" | "up" | "down" | "left" | "right" | "drop" | "fade" | "pop";

export function Slam({
  b, at, out, kind = "zoom", children, className = "", style, dur = 0.4, glitch = true,
}: {
  b: number; at: number; out?: number; kind?: Kind; children: ReactNode;
  className?: string; style?: CSSProperties; dur?: number; glitch?: boolean;
}) {
  if (b < at) return null;
  if (out !== undefined && b > out + 0.3) return null;
  const t = clamp((b - at) / dur);
  const e = kind === "pop" ? outBack(t) : outExpo(t);
  let o = kind === "fade" ? outCubic(t) : clamp((b - at) / 0.06);
  let tf = "";
  switch (kind) {
    case "zoom": tf = `scale(${lerp(2.4, 1, e)})`; break;
    case "pop": tf = `scale(${lerp(0.3, 1, e)})`; break;
    case "up": tf = `translateY(${lerp(140, 0, e)}px)`; break;
    case "down": tf = `translateY(${lerp(-140, 0, e)}px)`; break;
    case "left": tf = `translateX(${lerp(260, 0, e)}px)`; break;
    case "right": tf = `translateX(${lerp(-260, 0, e)}px)`; break;
    case "drop": tf = `translateY(${lerp(-60, 0, e)}px) scale(${lerp(1.3, 1, e)})`; break;
    case "fade": tf = `translateY(${lerp(20, 0, e)}px)`; break;
  }
  if (out !== undefined && b > out) {
    const ot = clamp((b - out) / 0.3);
    o *= 1 - ot;
    tf += ` scale(${lerp(1, 0.85, inCubic(ot))})`;
  }
  const h = glitch && kind !== "fade" ? env(b, at, 7) : 0;
  return (
    <div
      className={className}
      style={{
        ...style,
        opacity: o,
        transform: tf,
        textShadow: chroma(h),
        filter: t < 1 && kind !== "fade" ? `blur(${(1 - e) * 6}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
}

/** Animated rectangle border drawing */
export function DrawBox({ p, color = "#fff", w = 4, r = 0 }: { p: number; color?: string; w?: number; r?: number }) {
  return (
    <svg className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
      <rect
        x={0} y={0} width="100%" height="100%" rx={r} fill="none" stroke={color} strokeWidth={w}
        pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p}
      />
    </svg>
  );
}

export function Center({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`absolute inset-0 flex flex-col items-center justify-center ${className}`} style={style}>
      {children}
    </div>
  );
}

export function Chapter({ b, num, title, sub, color, out = 4 }: { b: number; num: string; title: string; sub: string; color: string; out?: number }) {
  const line = prog(b, 0.5, 1.2, outCubic);
  return (
    <>
      <Slam b={b} at={0} out={out} className="absolute inset-0 flex items-center justify-center">
        <div className="font-black leading-none select-none" style={{ fontSize: 640, color, opacity: 0.12, letterSpacing: -20 }}>{num}</div>
      </Slam>
      <Slam b={b} at={0} out={out} className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-mono tracking-[0.5em] text-3xl mb-6" style={{ color }}>CHAPTER {num}</div>
        <div className="font-black text-white" style={{ fontSize: 150, letterSpacing: 4 }}>{title}</div>
        <div className="h-[6px] mt-8" style={{ width: 900 * line, background: color, boxShadow: `0 0 30px ${color}` }} />
      </Slam>
      <Slam b={b} at={2} out={out} kind="up" className="absolute left-0 right-0 flex justify-center" style={{ top: 760 }}>
        <div className="font-bold text-5xl text-white/80">{sub}</div>
      </Slam>
    </>
  );
}
