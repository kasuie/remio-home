import { clsx } from "@kasuie/utils";
import { DoubleArrow } from "@kasuie/icon";
import type { LayoutProps } from "@/layouts/registry";
import {
  ProfileAvatar,
  Intro,
  Social,
  Sites,
  Skills,
  hasDetails,
} from "./Blocks";

export function Horizontal({ content }: LayoutProps) {
  const { gapSize, avatarConfig, subTitleConfig, style } = content;
  // 头像可以跟着简介排版，也可以独占右栏。只在选中的位置渲染一次。
  const right = avatarConfig.aloneRight;
  // 第二屏和向下箭头共用这个判断。站点和技能都隐藏或为空时，首页只占一屏。
  const showDetails = hasDetails(content);
  // 逐字出现时，按简介长度估算社交图标开始动画的时间，gapDelay 的单位是秒。
  const introLength =
    (subTitleConfig.content?.length ?? 0) + (subTitleConfig.desc?.length ?? 0);
  return (
    <div
      data-layout="horizontal"
      style={style}
      className={clsx(
        "relative z-[1] mx-auto flex min-h-screen w-11/12 flex-wrap items-center justify-between pb-10 md:w-[68vw]",
        {
          "gap-[30px]": gapSize === "md",
          "gap-8": gapSize === "sm",
          "gap-12": gapSize === "lg",
        }
      )}
    >
      <div className="relative flex min-h-screen w-full flex-col-reverse flex-wrap items-center justify-center gap-10 md:flex-row md:justify-between md:gap-20">
        <div
          className={clsx(
            "flex flex-col items-start gap-8 md:flex-1 [@media(max-width:768px)]:items-center [@media(max-width:768px)]:text-center",
            {
              "md:gap-20": !avatarConfig.hidden && right,
              "md:gap-6": !avatarConfig.hidden && !right,
            }
          )}
        >
          {!right && <ProfileAvatar content={content} horizontal />}
          <Intro content={content} allowDescription />
          <Social
            content={content}
            delay={introLength * (subTitleConfig.gapDelay ?? 0.05)}
            className={!avatarConfig.hidden && !right ? "pt-12" : ""}
          />
        </div>
        {right && <ProfileAvatar content={content} horizontal />}
        {showDetails && (
          <p className="absolute bottom-6 left-0 right-0 z-10 flex animate-bounce justify-center text-home-ink">
            <DoubleArrow className="rotate-90" />
          </p>
        )}
      </div>
      {showDetails && (
        <div className="flex min-h-[calc(100vh-2.5rem)] w-full flex-col items-center justify-center gap-16">
          <Sites content={content} className="w-[95vw] md:w-[65vw]" />
          <Skills content={content} className="w-[95vw] md:w-[65vw]" />
        </div>
      )}
    </div>
  );
}
