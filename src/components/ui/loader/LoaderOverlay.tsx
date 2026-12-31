"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { CSSProperties, ReactNode, Ref } from "react";
import type { HomeReveal, LoaderTransition } from "../../../config/appearance";
import { doorMotion, warpMotion } from "../../../lib/motion";

// 门后的画面和门板同时起步、同时结束，修改开门速度时预览也会跟着变。
const revealTiming = {
  "--mio-reveal-delay": doorMotion.slide.delay + "s",
  "--mio-reveal-duration": doorMotion.slide.duration + "s",
} as CSSProperties;

const warpTiming = {
  "--mio-warp-duration": warpMotion.duration + "s",
} as CSSProperties;

export function LoaderOverlay({
  overlayRef,
  ready,
  transition,
  homeReveal = "none",
  loader,
  preview = false,
  children,
}: {
  overlayRef?: Ref<HTMLDivElement>;
  ready: boolean;
  transition: LoaderTransition;
  homeReveal?: HomeReveal;
  loader: ReactNode;
  preview?: boolean;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  // 等待期间保持服务端的图案。就绪后，减少动态效果的访客直接进入主页。
  const effect = ready && reduceMotion ? "none" : transition;
  const reveal = ready && effect === "doors" && homeReveal !== "none";
  const warp = ready && effect === "warp";
  const position = preview ? "absolute inset-0" : "fixed inset-0 z-50";
  const role = preview ? undefined : "status";

  // 主页和视频始终留在原位，退出时只移除覆盖在上方的开屏。
  return (
    <div
      className="contents"
      data-home-reveal={reveal ? homeReveal : undefined}
      style={warp ? warpTiming : reveal ? revealTiming : undefined}
      data-warp-ready={warp || undefined}
    >
      {children}
      {effect !== "none" ? (
        <AnimatePresence initial={false}>
          {!ready && (
            <div
              key={effect}
              ref={overlayRef}
              role={role}
              data-transition={effect}
              className={"pointer-events-none overflow-hidden " + position}
            >
              {effect === "warp" ? (
                <Warp>{loader}</Warp>
              ) : (
                <Doors>{loader}</Doors>
              )}
            </div>
          )}
        </AnimatePresence>
      ) : !ready ? (
        <div
          ref={overlayRef}
          role={role}
          className={"mio-backdrop " + position}
        >
          {loader}
        </div>
      ) : null}
    </div>
  );
}

function Doors({ children }: { children: ReactNode }) {
  return (
    <>
      {/* 直接用 transform 做位移，浏览器可以在主页渲染时独立移动门板。
          中间重叠 1px，奇数宽度的手机也不会提前露出一条缝。 */}
      <motion.div
        className="mio-backdrop absolute inset-y-0 left-0 w-[calc(50%+0.5px)]"
        exit={{ transform: ["translateX(0%)", "translateX(-100%)"] }}
        transition={doorMotion.slide}
      />
      <motion.div
        className="mio-backdrop absolute inset-y-0 right-0 w-[calc(50%+0.5px)]"
        exit={{ transform: ["translateX(0%)", "translateX(100%)"] }}
        transition={doorMotion.slide}
      />
      <motion.div
        className="relative h-full text-[var(--mio-page-color)]"
        exit={{ opacity: 0 }}
        transition={doorMotion.fade}
      >
        {children}
      </motion.div>
    </>
  );
}

function Warp({ children }: { children: ReactNode }) {
  return (
    <>
      {/* 中间透明、边缘有底色。放大这一层时，主页从中心向四周显露。 */}
      <motion.div
        aria-hidden="true"
        className="mio-warp-tunnel absolute inset-0"
        exit={{ transform: ["scale(1)", "scale(2.4)"], opacity: [1, 1, 0] }}
        transition={{ duration: warpMotion.duration, ease: [0.4, 0, 0.2, 1] }}
      />
      {/* 底色比加载图案稍晚淡出，避免放大的加载提示叠在主页文字上。 */}
      <motion.div
        className="mio-backdrop absolute inset-0"
        exit={{ opacity: 0 }}
        transition={warpMotion.backdrop}
      />
      <motion.div
        className="relative h-full text-[var(--mio-page-color)]"
        exit={{ transform: ["scale(1)", "scale(1.65)"], opacity: 0 }}
        transition={warpMotion.fade}
      >
        {children}
      </motion.div>
    </>
  );
}
