/*
 * @Author: kasuie
 * @Date: 2024-06-11 16:10:36
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-11 17:51:34
 * @Description: 
 */
"use client";
import { transitions } from "@kasuie/utils";
import { createTransitionView } from "./factor";
import type { BaseTransitionProps } from "./typings";

// 每种动画只创建一次组件，父组件重新渲染时不会让图标卸载并重播动画。
const views = Object.fromEntries(
  Object.entries(transitions).map(([key, params]) => [
    key,
    createTransitionView(params),
  ])
);

export function ATransition({ transitionkey = "up", ...props }: BaseTransitionProps) {
  const Transition = views[transitionkey];
  return <Transition {...props} />;
}
