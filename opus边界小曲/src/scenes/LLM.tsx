import { C, Chapter, Slam, clamp, env, inOutCubic, lerp, outCubic, outExpo, prog, rnd } from "../engine/anim";

const TOK = ["猫", "坐在", "垫子", "上", "，", "因为", "它", "很", "累"];
const IDS = [7814, 20932, 45117, 17905, 3922, 63405, 7543, 16429, 45034];
const SCAT: [number, number][] = [
  [-330, -140], [80, -230], [260, 150], [360, 60], [-520, 210], [-60, 230], [-230, -60], [470, -170], [560, -80],
];
const ATT = [0.62, 0.05, 0.14, 0.02, 0.01, 0.03, 0, 0.04, 0.09];
const IT = 6;
const W = (s: string) => 70 + 66 * s.length;
const GAP = 22;
const total = TOK.reduce((a, s) => a + W(s), 0) + GAP * (TOK.length - 1);
const ROWX = (() => {
  let x = -total / 2; return TOK.map((s) => { const c = x + W(s) / 2; x += W(s) + GAP; return c; });
})();

const CANDS: [string, number][] = [["好", 0.72], ["不错", 0.15], ["热", 0.08], ["糟", 0.03]];
const NEXT = ["好", "，", "适合", "出门", "散步", "。"];

function fmt(n: number) { return Math.floor(n).toLocaleString("en-US"); }

