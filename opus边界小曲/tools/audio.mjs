/**
 * 只合成配乐（调试用）：
 *   node tools/audio.mjs [out.wav]
 * 需要先启动 vite dev server；端口用环境变量 PORT 覆盖，默认 5173。
 * 浏览器路径用环境变量 CHROME_PATH 指定，默认自动查找本机 Chrome / Edge。
 */
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const out = path.resolve(process.argv[2] ?? "攻防之间.wav");
const PORT = process.env.PORT ?? "5173";
const CANDIDATES = [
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
const CHROME = CANDIDATES.find((p) => fs.existsSync(p)) ?? CANDIDATES[0];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  protocolTimeout: 900_000,
  args: ["--force-device-scale-factor=1", "--mute-audio", "--autoplay-policy=no-user-gesture-required"],
});
const page = await browser.newPage();
page.on("console", (m) => console.log("[page]", m.text()));
page.on("pageerror", (e) => console.log("[pageerror]", e.message));
await page.goto(`http://127.0.0.1:${PORT}/tools/render.html?hud=0`, { waitUntil: "networkidle0" });
await page.waitForFunction("window.__harnessReady === true", { timeout: 120000 });

const t0 = Date.now();
console.log("开始合成 …");
const b64 = await page.evaluate(() => window.__audioWav());
console.log("合成用时", ((Date.now() - t0) / 1000).toFixed(1), "s, base64 长度", b64.length);
fs.writeFileSync(out, Buffer.from(b64, "base64"));
console.log("写入", out);
await browser.close();