import type { Site, SitesConfig } from "@/config/config";
import { DotsHorizontal, ExternalLink } from "@kasuie/icon";
import { clsx } from "@kasuie/utils";
import type { CSSProperties } from "react";
import { Image } from "../ui/image/Image";

export function DefaultCard({
  data,
  outer,
  style,
  hoverScale,
  hoverBlur,
}: Pick<SitesConfig, "hoverScale" | "hoverBlur"> & {
  data: Site;
  outer: boolean;
  style?: CSSProperties;
}) {
  return (
    <div
      style={style}
      className={clsx(
        "relative flex items-center gap-3 overflow-hidden rounded-2xl text-home-ink",
        {
          "mio-glass z-[1] h-[90px] px-4 transition duration-300 hover:z-10 hover:!blur-none motion-reduce:transition-none":
            outer,
          // 点击“更多”会把鼠标交给弹框。只在普通链接上触发整组的缩放和模糊。
          "motion-safe:group-hover/links:hover:!scale-105": outer && !!data.url,
          // 触屏点击关闭后可能留下悬停状态，避免让弹框下方的卡片一直缩小。
          "[@media(hover:hover)]:motion-safe:group-has-[a:hover]/links:scale-95":
            outer && hoverScale,
          "[@media(hover:hover)]:group-has-[a:hover]/links:blur-[1px]":
            outer && hoverBlur,
          "h-full min-h-[68px] px-2 py-2.5 sm:min-h-20 sm:px-3.5 sm:py-3":
            !outer,
        }
      )}
    >
      {data.icon && (
        <div aria-hidden="true" className="shrink-0">
          <Image
            alt={data.title}
            src={data.icon}
            width={42}
            height={42}
            className="size-10 rounded-full object-cover"
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        {data.title && (
          <p className="truncate font-medium leading-snug">{data.title}</p>
        )}
        {data.desc && (
          <p
            className={clsx("mt-1 text-sm leading-5 text-home-ink/75", {
              "truncate pr-3": outer,
              "[overflow-wrap:anywhere]": !outer,
            })}
          >
            {data.desc}
          </p>
        )}
      </div>
      <span
        aria-hidden="true"
        className={clsx("shrink-0 text-home-ink/60", {
          "absolute bottom-2 right-2": outer,
        })}
      >
        {data.url ? <ExternalLink size={14} /> : <DotsHorizontal size={14} />}
      </span>
    </div>
  );
}
