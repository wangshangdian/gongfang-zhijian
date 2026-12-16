import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eye, EyeOff, Maximize, Music, Pause, Play, RotateCcw, Settings2, Video, Square } from "lucide-react";
import Stage from "./Stage";
import { Player } from "./audio/player";
import type { Mode } from "./audio/player";
import { bufferToWav, renderSong } from "./audio/song";
import { BPM, SPB, TOTAL_BEATS } from "./engine/time";
import { SCENES } from "./scenes";

const END_BEAT = TOTAL_BEATS + 4;
const FROZEN = (() => { const v = new URLSearchParams(location.search).get("beat"); return v === null ? null : Number(v); })();

export default function App() {
  const playerRef = useRef<Player | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(FROZEN !== null);
  const [playing, setPlaying] = useState(false);
  const [gb, setGb] = useState(0);
  const [ui, setUi] = useState(FROZEN === null);
  const [hud, setHud] = useState(true);
  const [panel, setPanel] = useState(false);
  const [mode, setMode] = useState<Mode>("synth");
  const [bpm, setBpm] = useState(BPM);
  const [offset, setOffset] = useState(0);
  const [fileName, setFileName] = useState("");
  const [recording, setRecording] = useState(false);
  const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight });

  useEffect(() => {
    if (!playerRef.current) {
      const p = new Player();
      playerRef.current = p;
      p.onEnded = () => setPlaying(false);
      if (FROZEN === null) renderSong().then((buf) => { p.buffer = buf; setReady(true); });
    }
    const onR = () => setWin({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onR);
    return () => window.removeEventListener("resize", onR);
  }, []);

  // frame loop
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const p = playerRef.current;
      if (FROZEN !== null) setGb(FROZEN);
      else if (p) {
        const b = p.beat();
        setGb(b);
        if (p.playing && b >= END_BEAT) { p.pause(); setPlaying(false); if (recRef.current?.state === "recording") recRef.current.stop(); }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const toggle = useCallback(async () => {
    const p = playerRef.current; if (!p || !ready) return;
    setStarted(true);
    if (p.playing) { p.pause(); setPlaying(false); }
    else { const from = p.beat() >= END_BEAT - 0.5 ? 0 : undefined; await p.play(from); setPlaying(p.playing); }
  }, [ready]);

  const seek = (beat: number) => { playerRef.current?.seek(Math.max(0, Math.min(END_BEAT, beat))); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      else if (e.key === "h" || e.key === "H") setUi((v) => !v);
      else if (e.key === "f" || e.key === "F") fullscreen();
      else if (e.key === "ArrowRight") seek((playerRef.current?.beat() ?? 0) + 4);
      else if (e.key === "ArrowLeft") seek((playerRef.current?.beat() ?? 0) - 4);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen();
  };

  const changeMode = (m: Mode) => { playerRef.current?.setMode(m); setMode(m); setPlaying(false); };

  const downloadWav = () => {
    const buf = playerRef.current?.buffer; if (!buf) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(bufferToWav(buf));
    a.download = `攻防之间_${BPM}bpm.wav`; a.click();
  };

  const record = async () => {
    const p = playerRef.current; if (!p) return;
    if (recRef.current?.state === "recording") { recRef.current.stop(); return; }
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ds = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 60 }, audio: false, preferCurrentTab: true, selfBrowserSurface: "include" } as any);
      const vt = ds.getVideoTracks()[0];
      setUi(false);
      await new Promise((r) => setTimeout(r, 400));
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const W = window as any;
        if (W.CropTarget && stageRef.current) { const ct = await W.CropTarget.fromElement(stageRef.current); await (vt as any).cropTo(ct); }
      } catch { /* region capture unsupported */ }
      const stream = new MediaStream([vt, ...p.rec.stream.getAudioTracks()]);
      const mime = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"].find((m) => MediaRecorder.isTypeSupported(m));
      const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 16_000_000 });
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mr.onstop = () => {
        ds.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: mime || "video/webm" });
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
        a.download = `攻防之间.${(mime || "webm").includes("mp4") ? "mp4" : "webm"}`; a.click();
        setRecording(false); setUi(true); p.pause(); setPlaying(false);
      };
      vt.addEventListener("ended", () => mr.state === "recording" && mr.stop());
      recRef.current = mr;
      p.pause(); p.seek(-2);
      setStarted(true);
      setRecording(true);
      mr.start(250);
      await new Promise((r) => setTimeout(r, 500));
      await p.play(0); setPlaying(true);
    } catch (e) { console.warn(e); setUi(true); setRecording(false); }
  };

  // layout
  const ctrlH = ui ? 132 : 0;
  const scale = Math.min(win.w / 1920, (win.h - ctrlH) / 1080);
  const sec = Math.max(0, gb) * (mode === "synth" ? SPB : 60 / bpm);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  return (
    <div className="w-screen h-screen bg-[#050505] flex flex-col items-center justify-center overflow-hidden select-none" style={{ cursor: !ui ? "none" : undefined }}>
      <div className="flex-1 flex items-center justify-center w-full" onClick={() => !recording && toggle()}>
        <Stage ref={stageRef} gb={started ? gb : 0} scale={scale} hud={hud} />
      </div>

      {!started && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm text-white">
          <div className="flex items-end gap-4 mb-4">
            <div className="text-8xl font-black border-[6px] border-cyan-400 px-6 py-1">攻防</div>
            <div className="text-5xl font-black pb-2">之间</div>
          </div>
          <div className="font-mono tracking-[0.5em] text-cyan-400 mb-2">大模型 × 网络安全</div>
          <div className="text-white/60 mb-10">一支卡点科普动画 · 128 BPM · 64 小节 · 约 2 分钟</div>
          <button disabled={!ready} onClick={toggle}
            className="group flex items-center gap-3 px-10 py-4 text-2xl font-black bg-cyan-400 text-black disabled:bg-white/20 disabled:text-white/50 hover:scale-105 transition">
            {ready ? <><Play fill="black" /> 开始播放（建议开声音）</> : <>正在合成配乐…</>}
          </button>
          <div className="mt-8 text-sm text-white/40 text-center leading-7">
            空格 播放/暂停 · ←/→ 跳一小节 · H 隐藏界面 · F 全屏<br />
            配乐为浏览器实时合成的原创曲；也可以在设置里换成你自己的 BGM 并设置 BPM / 起拍偏移来对齐
          </div>
        </div>
      )}

      {ui && (
        <div className="w-full shrink-0 px-6 pb-4 pt-3 bg-[#0a0a0a] border-t border-white/10 text-white" style={{ height: ctrlH }}>
          {/* scrubber */}
          <div className="relative h-8 cursor-pointer" onPointerDown={(e) => {
            const el = e.currentTarget; const r = el.getBoundingClientRect();
            const go = (x: number) => seek(((x - r.left) / r.width) * TOTAL_BEATS);
            go(e.clientX); el.setPointerCapture(e.pointerId);
            el.onpointermove = (ev) => go(ev.clientX);
            el.onpointerup = () => { el.onpointermove = null; };
          }}>
            <div className="absolute inset-x-0 top-3 h-2 flex gap-[2px]">
              {SCENES.map((s) => (
                <div key={s.id} className="h-full relative" style={{ width: `${(s.bars / 64) * 100}%`, background: `${s.color}55` }}>
                  <span className="absolute -top-3.5 left-1 text-[10px] text-white/50 whitespace-nowrap">{s.label}</span>
                </div>
              ))}
            </div>
            <div className="absolute top-3 h-2 left-0 bg-white/80 pointer-events-none" style={{ width: `${Math.min(100, (Math.max(0, gb) / TOTAL_BEATS) * 100)}%`, mixBlendMode: "overlay" }} />
            <div className="absolute top-1 w-[3px] h-6 bg-white pointer-events-none" style={{ left: `${Math.min(100, (Math.max(0, gb) / TOTAL_BEATS) * 100)}%` }} />
          </div>

          <div className="flex items-center gap-3 mt-3">
            <button onClick={toggle} disabled={!ready} className="w-11 h-11 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition disabled:opacity-40">
              {playing ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" />}
            </button>
            <button onClick={() => seek(0)} className="btn" title="回到开头"><RotateCcw size={18} /></button>
            <div className="font-mono text-sm text-white/70 tabular-nums w-28">{fmt(sec)} / {fmt(TOTAL_BEATS * (mode === "synth" ? SPB : 60 / bpm))}</div>
            <div className="hidden lg:flex gap-1">
              {SCENES.map((s) => (
                <button key={s.id} onClick={() => seek(s.bar * 4)} className="px-2.5 py-1 text-xs border border-white/10 hover:border-white/40" style={{ color: s.color }}>{s.label}</button>
              ))}
            </div>
            <div className="flex-1" />
            <button onClick={() => setHud((v) => !v)} className="btn" title="画面 HUD">{hud ? <Eye size={18} /> : <EyeOff size={18} />}<span>HUD</span></button>
            <button onClick={() => setPanel((v) => !v)} className="btn" title="配乐设置"><Settings2 size={18} /><span>配乐</span></button>
            <button onClick={downloadWav} disabled={!ready} className="btn" title="下载配乐 WAV"><Download size={18} /><span>WAV</span></button>
            <button onClick={record} className="btn" style={recording ? { background: "#ff2d55", color: "#000" } : undefined} title="录制导出视频">
              {recording ? <Square size={18} /> : <Video size={18} />}<span>{recording ? "停止" : "录制导出"}</span>
            </button>
            <button onClick={fullscreen} className="btn" title="全屏"><Maximize size={18} /></button>
            <button onClick={() => setUi(false)} className="btn" title="隐藏界面 (H)"><EyeOff size={18} /><span>纯净</span></button>
          </div>
        </div>
      )}

      {ui && panel && (
        <div className="fixed right-6 bottom-[150px] z-30 w-[380px] p-5 bg-[#111] border border-white/15 text-white text-sm shadow-2xl">
          <div className="font-black text-base mb-3 flex items-center gap-2"><Music size={16} /> 配乐来源</div>
          <div className="flex gap-2 mb-4">
            {(["synth", "custom"] as Mode[]).map((m) => (
              <button key={m} onClick={() => changeMode(m)} disabled={m === "custom" && !fileName}
                className={`flex-1 py-2 border ${mode === m ? "bg-cyan-400 text-black border-cyan-400" : "border-white/20"} disabled:opacity-30`}>
                {m === "synth" ? "内置原创曲" : "我的 BGM"}
              </button>
            ))}
          </div>
          <label className="block mb-3">
            <span className="text-white/60">上传音频（mp3 / wav / m4a）</span>
            <input type="file" accept="audio/*" className="block mt-1 w-full text-xs file:mr-3 file:px-3 file:py-1 file:border-0 file:bg-white file:text-black"
              onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; playerRef.current?.setCustomFile(f); setFileName(f.name); changeMode("custom"); }} />
          </label>
          {fileName && <div className="text-xs text-cyan-300 mb-3 truncate">♪ {fileName}</div>}
          <div className="grid grid-cols-2 gap-3">
            <label><span className="text-white/60">BPM</span>
              <input type="number" value={bpm} step={0.5} onChange={(e) => { const v = Number(e.target.value) || BPM; setBpm(v); if (playerRef.current) playerRef.current.customBpm = v; }}
                className="w-full mt-1 px-2 py-1.5 bg-black border border-white/20 font-mono" /></label>
            <label><span className="text-white/60">起拍偏移（秒）</span>
              <input type="number" value={offset} step={0.01} onChange={(e) => { const v = Number(e.target.value) || 0; setOffset(v); if (playerRef.current) playerRef.current.customOffset = v; }}
                className="w-full mt-1 px-2 py-1.5 bg-black border border-white/20 font-mono" /></label>
          </div>
          <p className="text-xs text-white/40 mt-3 leading-5">
            全片按「拍」驱动：64 小节 × 4 拍。换成自己的 BGM 时，填入歌曲 BPM，并把「起拍偏移」设为第一个强拍出现的秒数，所有卡点会自动对齐。第 5/9/29/41/53/61 小节是 drop 重击位。
          </p>
        </div>
      )}

      {!ui && !recording && (
        <button onClick={() => setUi(true)} className="fixed bottom-3 right-3 text-xs text-white/20 hover:text-white/70">按 H 显示界面</button>
      )}
    </div>
  );
}
