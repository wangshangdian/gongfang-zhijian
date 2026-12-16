import { C, Slam, clamp, rnd } from "../engine/anim";

export default function Breakdown({ b }: { b: number }) {
  const g = b >= 12 ? clamp((b - 12) / 4) : 0;
  const jx = (rnd(Math.floor(b * 20)) - 0.5) * 40 * g * g;
  return (
    <>
      <Slam b={b} at={0} out={3.7} kind="fade" dur={1.2} className="absolute inset-0 flex items-center justify-center">
        <div className="text-7xl font-bold text-white/80">这就埋下了一个隐患。</div>
      </Slam>
      <Slam b={b} at={4} out={11.7} kind="fade" dur={1} className="absolute left-0 right-0 flex justify-center" style={{ top: 260 }}>
        <div className="text-[110px] font-black text-white">它分不清——</div>
      </Slam>
      <div className="absolute left-0 right-0 flex justify-center gap-24" style={{ top: 520 }}>
        <Slam b={b} at={8} out={11.7} kind="fade" dur={0.8} className="text-center">
          <div className="text-[120px] font-black" style={{ color: C.ai }}>哪句是「命令」</div>
          <div className="font-mono text-3xl text-white/50 mt-2">INSTRUCTION</div>
        </Slam>
        <Slam b={b} at={10} out={11.7} kind="fade" dur={0.8} className="text-center">
          <div className="text-[120px] font-black" style={{ color: C.data }}>哪句是「数据」</div>
          <div className="font-mono text-3xl text-white/50 mt-2">DATA</div>
        </Slam>
      </div>
      <div className="absolute inset-0" style={{ transform: `translateX(${jx}px)` }}>
        <Slam b={b} at={12} kind="fade" dur={0.6} className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ textShadow: `${g * 18}px 0 ${C.atk}, ${-g * 18}px 0 ${C.ai}` }}>
          <div className="text-6xl font-bold text-white/70 mb-8">而「命令」和「数据」混在一起——</div>
          <div className="text-[110px] font-black text-white" style={{ transform: `scale(${1 + g * 0.12})` }}>正是网络安全里<span style={{ color: C.atk }}>最古老</span>的问题</div>
        </Slam>
      </div>
    </>
  );
}
