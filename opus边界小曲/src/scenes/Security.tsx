import { Bug, Fish, KeyRound, Lock, Package, Radio, UserX, Waves } from "lucide-react";
import { C, Chapter, DrawBox, Slam, clamp, env, outCubic, prog, rnd, typed } from "../engine/anim";

const CIA = [
  { k: "C", n: "机密性", d: "不该看的，看不到", x: 960, y: 330 },
  { k: "I", n: "完整性", d: "不该改的，改不了", x: 620, y: 700 },
  { k: "A", n: "可用性", d: "该用的时候，用得上", x: 1300, y: 700 },
];
const ATTACKS = [
  { I: Fish, n: "钓鱼邮件", d: "伪装成可信的人骗你点击" },
  { I: Waves, n: "DDoS", d: "海量流量冲垮服务" },
  { I: Lock, n: "勒索软件", d: "加密文件，索要赎金" },
  { I: Radio, n: "中间人", d: "偷听并篡改通信" },
  { I: Bug, n: "零日漏洞", d: "厂商还不知道的漏洞" },
  { I: KeyRound, n: "撞库", d: "拿泄露的密码批量登录" },
  { I: Package, n: "供应链", d: "从你信任的依赖下手" },
  { I: UserX, n: "社会工程", d: "最大的漏洞是人" },
];
const EVIL = "admin' OR '1'='1' --";

export default function Security({ b }: { b: number }) {
  return (
    <>
      <Chapter b={b} num="02" title="网络安全的本质" sub="只有两个字：" color={C.data} out={3.4} />
      <Slam b={b} at={3.5} out={3.9} kind="zoom" className="absolute inset-0 flex items-center justify-center">
        <div className="relative px-12 py-4">
          <DrawBox p={prog(b, 3.5, 0.4)} color={C.data} w={8} />
          <div className="font-black text-white text-[200px] leading-none">边界</div>
        </div>
      </Slam>
      {b >= 4 && b < 12 && <Triangle b={b} />}
      {b >= 12 && b < 26.4 && <Sql b={b} />}
      {b >= 26 && b < 32 && <Lesson b={b} />}
      {b >= 32 && <Attacks b={b} />}
    </>
  );
}

function Triangle({ b }: { b: number }) {
  const draw = prog(b, 7, 1, outCubic);
  const crack = b >= 10 ? 1 : 0;
  const shake = (env(b, 10, 4) + env(b, 11, 4)) * 14;
  const out = clamp((b - 11.6) / 0.4);
  return (
    <div className="absolute inset-0" style={{ transform: `translate(${(rnd(Math.floor(b * 30)) - 0.5) * shake}px,0)`, opacity: 1 - out }}>
      <svg className="absolute inset-0 w-full h-full">
        {[[0, 1], [1, 2], [2, 0]].map(([a, z], i) => (
          <line key={i} x1={CIA[a].x} y1={CIA[a].y} x2={CIA[z].x} y2={CIA[z].y} stroke={crack && i === Math.floor(b - 10) % 3 ? C.atk : C.data}
            strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} strokeOpacity={0.8} />
        ))}
        {crack > 0 && <path d={`M 900 520 L 960 560 L 930 610 L 1000 650`} stroke={C.atk} strokeWidth={6} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - prog(b, 10, 0.3)} />}
        {b >= 11 && <path d={`M 1080 500 L 1040 560 L 1090 600`} stroke={C.atk} strokeWidth={6} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - prog(b, 11, 0.3)} />}
      </svg>
      {CIA.map((c, i) => (
        <Slam key={c.k} b={b} at={4 + i} kind="pop" className="absolute flex flex-col items-center" style={{ left: c.x - 200, top: c.y - 90, width: 400 }}>
          <div className="w-[130px] h-[130px] rounded-full flex items-center justify-center font-black text-7xl" style={{ background: C.data, color: "#000", boxShadow: `0 0 ${20 + 50 * env(b, 4 + i, 4)}px ${C.data}` }}>{c.k}</div>
          <div className="text-5xl font-black text-white mt-4">{c.n}</div>
          <div className="text-3xl text-white/60 mt-2 font-bold">{c.d}</div>
        </Slam>
      ))}
      <Slam b={b} at={8} kind="up" className="absolute left-0 right-0 flex justify-center" style={{ top: 160 }}>
        <div className="text-5xl font-black text-white">所有攻击，都在打破其中<span style={{ color: C.atk }}>某一条边界</span></div>
      </Slam>
    </div>
  );
}

