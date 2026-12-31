/*
 * @Author: kasuie
 * @Date: 2024-05-20 19:57:07
 * @LastEditors: kasuie
 * @LastEditTime: 2024-05-22 11:42:24
 * @Description:
 */
import { Orbit, Paw } from "@kasuie/icon";
import type { LoaderVariant } from "../../../config/appearance";

export const Loader = ({
  className = "",
  warpClass = "",
  children,
  miao,
  variant = miao === false ? "orbit" : "cat",
  compact = false,
}: {
  className?: string;
  warpClass?: string;
  children?: React.ReactNode;
  /** 兼容旧版调用，新代码用 variant 选择动画。 */
  miao?: boolean;
  variant?: LoaderVariant;
  compact?: boolean;
}) => {
  const cat = variant !== "orbit";
  const Icon = cat ? Paw : Orbit;
  const caption = children ?? (cat ? "ᓚᘏᗢ猫猫正在努力加载..." : "正在加载...");
  const spacing = compact ? "gap-2 text-xs" : "gap-8";
  const size = compact
    ? "h-[88px] w-[132px]"
    : "h-[200px] max-h-[50svh] w-[300px]";
  return (
    <div
      data-loader={variant}
      className={`flex min-w-0 flex-col items-center justify-center text-center ${spacing} ${warpClass}`}
    >
      <div
        aria-hidden="true"
        className={`flex max-w-full justify-center ${size} ${className}`}
      >
        {/* 图标跟随容器大小，开屏和后台预览共用一套动画。 */}
        <Icon size="100%" />
      </div>
      {cat && typeof caption === "string" ? (
        <p data-glitch={caption} className="mio-glitch">
          {caption}
        </p>
      ) : (
        <span>{caption}</span>
      )}
    </div>
  );
};
