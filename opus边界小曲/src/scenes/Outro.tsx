import { C, DrawBox, Slam, clamp, prog } from "../engine/anim";

const KEYS = [
  ["01", "大模型 = 预测下一个词", C.ai],
  ["02", "安全 = 守住边界", C.data],
  ["03", "注入 = 数据越界成指令", C.atk],
  ["04", "防御 = 层层设防", C.def],
];

export default function Outro({ b }: { b: number }) {
  const end = clamp((b - 15) / 1.5);
  return (
    <div className="absolute inset-0" style={{ opacity: 1 - end }}>
      <div className="absolute left-0 right-0 flex justify-center items-baseline gap-10" style={{ top: 260 }}>
        <Slam b={b} at={0} out={7.8} className="text-[140px] font-black text-white">模型越<span style={{ color: C.ai }}>聪明</span></Slam>
      </div>
      <Slam b={b} at={2} out={7.8} kind="zoom" className="absolute left-0 right-0 flex justify-center" style={{ top: 460 }}>
        <div className="text-[170px] font-black text-white">边界越<span style={{ color: C.def }}>重要</span></div>
      </Slam>
      <div className="absolute left-[120px] right-[120px] grid grid-cols-4 gap-6" style={{ top: 780 }}>
        {KEYS.map(([n, t, c], i) => (
          <Slam key={n} b={b} at={4 + i} out={11.8} kind="up" className="px-6 py-5" style={{ borderTop: `5px solid ${c}`, background: "rgba(255,255,255,0.05)" }}>
            <div className="font-mono text-2xl" style={{ color: c }}>{n}</div>
            <div className="text-[38px] font-black text-white mt-1">{t}</div>
          </Slam>
        ))}
      </div>
      <Slam b={b} at={8} out={11.8} kind="fade" dur={1} className="absolute left-0 right-0 flex justify-center" style={{ top: 120 }}>
        <div className="text-4xl font-bold text-white/60">记住这四件事，你就比 90% 的人更懂 AI 安全</div>
      </Slam>
      <Slam b={b} at={12} kind="zoom" dur={0.5} className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex items-end gap-6">
          <div className="relative px-10 py-2">
            <DrawBox p={prog(b, 12, 1)} color={C.def} w={8} />
            <div className="font-black text-white leading-none" style={{ fontSize: 260 }}>攻防</div>
          </div>
          <div className="font-black text-white/90 leading-none pb-6" style={{ fontSize: 120 }}>之间</div>
        </div>
        <div className="font-mono text-4xl tracking-[0.6em] mt-12" style={{ color: C.ai }}>THANKS FOR WATCHING</div>
      </Slam>
    </div>
  );
}
