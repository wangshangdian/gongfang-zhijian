/**
 * 离线渲染入口（供 tools/render.mjs 逐帧截图用）
 * 只挂 Stage，不含任何控制条 / 播放界面；节拍由外部 window.__setBeat(beat) 驱动。
 */
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../src/index.css";
import Stage from "../src/Stage";
import { bufferToWav, renderSong } from "../src/audio/song";

const q = new URLSearchParams(location.search);
const HUD = q.get("hud") === "1";

let push: ((n: number) => void) | null = null;

function Harness() {
  const [gb, setGb] = useState(0);
  useEffect(() => {
    push = setGb;
    (window as unknown as { __harnessReady: boolean }).__harnessReady = true;
  }, []);
  return (
    <div style={{ width: 1920, height: 1080, overflow: "hidden", background: "#000" }}>
      <Stage gb={gb} scale={1} hud={HUD} />
    </div>
  );
}

declare global {
  interface Window {
    __setBeat: (b: number) => void;
    __audioWav: () => Promise<string>;
    __harnessReady?: boolean;
  }
}

window.__setBeat = (b: number) => push?.(b);

/** 用同一套 OfflineAudioContext 合成配乐并导出 WAV(base64) */
window.__audioWav = async () => {
  const buf = await renderSong();
  const ab = await bufferToWav(buf).arrayBuffer();
  const u8 = new Uint8Array(ab);
  let bin = "";
  const CH = 0x8000;
  for (let i = 0; i < u8.length; i += CH) {
    bin += String.fromCharCode(...u8.subarray(i, i + CH));
  }
  return btoa(bin);
};

createRoot(document.getElementById("root")!).render(<Harness />);
