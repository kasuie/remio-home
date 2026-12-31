"use client";

import {
  Suspense,
  use,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { MainEffect } from "../effect/MainEffect";
import { LoaderOverlay } from "../ui/loader/LoaderOverlay";
import type { HomeReveal, LoaderTransition } from "../../config/appearance";

// 每次进入首页只等一次。轮播和之后的窗口缩放都不会重新显示加载页。
function createFirstFrame() {
  let finish!: () => void;
  const promise = new Promise<void>((resolve) => {
    finish = resolve;
  });
  return { promise, finish };
}

export function HomeScreen({
  background,
  avatar,
  loader,
  loaderTransition = "none",
  homeReveal,
  children,
}: {
  background: ComponentProps<typeof MainEffect>;
  avatar?: string;
  loader: ReactNode;
  loaderTransition?: LoaderTransition;
  homeReveal?: HomeReveal;
  children: ReactNode;
}) {
  const [frame] = useState(createFirstFrame);
  const [shown, setShown] = useState(false);
  // 正文显示时过渡可能还没播完，用遮罩的实际挂载状态判断开屏是否结束。
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 远程资源一直没有响应时，最多等 8 秒。背景仍可在稍后加载完成。
    if (shown) return;
    const timer = window.setTimeout(frame.finish, 8000);
    return () => window.clearTimeout(timer);
  }, [frame, shown]);

  return (
    <LoaderOverlay
      overlayRef={overlayRef}
      ready={shown}
      transition={loaderTransition}
      homeReveal={homeReveal}
      loader={loader}
    >
      <MainEffect
        {...background}
        overlayRef={overlayRef}
        avatar={avatar}
        loading={!shown}
        onReady={frame.finish}
      />
      <div hidden={!shown} className={shown ? "mio-home contents" : undefined}>
        <Suspense fallback={null}>
          <HomeContent frame={frame.promise} onShow={setShown}>
            {children}
          </HomeContent>
        </Suspense>
      </div>
    </LoaderOverlay>
  );
}

function HomeContent({
  frame,
  onShow,
  children,
}: {
  frame: Promise<void>;
  onShow: (shown: boolean) => void;
  children: ReactNode;
}) {
  // 服务端照常输出正文和头像预加载。浏览器等到首帧可用再挂载正文，
  // 这样逐字动画不会在开屏背后播完，布局代码还没到时也不会露出空页面。
  if (typeof window !== "undefined") use(frame);
  useLayoutEffect(() => onShow(true), [onShow]);
  return children;
}
