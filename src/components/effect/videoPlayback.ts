// 有了首帧就能显示主页，但浏览器不一定已经开始播放。播放恢复与开屏分开处理，
// 即使浏览器要求用户先操作，也不用一直等在加载页。
export function watchVideoPlayback(
  video: HTMLVideoElement,
  isOpening: () => boolean
) {
  const page = video.ownerDocument;
  const controller = new AbortController();
  const { signal } = controller;
  const once = { once: true, signal };
  const input = { capture: true, signal };
  let waitingForInput = false;
  let resumeOnShow = true;

  function stopWaitingForInput() {
    waitingForInput = false;
    page.removeEventListener("click", onInput, input);
    page.removeEventListener("keydown", onInput, input);
  }

  function onInput() {
    stopWaitingForInput();
    play();
  }

  function play() {
    if (
      signal.aborted ||
      waitingForInput ||
      page.hidden ||
      !video.isConnected ||
      !video.paused ||
      !video.muted ||
      video.error
    )
      return;

    // 播放中的视频即使暂时在缓冲也不重载，保留下载进度和播放位置。
    video.play().catch((error) => {
      if (signal.aborted || !video.paused || error?.name !== "NotAllowedError")
        return;
      // 只有自动播放被拦截时才等用户操作。播放成功或切换背景后移除监听。
      waitingForInput = true;
      page.addEventListener("click", onInput, input);
      page.addEventListener("keydown", onInput, input);
    });
  }

  function onProgress() {
    // 暂停时浏览器也会发 timeupdate，这时画面可能仍停在第一帧。
    if (video.paused || !video.currentTime || isOpening()) return;
    video.removeEventListener("pause", play);
    video.removeEventListener("canplay", play);
    video.removeEventListener("timeupdate", onProgress);
  }

  function onVisibilityChange() {
    if (page.hidden) {
      // 离开前已主动暂停的视频，切回标签页时仍保持暂停。
      resumeOnShow = !video.paused || !video.played.length;
    } else if (resumeOnShow) {
      play();
    }
  }

  // 只在起播阶段补一次意外暂停，不循环重试，也不接管独立的背景音乐。
  video.addEventListener("pause", play, once);
  video.addEventListener("timeupdate", onProgress, { signal });
  video.addEventListener("playing", stopWaitingForInput, { signal });
  video.addEventListener("canplay", play, once);
  page.addEventListener("visibilitychange", onVisibilityChange, { signal });
  page.defaultView?.addEventListener("pageshow", onVisibilityChange, { signal });
  play();
  return () => controller.abort();
}
