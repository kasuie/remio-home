import { microReboundPreset } from "@kasuie/utils";

// 工具库把 type 声明为普通字符串。明确使用弹簧动画，沿用库里的刚度和阻尼。
export const rebound = { ...microReboundPreset, type: "spring" } as const;
