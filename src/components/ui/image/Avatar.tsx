/*
 * @Author: kasuie
 * @Date: 2024-05-22 14:21:22
 * @LastEditors: kasuie
 * @LastEditTime: 2024-11-28 20:58:12
 * @Description:
 */
"use client";
import type { AvatarConfig } from "@/config/config";
import { type ImageProps, Image } from "./Image";
import { motion } from "framer-motion";
import { clsx } from "@kasuie/utils";

export type AvatarProps = {
  warpClass?: string;
  isShowMotion?: boolean;
  motions?: object;
  animateStyle?: string;
  layoutStyle?: string;
} & AvatarConfig &
  ImageProps;

export function Avatar({
  warpClass = "",
  src,
  alt,
  isShowMotion,
  motions,
  round,
  hoverAnimate,
  animateStyle,
  layoutStyle,
  aloneRight,
  size,
  width,
  height,
  className,
  ...imageProps
}: AvatarProps) {
  const wave = animateStyle === "wave";
  // 横版头像和简介同列时，桌面端只隔 24px，收住外圈以免碰到文字。
  const maxSpread = layoutStyle === "horizontal" && !aloneRight ? 24 : 42;
  const diameter = size ? Number(size) : undefined;
  const frameStyle = {
    width: diameter,
    "--wave-scale": wave
      ? 1 + Math.min(0.56, (2 * maxSpread) / (diameter || 150))
      : undefined,
  };

  // 主页头像先按配置占好正方形，避免长图加载后撑高页面。小图标仍按各自的宽高显示。
  return (
    <motion.div
      style={frameStyle}
      className={clsx(
        "relative top-0 z-[1] inline-block rotate-0 cursor-pointer transition-[top,rotate] duration-500 ease-in-out",
        {
          "aspect-square max-w-full": !!size,
          "max-md:max-w-32": layoutStyle === "horizontal",
          "hover:top-[-10px]": hoverAnimate == "top",
          "hover:rotate-360!": hoverAnimate == "rotate",
          "animate-[light_4s_ease-in-out_infinite]": animateStyle == "glint",
          "mio-avatar-wave": wave,
          "rounded-full": !round || round == "full",
          "rounded-3xl": round == "3xl",
          "rounded-xl": round == "xl",
          "rounded-xs": round == "sm",
          "rounded-md": round == "md",
          "rounded-lg": round == "lg",
          [`${warpClass}`]: warpClass,
        }
      )}
      {...(isShowMotion ? motions : {})}
    >
      {/* 涟漪贴住头像容器的四边，手机上文字居中时，圆心也不会跟着偏移。 */}
      {wave &&
        [0, 1, 2].map((index) => (
          <span
            key={index}
            aria-hidden="true"
            className="mio-ping pointer-events-none absolute inset-0 rounded-full text-white opacity-0 motion-reduce:hidden dark:text-black"
          />
        ))}
      <Image
        alt={alt || "image"}
        src={src}
        width={size || width}
        height={size || height}
        className={clsx(className, "z-[1]", {
          "absolute inset-0 size-full object-cover": !!size,
          relative: !size,
          "rounded-full": !round || round == "full",
          "rounded-3xl": round == "3xl",
          "rounded-xl": round == "xl",
          "rounded-xs": round == "sm",
          "rounded-md": round == "md",
          "rounded-lg": round == "lg",
        })}
        {...imageProps}
      />
    </motion.div>
  );
}