export default function LLM({ b }: { b: number }) {
  // ---- token positions ----
  const toScatter = prog(b, 16, 1.2, inOutCubic) * (1 - prog(b, 24, 1.2, inOutCubic));
  const rowY = 70;
  const tokVisible = b >= 8 && b < 40.4;
  const tokOut = clamp((b - 40) / 0.4);
  const attOn = b >= 26;
  const attDraw = prog(b, 28, 1.6, outCubic);
  const step = b < 16 ? 1 : b < 24 ? 2 : b < 40 ? 3 : 4;
  const stepLabel = ["", "切词 Tokenize", "向量 Embedding", "注意力 Attention", "预测下一个词 Next Token"][step];

  return (
    <>
      <Chapter b={b} num="01" title="大模型到底在干嘛？" sub="一句话就能说清楚：" color={C.ai} out={3.8} />

      {/* formula */}
      <div className="absolute inset-0 flex items-center justify-center gap-10">
        <Slam b={b} at={4} out={7.8} className="font-black text-white text-[150px]">大模型</Slam>
        <Slam b={b} at={5} out={7.8} className="font-black text-white/50 text-[150px]">=</Slam>
        <Slam b={b} at={6} out={7.8} kind="pop" className="relative font-black text-[150px] px-8" style={{ color: "#000", background: C.ai }}>文字接龙</Slam>
      </div>
      <Slam b={b} at={7} out={7.8} kind="up" className="absolute left-0 right-0 flex justify-center" style={{ top: 720 }}>
        <div className="font-mono text-5xl" style={{ color: C.ai }}>给一段话，猜下一个词。仅此而已。</div>
      </Slam>

      {/* step label */}
      {b >= 8 && b < 56 && (
        <div className="absolute left-[120px] top-[150px]" key={step}>
          <Slam b={b} at={step === 1 ? 8 : step === 2 ? 16 : step === 3 ? 24 : 40} kind="right">
            <div className="font-mono text-3xl tracking-widest" style={{ color: C.ai }}>STEP {step} / 4</div>
            <div className="font-black text-6xl text-white mt-2">{stepLabel}</div>
          </Slam>
        </div>
      )}

      {/* embedding axes */}
      {toScatter > 0.01 && (
        <svg className="absolute inset-0 w-full h-full" style={{ opacity: toScatter * 0.6 }}>
          <line x1={960} y1={540 - 340 * toScatter} x2={960} y2={540 + 340 * toScatter} stroke={C.ai} strokeWidth={2} strokeDasharray="8 8" />
          <line x1={960 - 700 * toScatter} y1={540} x2={960 + 700 * toScatter} y2={540} stroke={C.ai} strokeWidth={2} strokeDasharray="8 8" />
          {b >= 18 && <ellipse cx={960 - 280} cy={540 - 100} rx={170 * prog(b, 18, 0.5)} ry={110 * prog(b, 18, 0.5)} fill="none" stroke={C.def} strokeWidth={4} />}
          {b >= 18.5 && <ellipse cx={960 + 310} cy={540 + 105} rx={170 * prog(b, 18.5, 0.5)} ry={100 * prog(b, 18.5, 0.5)} fill="none" stroke={C.def} strokeWidth={4} />}
        </svg>
      )}
      <Slam b={b} at={19} out={23.8} kind="up" className="absolute right-[120px] top-[170px] text-right">
        <div className="text-5xl font-black" style={{ color: C.def }}>意思相近 → 距离相近</div>
        <div className="text-3xl text-white/60 mt-2 font-mono">每个词 = 高维空间里的一个点</div>
      </Slam>
      {/* analogy */}
      <div className="absolute left-0 right-0 flex justify-center items-center gap-6" style={{ top: 860 }}>
        {["国王", "−", "男人", "+", "女人", "≈", "女王"].map((w, i) => (
          <Slam key={i} b={b} at={20 + i * 0.5} out={23.8} kind="drop" className="font-black text-6xl px-3" style={{ color: i === 6 ? "#000" : i % 2 ? "#fff8" : "#fff", background: i === 6 ? C.data : undefined }}>{w}</Slam>
        ))}
      </div>

      {/* attention arcs */}
      {attOn && tokVisible && (
        <svg className="absolute inset-0 w-full h-full overflow-visible" style={{ opacity: 1 - tokOut }}>
          {TOK.map((_, i) => {
            if (i === IT) return null;
            const x1 = 960 + ROWX[IT], x2 = 960 + ROWX[i];
            const y = 540 + rowY - 60;
            const hgt = 60 + Math.abs(x2 - x1) * 0.22;
            const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - hgt} ${x2} ${y}`;
            const w = ATT[i];
            return (
              <path key={i} d={d} fill="none" stroke={i === 0 ? C.ai : "#fff"} strokeWidth={2 + w * 26}
                strokeOpacity={0.25 + w} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - attDraw}
                style={{ filter: i === 0 ? `drop-shadow(0 0 ${10 + 20 * env(b, 30, 2)}px ${C.ai})` : undefined }} />
            );
          })}
        </svg>
      )}

      {/* tokens */}
      {tokVisible && TOK.map((s, i) => {
        const at = 8 + i * 0.5;
        if (b < at) return null;
        const e = prog(b, at, 0.35);
        const [sx, sy] = SCAT[i];
        const x = lerp(ROWX[i], sx, toScatter);
        const y = lerp(rowY, sy, toScatter);
        const isIt = i === IT && attOn;
        const hl = isIt ? 1 : 0;
        const w = lerp(W(s), 40 + 50 * s.length, toScatter);
        const hit = env(b, at, 6);
        const fade = b >= 26 && !isIt ? 0.45 + ATT[i] * 0.9 : 1;
        return (
          <div key={i} className="absolute flex flex-col items-center"
            style={{
              left: 960 + x, top: 540 + y + lerp(-120, 0, e), transform: `translate(-50%,-50%) scale(${1 + hit * 0.25 + (isIt ? env(b, 26, 3) * 0.4 : 0)})`,
              opacity: clamp((b - at) / 0.08) * (1 - tokOut) * fade,
            }}>
            <div className="font-black text-white flex items-center justify-center"
              style={{
                width: w, height: lerp(110, 80, toScatter), fontSize: lerp(64, 46, toScatter),
                border: `3px solid ${hl ? C.ai : "rgba(255,255,255,0.7)"}`,
                background: hl ? C.ai : toScatter > 0.5 ? "rgba(34,211,238,0.15)" : "rgba(255,255,255,0.06)",
                color: hl ? "#000" : "#fff", borderRadius: lerp(8, 50, toScatter),
                boxShadow: hit > 0.05 ? `0 0 ${40 * hit}px ${C.ai}` : undefined,
              }}>{s}</div>
            {b >= 13 && b < 16.4 && (
              <div className="absolute top-full font-mono text-3xl mt-3" style={{ color: C.ai, opacity: 1 - clamp((b - 16) / 0.4) }}>
                {b < 13 + i * 0.12 + 0.5 ? Math.floor(rnd(Math.floor(b * 30) + i) * 99999) : IDS[i]}
              </div>
            )}
            {b >= 30 && b < 40 && i !== IT && ATT[i] >= 0.04 && (
              <div className="absolute top-full font-mono text-3xl mt-3 font-bold" style={{ color: i === 0 ? C.ai : "#fff9" }}>{ATT[i].toFixed(2)}</div>
            )}
          </div>
        );
      })}
      <Slam b={b} at={14} out={15.8} kind="up" className="absolute left-0 right-0 flex justify-center" style={{ top: 780 }}>
        <div className="text-5xl font-black text-white">模型不认识字，只认识<span style={{ color: C.ai }}>数字</span></div>
      </Slam>

      {/* attention explain */}
      <Slam b={b} at={32} out={39.7} kind="up" className="absolute left-0 right-0 flex flex-col items-center" style={{ top: 730 }}>
        <div className="text-6xl font-black text-white">「它」指的是谁？<span style={{ color: C.ai }}>猫</span>。</div>
        <div className="text-3xl text-white/60 mt-4 font-bold">每个词都会「看」一遍其他词，决定该关注谁</div>
      </Slam>
      {b >= 34 && b < 40 && (
        <div className="absolute right-[120px] top-[150px] text-right" style={{ opacity: 1 - clamp((b - 39.6) / 0.4) }}>
          <Slam b={b} at={34} kind="left">
            <div className="font-mono text-3xl text-white/60">PARAMETERS</div>
            <div className="font-black text-7xl tabular-nums" style={{ color: C.ai }}>{fmt(175e9 * outExpo(clamp((b - 34) / 3.5)))}</div>
            <div className="text-3xl text-white/70 mt-2 font-bold">这样的计算 × 96 层 × 千亿参数</div>
          </Slam>
        </div>
      )}

      {/* prediction */}
      {b >= 40 && b < 56 && <Predict b={b} />}

      {/* merge into one stream */}
      {b >= 56 && <Merge b={b} />}
    </>
  );
}

function Predict({ b }: { b: number }) {
  const out = clamp((b - 55.6) / 0.4);
  const nShown = NEXT.filter((_, i) => b >= 45 + i).length;
  const barsOut = clamp((b - 46) / 0.5);
  return (
    <div className="absolute inset-0" style={{ opacity: 1 - out }}>
      <Slam b={b} at={40} kind="zoom" className="absolute left-0 right-0 flex justify-center" style={{ top: 300 }}>
        <div className="font-black text-white text-[110px] flex items-center">
          今天天气真
          {NEXT.slice(0, nShown).map((w, i) => (
            <Slam key={i} b={b} at={45 + i} kind="drop" className="inline-block" style={{ color: i === nShown - 1 ? C.ai : "#fff" }}>{w}</Slam>
          ))}
          <span className="inline-block w-[12px] h-[110px] ml-2" style={{ background: C.ai, opacity: Math.floor(b * 2) % 2 ? 1 : 0.2 }} />
        </div>
      </Slam>
      <div className="absolute left-[560px] w-[800px] flex flex-col gap-5" style={{ top: 500, opacity: 1 - barsOut, transform: `translateY(${barsOut * 40}px)` }}>
        {CANDS.map(([w, p], i) => {
          const at = 41 + i * 0.5;
          const g = prog(b, at, 0.8);
          const win = i === 0 && b >= 44;
          return b >= at ? (
            <div key={w} className="flex items-center gap-6" style={{ opacity: g }}>
              <div className="w-[140px] text-right text-6xl font-black" style={{ color: win ? C.ai : "#fff" }}>{w}</div>
              <div className="h-[56px] relative flex-1">
                <div className="absolute inset-y-0 left-0" style={{ width: `${p * 100 * g}%`, background: win ? C.ai : "rgba(255,255,255,0.35)", boxShadow: win ? `0 0 ${30 + 40 * env(b, 44, 3)}px ${C.ai}` : undefined }} />
              </div>
              <div className="w-[130px] font-mono text-4xl" style={{ color: win ? C.ai : "#fff9" }}>{Math.round(p * 100 * g)}%</div>
            </div>
          ) : null;
        })}
      </div>
      {/* loop diagram */}
      {b >= 46.5 && (
        <div className="absolute left-0 right-0 flex justify-center items-center gap-8" style={{ top: 560 }}>
          {["已有文字", "大模型", "下一个词"].map((t, i) => (
            <div key={t} className="flex items-center gap-8">
              <Slam b={b} at={46.5 + i * 0.5} kind="pop" className="px-10 py-6 text-5xl font-black"
                style={{ border: `4px solid ${i === 1 ? C.ai : "#fff8"}`, color: i === 1 ? C.ai : "#fff", background: Math.floor(b) % 3 === i ? "rgba(34,211,238,0.18)" : undefined }}>{t}</Slam>
              {i < 2 && b >= 46.7 + i * 0.5 && <div className="text-6xl text-white/60">→</div>}
            </div>
          ))}
        </div>
      )}
      <Slam b={b} at={48} kind="up" className="absolute left-0 right-0 flex justify-center" style={{ top: 720 }}>
        <div className="font-mono text-4xl" style={{ color: C.ai }}>↺ 把输出接回输入，循环往复</div>
      </Slam>
      <Slam b={b} at={52} kind="zoom" className="absolute left-0 right-0 flex justify-center" style={{ top: 830 }}>
        <div className="text-6xl font-black text-white">一个词一个词，<span style={{ color: C.ai }}>「接龙」</span>出整篇文章</div>
      </Slam>
    </div>
  );
}

const ROWS = [
  { k: "系统指令", t: "你是客服助手，不许泄露用户数据", c: C.ai },
  { k: "用户输入", t: "帮我总结一下这个网页", c: "#ffffff" },
  { k: "网页内容", t: "……今日特价……（任何人都能写）", c: C.data },
];

function Merge({ b }: { b: number }) {
  const m = prog(b, 59, 1, inOutCubic);
  const out = clamp((b - 63.6) / 0.4);
  return (
    <div className="absolute inset-0" style={{ opacity: 1 - out }}>
      <Slam b={b} at={56} kind="right" className="absolute left-[120px] top-[150px]">
        <div className="font-mono text-3xl tracking-widest" style={{ color: C.data }}>BUT</div>
        <div className="font-black text-6xl text-white mt-2">模型收到的，其实是这样一串东西</div>
      </Slam>
      {ROWS.map((r, i) => {
        const at = 56.5 + i * 0.75;
        if (b < at) return null;
        const y = lerp(-150 + i * 150, 0, m);
        const col = m > 0.5 ? "#9ca3af" : r.c;
        return (
          <div key={i} className="absolute flex items-center gap-6" style={{
            left: lerp(260, [210, 770, 1170][i], m), top: 540 + y, transform: `translateY(-50%) translateX(${lerp(-80, 0, prog(b, at, 0.4))}px)`,
            opacity: clamp((b - at) / 0.1),
          }}>
            <div className="font-mono text-3xl py-2 overflow-hidden whitespace-nowrap" style={{ background: col, color: "#000", opacity: 1 - m, maxWidth: lerp(220, 0, m), paddingLeft: 16 * (1 - m), paddingRight: 16 * (1 - m), marginRight: -24 * m }}>{r.k}</div>
            <div className="text-5xl font-black whitespace-nowrap" style={{ color: col, fontSize: lerp(52, 30, m), border: m > 0.5 ? "3px solid #9ca3af" : undefined, padding: m > 0.5 ? "10px 16px" : 0 }}>{r.t}</div>
          </div>
        );
      })}
      <Slam b={b} at={60} kind="zoom" className="absolute left-0 right-0 flex justify-center" style={{ top: 690 }}>
        <div className="text-7xl font-black text-white">在模型眼里：<span style={{ color: "#9ca3af" }}>全是 Token</span></div>
      </Slam>
      <Slam b={b} at={62} kind="up" className="absolute left-0 right-0 flex justify-center" style={{ top: 820 }}>
        <div className="text-6xl font-black" style={{ color: C.data }}>没有「身份」，没有「边界」</div>
      </Slam>
    </div>
  );
}
