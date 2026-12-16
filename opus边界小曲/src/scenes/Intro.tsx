import { C, DrawBox, Slam, clamp, env, prog, rnd, outCubic } from "../engine/anim";

const USES = [
  { t: "它写代码", s: "> git commit -m \"AI did it\"" },
  { t: "它改论文", s: "> rewriting abstract..." },
  { t: "它读病历", s: "> analyzing report.pdf" },
  { t: "它管你的邮箱", s: "> reading inbox (2,381)" },
];
const CHAPTERS = [
  ["01", "大模型怎么「想」", C.ai],
  ["02", "安全靠什么「守」", C.data],
  ["03", "当 AI 被「攻击」", C.atk],
  ["04", "我们怎么「防」", C.def],
];

export default function Intro({ b }: { b: number }) {
  const jitter = b >= 12 && b < 16 ? clamp((b - 12) / 4) : 0;
  const jx = (rnd(Math.floor(b * 16)) - 0.5) * 30 * jitter;
  const jy = (rnd(Math.floor(b * 16) + 9) - 0.5) * 16 * jitter;
  const titleBox = prog(b, 16.2, 1.6, outCubic);
  const collapse = prog(b, 28, 3.5, (t) => t * t);
  return (
    <>
      {/* bar 0 */}
      <div className="absolute inset-0 flex flex-col justify-center items-start pl-[520px] gap-4">
        <Slam b={b} at={0} out={3.7} kind="right" className="text-7xl font-bold text-white/60">每天，</Slam>
        <Slam b={b} at={1} out={3.7} kind="right" className="text-8xl font-black text-white">数以亿计的人</Slam>
        <Slam b={b} at={2} out={3.7} kind="right" className="text-8xl font-black text-white">
          在和 <span style={{ color: C.ai }}>AI</span> 对话
          <span className="inline-block w-[14px] h-[90px] ml-3 align-middle" style={{ background: C.ai, opacity: Math.floor(b * 2) % 2 ? 1 : 0.2 }} />
        </Slam>
      </div>

      {/* bar 1 */}
      {USES.map((u, i) => (
        <Slam key={i} b={b} at={4 + i} out={i === 3 ? 7.7 : 5 + i - 0.05} className="absolute inset-0 flex flex-col items-center justify-center" dur={0.3}>
          <div className="font-black text-white" style={{ fontSize: 190, color: i === 3 ? C.ai : "#fff" }}>{u.t}</div>
          <div className="font-mono text-4xl mt-6" style={{ color: C.ai }}>{u.s}</div>
        </Slam>
      ))}

      {/* bar 2 */}
      <Slam b={b} at={8} out={9.7} className="absolute inset-0 flex items-center justify-center">
        <div className="font-black text-white" style={{ fontSize: 300 }}>可是</div>
      </Slam>
      <Slam b={b} at={10} out={11.8} kind="up" className="absolute inset-0 flex items-center justify-center">
        <div className="font-black text-white text-[120px]">你知道它是怎么<span style={{ color: C.ai }}>「想」</span>的吗？</div>
      </Slam>

      {/* bar 3 : glitch build */}
      <div className="absolute inset-0" style={{ transform: `translate(${jx}px, ${jy}px)` }}>
        <Slam b={b} at={12} out={15.8} className="absolute left-0 right-0 flex justify-center" style={{ top: 330 }}>
          <div className="font-black text-white/70 text-[100px]">你又知道——</div>
        </Slam>
        <Slam b={b} at={14} out={15.8} kind="zoom" className="absolute left-0 right-0 flex justify-center" style={{ top: 500, textShadow: `${jitter * 20}px 0 ${C.atk}, ${-jitter * 20}px 0 ${C.ai}` }}>
          <div className="font-black text-[140px]" style={{ color: C.atk }}>它会怎样被攻击吗？</div>
        </Slam>
      </div>

      {/* bar 4-7 : title */}
      {b >= 16 && (
        <div className="absolute inset-0" style={{ transform: `scale(${1 - collapse * 0.9})`, opacity: 1 - clamp((b - 31) / 0.8) }}>
          <Slam b={b} at={16} className="absolute inset-0 flex flex-col items-center justify-center" dur={0.5}>
            <div className="flex items-end gap-6" style={{ marginTop: -120 }}>
              <div className="relative px-10 py-2">
                <DrawBox p={titleBox} color={C.ai} w={8} />
                <div className="font-black text-white leading-none" style={{ fontSize: 300 }}>攻防</div>
              </div>
              <div className="font-black text-white/90 leading-none pb-6" style={{ fontSize: 140 }}>之间</div>
            </div>
          </Slam>
          <Slam b={b} at={17} kind="up" className="absolute left-0 right-0 flex justify-center" style={{ top: 670 }}>
            <div className="font-mono text-4xl tracking-[0.6em]" style={{ color: C.ai }}>LLM × CYBERSECURITY</div>
          </Slam>
          <Slam b={b} at={18} kind="fade" className="absolute left-0 right-0 flex justify-center" style={{ top: 740 }}>
            <div className="text-4xl text-white/70 font-bold">两分钟，把「大模型」和「网络安全」讲成一件事</div>
          </Slam>
          <div className="absolute left-0 right-0 flex justify-center gap-10" style={{ top: 850 }}>
            {CHAPTERS.map(([n, t, c], i) => (
              <Slam key={n} b={b} at={20 + i * 2} kind="up" className="relative px-8 py-5" style={{ borderTop: `4px solid ${c}`, background: "rgba(255,255,255,0.04)" }}>
                <div className="font-mono text-2xl" style={{ color: c }}>{n}</div>
                <div className="text-4xl font-black text-white mt-1" style={{ transform: `scale(${1 + env(b, 20 + i * 2, 5) * 0.15})` }}>{t}</div>
              </Slam>
            ))}
          </div>
        </div>
      )}
      <Slam b={b} at={29} out={31.7} kind="zoom" className="absolute inset-0 flex items-center justify-center">
        <div className="font-black text-white text-[110px]">先从 <span style={{ color: C.ai }}>AI</span> 说起</div>
      </Slam>
    </>
  );
}
