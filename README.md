# 攻防之间 · 大模型时代的网络安全

> **AI 生成的代码动画（AI-generated code animation）** —— 没有剪辑软件、没有关键帧工程，整支 2 分钟卡点动画由 AI 用 React + TypeScript 代码写成：画面、动效、节奏、配乐全部由代码生成，可用浏览器实时播放，也可逐帧离线渲染成视频。

![AI-generated](https://img.shields.io/badge/AI-generated_code_animation-22d3ee?style=flat-square)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-7-646cff?style=flat-square)
![No Animation Library](https://img.shields.io/badge/animation_library-none-ff2d55?style=flat-square)

**关键词**：AI 生成代码动画 · AI 编程 · AI 做动画 · 代码动画 · 编程动画 · 程序化动画 · 卡点动画 · 动效设计 · 科普动画 · 大模型科普 · 网络安全科普 · Code Animation · AI-generated Animation · Motion Graphics · Kinetic Typography · Procedural Animation

成片为 1920×1080、30fps、H.264 + AAC。动画全部由代码生成（React 19 + Vite + Tailwind CSS 4，无第三方动画库），配乐为浏览器 `OfflineAudioContext` 离线合成的原创曲。**源码、配乐算法与这份编排文档均由 AI 助手（豆包）按用户需求生成。**

![攻防之间 · 动画预览](docs/preview.gif)

▶ 动图只截取了 5 个代表镜头；完整全片的小体积预览版（640×360、约 2.5 MB）在这里 → [docs/preview-360p.mp4](docs/preview-360p.mp4)

## 内容结构

```
.
├── README.md
├── docs/
│   ├── preview.gif               # README 内嵌的 11.7 秒动图预览（约 1.8 MB）
│   ├── preview-360p.mp4          # 640×360 小体积预览版全片（约 2.5 MB）
│   └── 攻防之间_动画编排全解.md   # 镜头 / 动效 / 节奏 / 配乐编排的逐拍分析
└── opus边界小曲/                  # 动画源码
    ├── index.html
    ├── package.json
    ├── src/
    │   ├── engine/
    │   │   ├── time.ts            # BPM、拍数、重击点、编曲表
    │   │   └── anim.tsx           # 缓动、Slam、DrawBox、Chapter、色板
    │   ├── Stage.tsx              # 摄影机、背景光晕、网格、扫描线、暗角、白闪/红闪
    │   ├── scenes/
    │   │   ├── Intro.tsx          # 开场
    │   │   ├── LLM.tsx            # 01 大模型
    │   │   ├── Breakdown.tsx      # 转折
    │   │   ├── Security.tsx       # 02 网络安全
    │   │   ├── LLMSec.tsx         # 03 AI 安全
    │   │   ├── Defense.tsx        # 04 纵深防御
    │   │   ├── Outro.tsx          # 结语
    │   │   └── index.ts           # 场景注册表
    │   ├── audio/
    │   │   ├── song.ts            # 配乐合成（鼓、贝斯、琶音、主旋律、铺底、钢琴、riser、impact）
    │   │   └── player.ts          # 浏览器播放器
    │   ├── App.tsx                # 播放界面（进度条、配乐设置、录屏导出等）
    │   └── index.css
    └── tools/
        ├── render.mjs             # 离线逐帧渲染成视频（puppeteer-core + ffmpeg）
        ├── render.html / render.tsx  # 渲染用页面：只挂 Stage，无任何 UI
        └── audio.mjs              # 只导出配乐 WAV
```

## 快速预览

在 `opus边界小曲/` 目录下：

```bash
npm install
npm run dev
```

打开终端提示的地址（默认 http://localhost:5173），点击「开始播放」。空格播放/暂停，←/→ 跳一小节，H 隐藏界面，F 全屏。

## 重新导出视频

逐帧渲染需要本机有 Chrome 或 Edge、已安装 `ffmpeg`，并先启动 dev server（渲染脚本默认连 `5173` 端口）：

```bash
# 1. 启动 dev server（如换端口，后面 --url 同步改）
npm run dev

# 2. 另开终端，在 opus边界小曲/ 下逐帧渲染（30fps、123 秒、纯净无 UI）
node tools/render.mjs --fps=30 --dur=123 --format=png --out=攻防之间.mp4
```

常用参数：

| 参数 | 说明 |
|---|---|
| `--fps=30` | 帧率，30 或 60 |
| `--dur=123` | 时长（秒），含 3 秒尾音 |
| `--hud=0` | `0` 纯净画面（默认）；`1` 带四角框与 BAR 进度的 HUD |
| `--format=png` | `jpeg` 更快，`png` 无损更清晰 |
| `--chrome=路径` | 指定浏览器可执行文件（也可用环境变量 `CHROME_PATH`） |
| `--limit=120` | 只渲染前 N 帧，用于试跑 |

配乐由页面内的 `OfflineAudioContext` 离线合成：首次渲染如果没有现成的 `.wav`，脚本会自动合成（约 2–3 分钟），之后会复用同名 WAV。

## 想看懂它是怎么做的

请直接读 **[docs/攻防之间_动画编排全解.md](docs/攻防之间_动画编排全解.md)**，里面包括：

- 128 BPM 时间标尺与 7 个段落、7 个重击点、2 个强调点；
- 五层代码架构与「画面 = f(拍)」的设计；
- Slam 的 8 种入场、DrawBox、Chapter、颜色语义等动效原语；
- 摄影机（推近 / 鼓点脉动 / 重击震屏 / 穿越转场）与后期叠加层的参数；
- 逐场景、逐拍、逐元素的完整脚本（约 150 条）；
- 配乐编曲表（各乐器进出小节、侧链泵感、混响、延迟）。

## 说明

- **AI 生成**：这是一个「AI 写的代码动画」示例项目——动画里的每一帧（文字、图表、粒子、镜头运动）都由代码计算得出，没有使用任何动画软件或素材模板；文档《动画编排全解》同样由 AI 梳理生成。
- 仓库包含源码、文档、README 内嵌的动图预览（`docs/preview.gif`，约 1.8 MB，11.7 秒）和一支 640×360 的小体积预览全片（`docs/preview-360p.mp4`，约 2.5 MB）；1080p 高清成片体积较大（约 45 MB），未纳入版本库，可在本地按上述命令重新导出。
- 配乐为代码合成的原创曲；如要换成自己的 BGM，可在页面右下角「配乐」面板上传并设置 BPM / 起拍偏移。