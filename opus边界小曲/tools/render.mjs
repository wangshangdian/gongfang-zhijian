/**
 * 把《攻防之间》逐帧渲染成视频（无任何播放界面 / 控制条）
 *
 * 用法（在 opus边界小曲 目录下，先启动 vite dev server）：
 *   npm run dev  （默认 5173 端口，可在命令后加 -- --port 5199）
 *   node tools/render.mjs --url=http://127.0.0.1:5173/tools/render.html --out=攻防之间.mp4
 *
 * 常用参数：
 *   --fps=30        帧率（默认 60；建议 30）
 *   --dur=123       时长（秒，含 3s 尾音）
 *   --hud=0         0=纯净画面（默认），1=带四角框/BAR 进度 HUD
 *   --format=png    jpeg（默认，快）或 png（无损，慢）
 *   --limit=120     只渲染前 N 帧，用于试跑
 *   --chrome=路径   指定 Chrome/Chromium 可执行文件（也可用环境变量 CHROME_PATH）
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import puppeteer from "puppeteer-core";

const argv = new Map(
  process.argv.slice(2).map((a) => {
    const s = a.replace(/^--/, "");
    const i = s.indexOf("=");
    return i < 0 ? [s, "1"] : [s.slice(0, i), s.slice(i + 1)];
  })
);

const URL_ = argv.get("url") ?? "http://127.0.0.1:5173/tools/render.html";
const OUT = path.resolve(argv.get("out") ?? "攻防之间.mp4");
const FPS = Number(argv.get("fps") ?? 60);
const DUR = Number(argv.get("dur") ?? 123);
const HUD = argv.get("hud") === "1";
const FMT = (argv.get("format") ?? "jpeg").toLowerCase();
const LIMIT = Number(argv.get("limit") ?? 0);
const AUDIO = path.resolve(argv.get("audio") ?? path.join(path.dirname(OUT), "攻防之间.wav"));
const FADE = Number(argv.get("fade") ?? 1.2);
const CHROME_CANDIDATES = [
  argv.get("chrome"),
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  process.env.LOCALAPPDATA + "/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const CHROME = CHROME_CANDIDATES.find((p) => fs.existsSync(p)) ?? CHROME_CANDIDATES[0];

const SPB = 60 / 128; // 与 src/engine/time.ts 保持一致
const W = 1920;
const H = 1080;
const TOTAL = LIMIT > 0 ? LIMIT : Math.round(DUR * FPS);

if (!fs.existsSync(CHROME)) {
  console.error(`找不到 Chrome: ${CHROME}`);
  process.exit(1);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  protocolTimeout: 1_800_000,
  args: [
    "--force-device-scale-factor=1",
    "--hide-scrollbars",
    "--mute-audio",
    "--autoplay-policy=no-user-gesture-required",
    "--font-render-hinting=none",
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
page.on("console", (m) => {
  const t = m.text();
  if (/error|Error|fail/.test(t)) console.log("[page]", t);
});
page.on("pageerror", (e) => console.log("[pageerror]", e.message));

const url = `${URL_}${URL_.includes("?") ? "&" : "?"}hud=${HUD ? 1 : 0}`;
console.log(`打开 ${url}`);
await page.goto(url, { waitUntil: "networkidle0", timeout: 120000 });
await page.waitForFunction("window.__harnessReady === true", { timeout: 120000 });
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 400));

// ---------- 配乐：用页面里同一套 OfflineAudioContext 合成 ----------
if (!fs.existsSync(AUDIO)) {
  console.log("合成配乐 …");
  const t0 = Date.now();
  const b64 = await page.evaluate(() => window.__audioWav());
  fs.writeFileSync(AUDIO, Buffer.from(b64, "base64"));
  console.log(`配乐完成 ${AUDIO} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
} else {
  console.log(`复用已有配乐 ${AUDIO}`);
}

// ---------- ffmpeg ----------
const vf = FADE > 0 ? ["-vf", `fade=t=out:st=${(DUR - FADE).toFixed(3)}:d=${FADE}`] : [];
const ffmpegArgs = [
  "-y",
  "-hide_banner",
  "-loglevel",
  "error",
  "-f",
  "image2pipe",
  "-framerate",
  String(FPS),
  "-i",
  "pipe:0",
  "-i",
  AUDIO,
  "-map",
  "0:v:0",
  "-map",
  "1:a:0",
  ...vf,
  "-c:v",
  "libx264",
  "-preset",
  "slow",
  "-crf",
  "17",
  "-pix_fmt",
  "yuv420p",
  "-profile:v",
  "high",
  "-level",
  "4.2",
  "-c:a",
  "aac",
  "-b:a",
  "192k",
  "-ar",
  "44100",
  "-movflags",
  "+faststart",
  "-t",
  String(DUR),
  OUT,
];
const ff = spawn("ffmpeg", ffmpegArgs, { stdio: ["pipe", "inherit", "inherit"] });
const ffDone = new Promise((res, rej) =>
  ff.on("close", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}`))))
);
ff.stdin.on("error", (e) => console.log("[ffmpeg stdin]", e.message));

const write = (buf) =>
  new Promise((res) => {
    if (ff.stdin.write(buf)) res();
    else ff.stdin.once("drain", () => res());
  });

// ---------- 逐帧 ----------
const t0 = Date.now();
for (let i = 0; i < TOTAL; i++) {
  const beat = i / FPS / SPB;
  const shot = await page.evaluate(
    (b) =>
      new Promise((res) => {
        window.__setBeat(b);
        requestAnimationFrame(() => requestAnimationFrame(() => res(1)));
      }),
    beat
  );
  const opts =
    FMT === "png"
      ? { type: "png", clip: { x: 0, y: 0, width: W, height: H }, optimizeForSpeed: true }
      : {
          type: typeof FMT === "string" && FMT.startsWith("webp") ? "webp" : "jpeg",
          quality: 95,
          clip: { x: 0, y: 0, width: W, height: H },
          optimizeForSpeed: true,
        };
  const buf = Buffer.from(await page.screenshot(opts));
  await write(buf);
  if (i % 60 === 0 || i === TOTAL - 1) {
    const el = (Date.now() - t0) / 1000;
    const per = el / (i + 1);
    const eta = per * (TOTAL - i - 1);
    console.log(
      `帧 ${i + 1}/${TOTAL}  ${(i / FPS).toFixed(1)}s  ${(per * 1000).toFixed(0)}ms/帧  剩 ${(eta / 60).toFixed(1)}min`
    );
  }
  void shot;
}

ff.stdin.end();
await ffDone;
await browser.close();
console.log(`完成 ${OUT}`);
