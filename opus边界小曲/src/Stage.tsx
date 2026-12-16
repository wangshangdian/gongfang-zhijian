import { forwardRef } from "react";
import { ACCENTS, IMPACTS, TOTAL_BARS, TOTAL_BEATS, kickActive } from "./engine/time";
import { C, beatHit, clamp, env, inCubic, rnd } from "./engine/anim";
import { SCENES, sceneAt } from "./scenes";

type Props = { gb: number; scale: number; hud: boolean };

const Stage = forwardRef<HTMLDivElement, Props>(function Stage({ gb, scale, hud }, ref) {
  const b = Math.min(gb, TOTAL_BEATS + 8);
  const si = sceneAt(b);
  const sc = SCENES[si];
  const local = b - sc.bar * 4;
  const len = sc.bars * 4;

  // impacts
  let flash = 0, shake = 0, red = 0;
  for (const i of IMPACTS) { flash = Math.max(flash, env(b, i, 7)); shake += env(b, i, 4); }
  for (const a of ACCENTS) { red = Math.max(red, env(b, a, 6)); shake += env(b, a, 5) * 0.8; }
  const sx = (rnd(Math.floor(b * 48)) - 0.5) * 40 * shake;
  const sy = (rnd(Math.floor(b * 48) + 7) - 0.5) * 40 * shake;
  const groove = kickActive(b) && b >= 0;
  const pulse = groove ? beatHit(b, 7) : 0;

  // camera: slow push + exit zoom-through
  const exitT = clamp((local - (len - 0.35)) / 0.35);
  const cam = 1 + (local / len) * 0.03 + inCubic(exitT) * 0.25 + pulse * 0.012;
  const camBlur = inCubic(exitT) * 8;
  const color = sc.color;

  const bar = Math.floor(b / 4);
  const beatInBar = Math.floor(b) % 4;

  return (
    <div ref={ref} className="relative overflow-hidden bg-black" style={{ width: 1920 * scale, height: 1080 * scale }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: 1920, height: 1080, transform: `scale(${scale})`, fontFamily: "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif" }}>
        {/* background */}
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 45%, ${color}${Math.round(18 + pulse * 22).toString(16).padStart(2, "0")} 0%, #000 60%)` }} />
        <div className="absolute left-[-50%] right-[-50%] bottom-[-10%] h-[60%]" style={{ perspective: 600 }}>
          <div className="absolute inset-0" style={{
            transform: "rotateX(72deg)", transformOrigin: "50% 0%",
            backgroundImage: `linear-gradient(${color}55 2px, transparent 2px), linear-gradient(90deg, ${color}55 2px, transparent 2px)`,
            backgroundSize: "100px 100px", backgroundPosition: `0 ${(b * 50) % 100}px`,
            maskImage: "linear-gradient(to bottom, transparent, black 60%)", WebkitMaskImage: "linear-gradient(to bottom, transparent, black 60%)",
            opacity: 0.16 + pulse * 0.22,
          }} />
        </div>
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

        {/* scene */}
        <div className="absolute inset-0" style={{ transform: `translate(${sx}px, ${sy}px) scale(${cam})`, filter: camBlur > 0.2 ? `blur(${camBlur}px)` : undefined }}>
          <sc.C b={local} />
        </div>

        {/* overlays */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 4px)" }} />
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.75) 100%)" }} />
        {hud && (
          <div className="absolute inset-0 pointer-events-none font-mono">
            {[["left-10 top-10", "border-l-4 border-t-4"], ["right-10 top-10", "border-r-4 border-t-4"], ["left-10 bottom-10", "border-l-4 border-b-4"], ["right-10 bottom-10", "border-r-4 border-b-4"]].map(([p, br]) => (
              <div key={p} className={`absolute w-12 h-12 ${p} ${br}`} style={{ borderColor: `${color}aa` }} />
            ))}
            <div className="absolute left-[72px] top-[56px] text-2xl text-white/70 tracking-widest">攻防之间 <span style={{ color }}>· 大模型 × 网络安全</span></div>
            <div className="absolute right-[72px] top-[56px] text-2xl tracking-widest" style={{ color }}>{sc.label}</div>
            <div className="absolute left-[72px] right-[72px] bottom-[56px] flex items-center gap-6">
              <div className="flex gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="w-4 h-4" style={{ background: i === beatInBar && b >= 0 ? color : "#ffffff22", boxShadow: i === beatInBar ? `0 0 12px ${color}` : undefined }} />
                ))}
              </div>
              <div className="flex-1 flex gap-[3px] h-2">
                {Array.from({ length: TOTAL_BARS }, (_, i) => {
                  const s = SCENES[sceneAt(i * 4)];
                  return <div key={i} className="flex-1" style={{ background: i < bar ? s.color : i === bar ? "#fff" : "#ffffff18", opacity: i < bar ? 0.6 : 1 }} />;
                })}
              </div>
              <div className="text-xl text-white/60 tabular-nums w-[150px] text-right">BAR {String(Math.min(bar + 1, TOTAL_BARS)).padStart(2, "0")}.{beatInBar + 1}</div>
            </div>
          </div>
        )}
        <div className="absolute inset-0 pointer-events-none bg-white" style={{ opacity: flash * 0.75 }} />
        <div className="absolute inset-0 pointer-events-none" style={{ background: C.atk, opacity: red * 0.45, mixBlendMode: "screen" }} />
      </div>
    </div>
  );
});

export default Stage;