function Sql({ b }: { b: number }) {
  const normal = b < 16;
  const input = normal ? typed("admin", b, 13, 4) : typed(EVIL, b, 16, 5.5);
  const reveal = b >= 20;
  const granted = b >= 24;
  const shake = env(b, 24, 4) * 30;
  const out = clamp((b - 26) / 0.4);
  return (
    <div className="absolute inset-0" style={{ transform: `translate(${(rnd(Math.floor(b * 40)) - 0.5) * shake}px, ${(rnd(Math.floor(b * 40) + 3) - 0.5) * shake}px)`, opacity: 1 - out }}>
      <Slam b={b} at={12} kind="right" className="absolute left-[120px] top-[150px]">
        <div className="font-mono text-3xl tracking-widest" style={{ color: C.data }}>CASE · 经典案例</div>
        <div className="font-black text-6xl text-white mt-2">SQL 注入</div>
      </Slam>
      <Slam b={b} at={12} kind="pop" className="absolute left-[560px] top-[180px] w-[800px] p-10" style={{ background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.25)" }}>
        <div className="text-3xl text-white/60 font-bold mb-3">用户名</div>
        <div className="h-[84px] px-6 flex items-center font-mono text-5xl text-white" style={{ border: `3px solid ${normal ? "#fff6" : C.atk}` }}>
          {input}<span className="inline-block w-[4px] h-[56px] ml-1 bg-white" style={{ opacity: Math.floor(b * 3) % 2 }} />
        </div>
        <div className="text-3xl text-white/60 font-bold mt-6 mb-3">密码</div>
        <div className="h-[84px] px-6 flex items-center font-mono text-5xl text-white/50" style={{ border: "3px solid #fff3" }}>••••••</div>
      </Slam>
      <Slam b={b} at={13} kind="up" className="absolute left-[200px] right-[200px]" style={{ top: 640 }}>
        <div className="font-mono text-3xl text-white/50 mb-4">// 服务器拿你的输入，直接拼进 SQL：</div>
        <div className="font-mono text-[42px] leading-relaxed p-8 text-white" style={{ background: "#0b0f14", border: "2px solid #ffffff22" }}>
          <span style={{ color: C.ai }}>SELECT</span> * <span style={{ color: C.ai }}>FROM</span> users <span style={{ color: C.ai }}>WHERE</span> name = '
          {!reveal ? (
            <span style={{ color: C.data, background: "rgba(255,176,32,0.15)" }}>{input}</span>
          ) : (
            <>
              <span style={{ color: C.data }}>admin</span>
              <span style={{ color: "#000", background: C.atk }}>'</span>
              <span style={{ color: b >= 21 ? "#000" : C.atk, background: b >= 21 ? C.atk : undefined }}> OR '1'='1'</span>
              <span style={{ color: b >= 22 ? "#000" : "#888", background: b >= 22 ? C.atk : undefined }}> --</span>
            </>
          )}
          <span style={{ textDecoration: b >= 22 ? "line-through" : undefined, opacity: b >= 22 ? 0.3 : 1 }}>' <span style={{ color: C.ai }}>AND</span> pwd = '••••••'</span>
        </div>
      </Slam>
      <div className="absolute left-[200px] flex gap-8" style={{ top: 900 }}>
        {[["'", "引号：数据提前结束"], ["OR '1'='1'", "条件永远为真"], ["--", "后面全被注释掉"]].map(([k, d], i) => (
          <Slam key={k} b={b} at={20 + i} kind="up" className="flex items-center gap-4">
            <span className="font-mono text-3xl px-3 py-1" style={{ background: C.atk, color: "#000" }}>{k}</span>
            <span className="text-3xl text-white font-bold">{d}</span>
          </Slam>
        ))}
      </div>
      {granted && (
        <Slam b={b} at={24} kind="zoom" dur={0.25} className="absolute inset-0 flex items-center justify-center">
          <div className="w-full py-10 text-center" style={{ background: C.atk, transform: "rotate(-4deg)" }}>
            <div className="font-mono font-black text-[150px] text-black leading-none">ACCESS GRANTED</div>
            <div className="text-5xl font-black text-black mt-3">不用密码，直接登录管理员</div>
          </div>
        </Slam>
      )}
    </div>
  );
}

function Lesson({ b }: { b: number }) {
  const out = clamp((b - 31.6) / 0.4);
  return (
    <div className="absolute inset-0" style={{ opacity: 1 - out }}>
      <div className="absolute left-0 right-0 flex justify-center items-baseline gap-8" style={{ top: 300 }}>
        <Slam b={b} at={26} className="font-black text-[150px]" style={{ color: C.data }}>数据</Slam>
        <Slam b={b} at={27} kind="left" className="font-black text-[110px] text-white">越过边界</Slam>
      </div>
      <Slam b={b} at={28} className="absolute left-0 right-0 flex justify-center" style={{ top: 490 }}>
        <div className="font-black text-[130px] text-white">变成了<span style={{ color: C.atk }}>「指令」</span></div>
      </Slam>
      <Slam b={b} at={30} kind="up" className="absolute left-0 right-0 flex flex-col items-center" style={{ top: 740 }}>
        <div className="font-mono text-4xl px-6 py-4" style={{ color: C.def, border: `2px solid ${C.def}` }}>db.query("… WHERE name = ?", [input])</div>
        <div className="text-4xl font-black text-white mt-5">解法：<span style={{ color: C.def }}>参数化查询</span> —— 数据永远只是数据</div>
      </Slam>
    </div>
  );
}

function Attacks({ b }: { b: number }) {
  const dim = prog(b, 40, 0.6);
  const glitch = b >= 44 ? clamp((b - 44) / 4) : 0;
  return (
    <>
      <Slam b={b} at={32} kind="right" className="absolute left-[120px] top-[130px]" out={39.8}>
        <div className="font-mono text-3xl tracking-widest" style={{ color: C.atk }}>THREATS · 攻击面</div>
        <div className="font-black text-6xl text-white mt-2">边界的每一处，都有人在敲门</div>
      </Slam>
      <div className="absolute left-[120px] right-[120px] grid grid-cols-4 gap-8" style={{ top: 330, opacity: 1 - dim * 0.85, transform: `scale(${1 - dim * 0.06})` }}>
        {ATTACKS.map(({ I, n, d }, i) => {
          const at = 32 + i;
          const cur = b >= at && b < at + 1 && b < 40;
          const h = env(b, at, 4);
          return (
            <Slam key={n} b={b} at={at} kind="pop" dur={0.3} className="relative p-8 h-[250px] flex flex-col justify-between"
              style={{ background: cur ? C.atk : "rgba(255,255,255,0.05)", border: `2px solid ${cur ? C.atk : "rgba(255,45,85,0.4)"}`, boxShadow: h > 0.05 ? `0 0 ${60 * h}px ${C.atk}` : undefined }}>
              <I size={64} strokeWidth={2.4} color={cur ? "#000" : C.atk} />
              <div>
                <div className="text-5xl font-black" style={{ color: cur ? "#000" : "#fff" }}>{n}</div>
                <div className="text-2xl font-bold mt-2" style={{ color: cur ? "#000c" : "#fff9" }}>{d}</div>
              </div>
              <div className="absolute top-6 right-8 font-mono text-2xl" style={{ color: cur ? "#000" : "#fff5" }}>0{i + 1}</div>
            </Slam>
          );
        })}
      </div>
      <div className="absolute inset-0" style={{ transform: `translateX(${(rnd(Math.floor(b * 24)) - 0.5) * 50 * glitch * glitch}px)` }}>
        <Slam b={b} at={40} out={43.8} kind="left" className="absolute left-0 right-0 flex justify-center" style={{ top: 380 }}>
          <div className="text-[90px] font-black text-white">防守方：要守住<span style={{ color: C.def }}>每一扇门</span></div>
        </Slam>
        <Slam b={b} at={42} out={43.8} kind="right" className="absolute left-0 right-0 flex justify-center" style={{ top: 560 }}>
          <div className="text-[90px] font-black text-white">攻击者：只需要<span style={{ color: C.atk }}>一扇</span></div>
        </Slam>
        <Slam b={b} at={44} kind="fade" dur={0.5} className="absolute left-0 right-0 flex justify-center" style={{ top: 360 }}>
          <div className="text-7xl font-bold text-white/70">而现在——</div>
        </Slam>
        <Slam b={b} at={45.5} kind="zoom" className="absolute left-0 right-0 flex justify-center" style={{ top: 500, textShadow: `${glitch * 24}px 0 ${C.atk}, ${-glitch * 24}px 0 ${C.ai}` }}>
          <div className="text-[130px] font-black text-white" style={{ transform: `scale(${1 + glitch * 0.15})` }}><span style={{ color: C.ai }}>AI</span> 打开了一扇新的门</div>
        </Slam>
      </div>
    </>
  );
}
