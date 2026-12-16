import { C, Chapter, Slam, clamp, env, lerp, outCubic, prog } from "../engine/anim";

const LAYERS = [
  ["最小权限", "AI 只拿完成任务必需的权限"],
  ["指令/数据隔离", "外部内容永远只当「数据」"],
  ["输入输出过滤", "检测注入、拦截敏感信息"],
  ["人在回路", "转账、发邮件等高危操作必须人确认"],
  ["红队测试", "上线前，先自己当一回黑客"],
  ["持续监控", "异常行为，第一时间阻断"],
];
const CX = 560, CY = 560;
const R = (i: number) => 130 + i * 52;
const SHOTS = [
  { n: "注入", a: 200, ring: 5 },
  { n: "越狱", a: 150, ring: 3 },
  { n: "外泄", a: 250, ring: 4 },
  { n: "钓鱼", a: 110, ring: 2 },
];

export default function Defense({ b }: { b: number }) {
  const fadeBg = prog(b, 20, 0.8);
  return (
    <>
      <Chapter b={b} num="04" title="纵深防御" sub="不是一堵墙，而是一层又一层" color={C.def} out={3.8} />
      {b >= 4 && (
        <div className="absolute inset-0" style={{ opacity: 1 - fadeBg * 0.82, transform: `scale(${1 - fadeBg * 0.05})` }}>
          <svg className="absolute inset-0 w-full h-full overflow-visible">
            <defs>
              <radialGradient id="core"><stop offset="0%" stopColor={C.def} stopOpacity={0.6} /><stop offset="100%" stopColor={C.def} stopOpacity={0} /></radialGradient>
            </defs>
            <circle cx={CX} cy={CY} r={110 + 10 * Math.sin(b * Math.PI)} fill="url(#core)" />
            {LAYERS.map((_, i) => {
              const at = 4 + i * 2;
              if (b < at) return null;
              const p = prog(b, at, 0.5, outCubic);
              const h = env(b, at, 4);
              const rot = (b * (i % 2 ? -12 : 12)) % 360;
              return (
                <g key={i}>
                  <circle cx={CX} cy={CY} r={R(i) * lerp(1.6, 1, p)} fill="none" stroke={C.def} strokeWidth={4 + h * 10}
                    strokeOpacity={(0.35 + 0.5 * h + 0.15) * p} strokeDasharray={i % 2 ? "4 14" : "60 18"}
                    transform={`rotate(${rot} ${CX} ${CY})`} style={{ filter: `drop-shadow(0 0 ${8 + h * 30}px ${C.def})` }} />
                </g>
              );
            })}
            {SHOTS.map((s, i) => {
              const at = 16 + i;
              if (b < at) return null;
              const t = clamp((b - at) / 0.5);
              const rad = (s.a * Math.PI) / 180;
              const stop = R(s.ring) + 6;
              const d = lerp(900, stop, t * t);
              const x = CX + Math.cos(rad) * d, y = CY + Math.sin(rad) * d;
              const hit = env(b, at + 0.5, 5);
              const tail = 140 * (1 - t) + 20;
              return (
                <g key={i}>
                  {t < 1 && <line x1={x} y1={y} x2={x + Math.cos(rad) * tail} y2={y + Math.sin(rad) * tail} stroke={C.atk} strokeWidth={8} strokeLinecap="round" />}
                  {t >= 1 && <circle cx={x} cy={y} r={20 + (1 - hit) * 90} fill="none" stroke={C.atk} strokeWidth={6 * hit} strokeOpacity={hit} />}
                  {t >= 1 && <text x={x + Math.cos(rad) * 70} y={y + Math.sin(rad) * 70} fill={C.atk} fontSize={40} fontWeight={900} textAnchor="middle" opacity={Math.max(hit, 0.4)}>{s.n} ✕</text>}
                </g>
              );
            })}
          </svg>
          <Slam b={b} at={4} kind="pop" className="absolute flex flex-col items-center justify-center" style={{ left: CX - 90, top: CY - 90, width: 180, height: 180 }}>
            <div className="w-[150px] h-[150px] rounded-full flex flex-col items-center justify-center font-black text-black text-3xl" style={{ background: C.def }}>
              你的<br />数据
            </div>
          </Slam>
          <div className="absolute left-[1060px] top-[200px] flex flex-col gap-5 w-[760px]">
            {LAYERS.map(([n, d], i) => {
              const at = 4 + i * 2;
              const h = env(b, at, 4);
              return (
                <Slam key={n} b={b} at={at} kind="left" dur={0.35} className="flex items-center gap-6 px-6 py-3"
                  style={{ borderLeft: `6px solid ${C.def}`, background: `rgba(43,255,158,${0.04 + h * 0.25})` }}>
                  <div className="font-mono text-3xl" style={{ color: C.def }}>L{i + 1}</div>
                  <div>
                    <div className="text-[44px] font-black text-white leading-tight">{n}</div>
                    <div className="text-2xl font-bold text-white/60">{d}</div>
                  </div>
                </Slam>
              );
            })}
          </div>
        </div>
      )}
      <Slam b={b} at={20} out={23.8} kind="zoom" className="absolute left-0 right-0 flex justify-center" style={{ top: 330 }}>
        <div className="text-[130px] font-black text-white">没有<span style={{ color: C.atk }}>银弹</span></div>
      </Slam>
      <Slam b={b} at={22} out={23.8} kind="up" className="absolute left-0 right-0 flex justify-center" style={{ top: 540 }}>
        <div className="text-[90px] font-black text-white">只有一层又一层的<span style={{ color: C.def }}>边界</span></div>
      </Slam>
      <Slam b={b} at={24} out={31.6} kind="zoom" className="absolute left-0 right-0 flex justify-center" style={{ top: 330 }}>
        <div className="font-mono text-[64px] italic text-white">"Security is a process, not a product."</div>
      </Slam>
      <Slam b={b} at={26} out={31.6} kind="up" className="absolute left-0 right-0 flex flex-col items-center" style={{ top: 500 }}>
        <div className="text-[84px] font-black text-white">安全不是一个产品，而是一个<span style={{ color: C.def }}>过程</span></div>
        <div className="text-4xl font-bold text-white/50 mt-6">—— Bruce Schneier，密码学家</div>
      </Slam>
    </>
  );
}
