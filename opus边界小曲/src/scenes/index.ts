import type { ComponentType } from "react";
import { C } from "../engine/anim";
import Intro from "./Intro";
import LLM from "./LLM";
import Breakdown from "./Breakdown";
import Security from "./Security";
import LLMSec from "./LLMSec";
import Defense from "./Defense";
import Outro from "./Outro";

export type SceneDef = { id: string; label: string; bar: number; bars: number; color: string; C: ComponentType<{ b: number }> };

export const SCENES: SceneDef[] = [
  { id: "intro", label: "开场", bar: 0, bars: 8, color: "#ffffff", C: Intro },
  { id: "llm", label: "01 大模型", bar: 8, bars: 16, color: C.ai, C: LLM },
  { id: "break", label: "转折", bar: 24, bars: 4, color: C.data, C: Breakdown },
  { id: "sec", label: "02 网络安全", bar: 28, bars: 12, color: C.data, C: Security },
  { id: "llmsec", label: "03 AI 安全", bar: 40, bars: 12, color: C.atk, C: LLMSec },
  { id: "def", label: "04 纵深防御", bar: 52, bars: 8, color: C.def, C: Defense },
  { id: "outro", label: "结语", bar: 60, bars: 4, color: C.ai, C: Outro },
];

export const sceneAt = (gb: number) => {
  for (let i = SCENES.length - 1; i >= 0; i--) if (gb >= SCENES[i].bar * 4) return i;
  return 0;
};
