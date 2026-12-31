import { clsx } from "@kasuie/utils";
import type { LayoutProps } from "@/layouts/registry";
import { ProfileAvatar, Intro, Social, Sites, Skills } from "./Blocks";

export function Vertical({ content }: LayoutProps) {
  const { avatarConfig, gapSize, footers, style } = content;
  // 页脚使用绝对定位，不会自动撑开页面。分三行显示时要多留一点底部空间。
  const hasThreeFooterLines = footers > 2;
  return (
    <div
      data-layout="vertical"
      style={style}
      className={clsx(
        "relative z-[1] flex w-full flex-col items-center justify-center pb-16",
        {
          "gap-8 pt-[20vh]": gapSize === "sm",
          "gap-10 pt-[18vh]": gapSize === "md",
          "gap-12 pt-[15vh]": gapSize === "lg",
          // 大头像的涟漪可以扩散到屏幕边缘，但不能撑出横向滚动条。
          "overflow-x-clip": !avatarConfig.hidden && avatarConfig.style === "wave",
          "!pb-20": hasThreeFooterLines,
        }
      )}
    >
      <ProfileAvatar content={content} />
      <Intro content={content} />
      <Social content={content} />
      <Sites content={content} className="w-[95vw] md:w-[65vw]" />
      <Skills content={content} className="w-[95vw] md:w-[65vw]" />
    </div>
  );
}
