/*
 * @Author: kasuie
 * @Date: 2024-08-17 10:47:06
 * @LastEditors: kasuie
 * @LastEditTime: 2024-10-22 21:33:33
 * @Description:
 */
"use client";
import { Setting } from "@kasuie/icon";
import { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ThemeSwitcher } from "../ui/switcher/ThemeSwitcher";
import dynamic from "next/dynamic";

const MuteSwitcher = dynamic(
  async () =>
    (await import("@/components/ui/switcher/MuteSwitcher")).MuteSwitcher,
  // 按钮还没加载好时只隐藏按钮，避免整页重新渲染并重复请求背景视频。
  { loading: () => null }
);

export function Controller({
  motions,
  theme,
  hasMedia,
  muted,
  handleMuteUnmute,
}: {
  motions?: object;
  theme?: string;
  hasMedia?: boolean;
  muted?: boolean;
  handleMuteUnmute?: (muted: boolean) => void;
}) {
  // 鼠标移入只临时展开，点击或键盘打开后，移开指针也可以继续操作。
  const [menu, setMenu] = useState<"hover" | "open" | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const canSwitch = theme === "switcher";

  useEffect(() => {
    if (menu !== "open") return;
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setMenu(null);
    };
    document.addEventListener("pointerdown", closeOutside, true);
    return () => document.removeEventListener("pointerdown", closeOutside, true);
  }, [menu]);

  if (!hasMedia && !canSwitch) return null;

  return (
    <motion.div
      {...motions}
      ref={root}
      className="fixed bottom-6 right-6 z-10 flex select-none flex-col-reverse items-center gap-2 whitespace-nowrap text-sm text-home-ink/90"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setMenu((state) => state ?? "hover");
      }}
      onPointerLeave={() => {
        setMenu((state) => (state === "hover" ? null : state));
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setMenu(null);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setMenu(null);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label="页面设置"
        aria-controls={panelId}
        aria-expanded={menu !== null}
        onClick={() => setMenu((state) => (state === "open" ? null : "open"))}
        className="mio-control grid size-11 place-items-center rounded-full"
      >
        <Setting size={20} />
      </button>
      <div
        id={panelId}
        className={menu ? "flex flex-col items-center gap-2" : "hidden"}
      >
        {canSwitch && <ThemeSwitcher />}
        {hasMedia && <MuteSwitcher muted={muted} onSwitch={handleMuteUnmute} />}
      </div>
    </motion.div>
  );
}
