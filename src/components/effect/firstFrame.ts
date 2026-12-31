export type BackgroundMedia = string | HTMLVideoElement | null;

export function getVideoSource(video: HTMLVideoElement) {
  return Array.from(video.querySelectorAll("source")).find(
    (source) => window.matchMedia(source.media).matches
  );
}

function decodeImage(src?: string) {
  if (!src) return;
  const image = new Image();
  image.src = src;
  // 图片下载完还需要解码。坏链接直接跳过，避免一直停在加载页。
  return image.decode().then(
    () => true,
    () => false
  );
}

function waitForVideo(video: HTMLVideoElement, signal: AbortSignal) {
  // 浏览器可能在 React 接管之前就拿到了首帧，或已尝试完所有视频源。
  // 新建的播放器选源前也会短暂报告 NETWORK_NO_SOURCE，此时 currentSrc 还是空的。
  if (
    video.readyState >= video.HAVE_CURRENT_DATA ||
    video.error ||
    (video.currentSrc && video.networkState === video.NETWORK_NO_SOURCE)
  ) {
    return video.readyState >= video.HAVE_CURRENT_DATA;
  }

  return new Promise<boolean>((resolve) => {
    const done = (event: Event) => resolve(event.type !== "error");
    video.addEventListener("loadeddata", done, { signal });
    video.addEventListener("playing", done, { signal });
    video.addEventListener("error", done, { signal });
    // <source> 的错误不会冒泡。只监听当前屏幕的源，另一端被跳过也可能报错。
    getVideoSource(video)?.addEventListener("error", done, { signal });
  });
}

// 背景和头像并行准备。切换屏幕或离开首页后，旧资源完成也不能再触发入场。
export function waitForFirstFrame(
  media: BackgroundMedia,
  avatar: string | undefined,
  onReady?: () => void,
  onBackground?: (visible: boolean) => void
) {
  const controller = new AbortController();
  const { signal } = controller;
  const background =
    typeof media === "string"
      ? decodeImage(media)
      : media && waitForVideo(media, signal);
  // 背景可见时就可以切换字色，不必等头像。即使开屏已超时，也能跟上迟到的图片。
  if (onBackground) {
    Promise.resolve(background).then((visible) => {
      if (!signal.aborted) onBackground(!!visible);
    });
  }
  if (onReady) {
    Promise.all([background, decodeImage(avatar)]).then(() => {
      if (!signal.aborted) onReady();
    });
  }
  return () => controller.abort();
}
