/*
 * @Author: kasuie
 * @Date: 2024-05-26 16:56:52
 * @LastEditors: kasuie
 * @LastEditTime: 2024-10-22 22:03:02
 * @Description:
 */
"use client";
import type { BgConfig } from "@/config/config";
import { clsx } from "@kasuie/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type RefObject,
} from "react";
import { variants } from "../../lib/motion";
import { Controller } from "../controller/Controller";
import { getVideoSource, waitForFirstFrame } from "./firstFrame";
import { watchVideoPlayback } from "./videoPlayback";

// 断点与 Tailwind 的 md 一致，缩放页面时也不会遗漏小数宽度。
const desktopQuery = "(min-width: 48rem)";
const mobileQuery = "(width < 48rem)";
const isVideo = (src: string) =>
  /\.(mp4|webm|ogg|mov|avi|flv|mkv)$/i.test(src.split(/[?#]/, 1)[0]);

const animations = [
  "animate-[mio-bg-top_6s_linear_reverse_infinite]",
  "animate-[mio-bg-bottom_6s_linear_reverse_infinite]",
  "animate-[mio-bg-right_6s_linear_reverse_infinite]",
  "animate-[mio-bg-left_6s_linear_reverse_infinite]",
];

export function MainEffect({
  bgArr,
  mbgArr,
  bgStyle,
  blur,
  audio,
  carousel = true,
  carouselGap = 5,
  transitionTime = 0.7,
  transitionStyle = "default",
  autoAnimate,
  theme,
  motions = {},
  loading = false,
  overlayRef,
  lightBackground = false,
  avatar,
  onReady,
}: BgConfig & {
  bgArr: string[];
  mbgArr: string[];
  theme?: string;
  motions?: object;
  // 只有首页需要等待背景和头像。配置页始终可以直接操作。
  loading?: boolean;
  overlayRef?: RefObject<HTMLElement | null>;
  lightBackground?: boolean;
  avatar?: string;
  onReady?: () => void;
}) {
  const [visibleSrc, setVisibleSrc] = useState<string>();
  const [desktop, setDesktop] = useState<boolean | null>(null);
  const [viewportKey, setViewportKey] = useState(0);
  // null 表示首次展示，轮播回到第 0 项时仍保留用户配置的过渡动画。
  const [index, setIndex] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const query = window.matchMedia(desktopQuery);
    const selectViewport = (event?: MediaQueryListEvent) => {
      setDesktop(query.matches);
      setIndex(null);
      // video 不会随窗口大小自动重选源。跨过断点时才重建播放器。
      if (event) {
        setViewportKey((key) => key + 1);
        return;
      }
      // 脚本还没加载完时也可能横竖屏切换。原播放器选对了源就保留下载进度。
      const player = videoRef.current;
      const source = player && getVideoSource(player);
      if (source && source.src !== player.currentSrc) setViewportKey(1);
    };
    selectViewport();
    query.addEventListener("change", selectViewport);
    return () => query.removeEventListener("change", selectViewport);
  }, []);

  // 同一时刻只有当前视口的列表参与轮播，切换设备时从首项开始。
  const slides = desktop ? bgArr : mbgArr;
  const count = desktop === null ? 0 : slides.length;
  const current = carousel && index !== null && index < count ? index : 0;
  const sources = [
    {
      src: bgArr[current],
      media: desktopQuery,
      visible: desktop !== false,
      css: "hidden md:block",
    },
    {
      src: mbgArr[current],
      media: mobileQuery,
      visible: desktop !== true,
      css: "md:hidden",
    },
  ].filter(({ src }) => src);
  const videos = sources.filter(({ src }) => isVideo(src));
  const images = sources.filter(({ src, visible }) => visible && !isVideo(src));
  const video = videos.find(({ visible }) => visible)?.src;
  const videoKey =
    video && JSON.stringify([viewportKey, ...videos.map(({ src }) => src)]);
  const src = slides[current];
  const solid = !src || (lightBackground && visibleSrc !== src);
  // 只有浅底需要在背景可见后把黑字改为白字。深底在开屏结束后无需再检测轮播图片。
  const trackMedia = loading || lightBackground;
  const observeMedia = useEffectEvent((url: string | undefined) =>
    waitForFirstFrame(
      url && isVideo(url) ? videoRef.current : url || null,
      avatar,
      loading ? onReady : undefined,
      lightBackground
        ? (visible) => setVisibleSrc(visible ? url : undefined)
        : undefined
    )
  );

  useEffect(() => {
    if (!trackMedia || desktop === null) return;
    // 切换设备或轮播时，旧资源的加载结果不再影响当前画面。
    return observeMedia(src);
  }, [trackMedia, desktop, src, viewportKey]);

  // 只管理当前屏幕实际显示的播放器，开屏结束或开关声音时不打断播放。
  useEffect(() => {
    if (desktop === null || !videoKey || !videoRef.current) return;
    return watchVideoPlayback(videoRef.current, () => !!overlayRef?.current);
  }, [desktop, videoKey, overlayRef]);

  useEffect(() => {
    if (loading || !carousel || count < 2) return;
    const timer = window.setInterval(
      () => {
        setIndex((prev) => ((prev ?? 0) + 1) % count);
      },
      Math.max(carouselGap || 5, 3) * 1000
    );
    return () => window.clearInterval(timer);
  }, [loading, carousel, carouselGap, count, desktop]);

  useEffect(() => {
    if (loading || !bgStyle) return;
    // 旧版工具包不返回实例。新版可以在换图或离开页面时一并释放画布和动画帧。
    let active = true;
    let animation: { destroy(): void } | void;
    import("@kasuie/utils/dist/index.mjs")
      .then(({ aSakura }) => {
        if (active && !document.getElementById("remio_sakura")) {
          animation = aSakura(bgStyle);
        }
      })
      .catch(() => console.warn("飘落特效加载失败"));
    return () => {
      active = false;
      animation?.destroy();
    };
  }, [loading, bgStyle]);

  // 仅在音源变化时尝试自动播放，避免轮播或重新渲染打断手动暂停。
  useEffect(() => {
    const player = audioRef.current;
    if (!player) return;
    player.play().catch(() => {
      if (audioRef.current === player && player.paused) setMuted(true);
    });
  }, [audio]);

  // 以实际播放状态为准。浏览器可能阻止自动播放，仍需保留手动重试入口。
  const syncMuted = () => {
    const player = audioRef.current || videoRef.current;
    setMuted(
      !player || player.muted || player.paused || player.ended || !!player.error
    );
  };

  useEffect(syncMuted, [audio, video, viewportKey]);

  const handleMuteUnmute = (mute: boolean) => {
    const player = audioRef.current || videoRef.current;
    if (!player) return;
    if (audioRef.current && mute) return player.pause();
    player.muted = mute;
    if (!mute && player.paused) player.play().catch(syncMuted);
  };

  const className = clsx(
    "fixed brightness-50 dark:brightness-[.25] h-full w-full top-0 left-0 bg-cover bg-fixed bg-center bg-no-repeat",
    {
      "blur-none": blur === "none",
      // Tailwind 4 把原先的 4px 模糊改名为 xs，旧配置仍用 sm。
      "blur-xs": blur === "sm",
      "blur-md": blur === "md",
      "blur-lg": blur === "lg",
    }
  );
  const variant = variants[transitionStyle] ?? variants.default;
  const transition = { duration: transitionTime, ease: "easeInOut" } as const;

  return (
    <section
      className="z-0"
      data-solid={desktop !== null && solid ? "" : undefined}
    >
      {/* 图片、视频和轮播过渡共用与开屏相同的底色。 */}
      <div
        aria-hidden="true"
        className="mio-backdrop pointer-events-none fixed inset-0 overflow-hidden"
      >
        <AnimatePresence initial={false}>
          {images.map(({ src, media, css }) => (
            <motion.div
              key={media + src}
              className={clsx(
                className,
                css,
                !loading && autoAnimate && animations[current % 4]
              )}
              style={{ backgroundImage: `url("${src}")` }}
              {...(autoAnimate ? {} : variant)}
              transition={transition}
            />
          ))}
        </AnimatePresence>
        {/* 让浏览器直接按 media 选源，手机不用下载桌面视频。首屏跳过淡入动画。 */}
        {video && (
          <motion.video
            key={videoKey}
            ref={videoRef}
            className={clsx(
              className,
              "object-cover",
              videos.length === 1 && videos[0].css
            )}
            preload="auto"
            loop
            muted
            playsInline
            autoPlay
            onPlaying={syncMuted}
            onPause={syncMuted}
            onVolumeChange={syncMuted}
            onError={syncMuted}
            initial={index === null ? false : variant.initial}
            animate={variant.animate}
            transition={transition}
          >
            {videos.map(({ src, media }) => (
              <source key={media} media={media} src={src} onError={syncMuted} />
            ))}
          </motion.video>
        )}
      </div>
      {audio && (
        <audio
          key={"audio-" + audio}
          ref={audioRef}
          src={audio}
          onPlaying={syncMuted}
          onPause={syncMuted}
          onEnded={syncMuted}
          onError={syncMuted}
        />
      )}
      {!loading && (
        <Controller
          theme={theme}
          hasMedia={!!audio || (desktop !== null && !!video)}
          motions={motions}
          muted={muted}
          handleMuteUnmute={handleMuteUnmute}
        />
      )}
    </section>
  );
}
