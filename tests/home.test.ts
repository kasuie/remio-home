import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Orbit } from "@kasuie/icon";
import { MainEffect } from "../src/components/effect/MainEffect";
import { Controller } from "../src/components/controller/Controller";
import { DefaultCard } from "../src/components/cards/DefaultCard";
import { Modal } from "../src/components/ui/modal/Modal";
import { SocialIcons } from "../src/components/social-icons/SocialIcons";
import { waitForFirstFrame } from "../src/components/effect/firstFrame";
import { watchVideoPlayback } from "../src/components/effect/videoPlayback";
import { HomeScreen } from "../src/components/layout/HomeScreen";
import { Avatar } from "../src/components/ui/image/Avatar";
import { Loader } from "../src/components/ui/loader/Loader";
import { LoaderOverlay } from "../src/components/ui/loader/LoaderOverlay";
import {
  mkdtemp,
  readFile,
  readdir,
  rmdir,
  unlink,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  getAppearance,
  getForcedTheme,
  loaderOptions,
  loaderTransitionOptions,
} from "../src/config/appearance";
import type { AppConfig } from "../src/config/config";
import { configError } from "../src/config/validate";
import { defaultAppConfig } from "../src/config/defaults";
import { getLayoutContent, backgroundProps } from "../src/layouts/content";
import { layoutDefinitions, layouts } from "../src/layouts/registry";
import { AppRules, getSelectionKey } from "../src/lib/rules";
import { doorMotion, getMotion, warpMotion } from "../src/lib/motion";
import {
  patchLayoutOptions,
  resolveOptions,
  selectLayout,
} from "../src/layouts/options";

const minimal = { name: "My home", links: [], sites: [] };
// 只在测试中模拟自定义布局，内置布局无需为了测试添加专属设置。
const sampleConfig = { style: "sample", options: { sample: { fontSize: 18 } } };
const sampleStyle = {
  loader: "orbit",
  loaderTransition: "doors",
  homeReveal: "blurZoom",
  backgroundColor: "#abc",
  theme: "dark",
} as const;

test("新站点和缺省样式使用黑底白字的猫猫，开屏结束后直接显示主页", () => {
  const expected = {
    loader: "cat",
    loaderTransition: "none",
    homeReveal: "none",
    backgroundColor: "#000000",
    color: "#ffffff",
  };
  assert.deepEqual(getAppearance(), expected);
  assert.deepEqual(getAppearance({}), expected);
  assert.deepEqual(getAppearance(defaultAppConfig.globalStyle), expected);
});

test("固定主题由站点指定，只有允许访客切换时才读取个人偏好", () => {
  assert.equal(getForcedTheme(), "light");
  assert.equal(getForcedTheme("unknown"), "light");
  assert.equal(getForcedTheme("light"), "light");
  assert.equal(getForcedTheme("dark"), "dark");
  assert.equal(getForcedTheme("switcher"), undefined);
});

test("只有访客可切换的主页才挂载主题开关，后台的媒体控件不会挂载它", () => {
  const render = (theme?: string, hasMedia = false) =>
    renderToStaticMarkup(createElement(Controller, { theme, hasMedia }));
  const home = render("switcher");
  assert.match(home, /<button[^>]*aria-expanded="false"/);
  assert.match(home, /role="switch" aria-label="深色模式"/);
  for (const mode of [undefined, "light", "dark"]) {
    assert.equal(render(mode), "");
    assert.doesNotMatch(render(mode, true), /深色模式/);
  }
});

test("开屏颜色支持三位和六位色值，根据底色亮度选择文字颜色", () => {
  assert.deepEqual(getAppearance(sampleStyle), {
    loader: "orbit",
    loaderTransition: "doors",
    homeReveal: "blurZoom",
    backgroundColor: "#aabbcc",
    color: "#000000",
  });
  assert.equal(sampleStyle.backgroundColor, "#abc");
  assert.equal(getAppearance({ backgroundColor: "#00FF00" }).color, "#000000");
  assert.equal(getAppearance({ backgroundColor: "#0000FF" }).color, "#ffffff");
});

test("读取旧配置只回退无效样式，保留其余有效设置", () => {
  const oldLoader = { loader: "legacy", backgroundColor: "#fff" };
  const oldColor = { loader: "orbit", backgroundColor: "invalid" };
  for (const globalStyle of [oldLoader, oldColor]) {
    assert.equal(configError({ ...minimal, globalStyle }), undefined);
  }
  assert.deepEqual(getAppearance(oldLoader), {
    loader: "cat",
    loaderTransition: "none",
    homeReveal: "none",
    backgroundColor: "#ffffff",
    color: "#000000",
  });
  assert.deepEqual(getAppearance(oldColor), {
    loader: "orbit",
    loaderTransition: "none",
    homeReveal: "none",
    backgroundColor: "#000000",
    color: "#ffffff",
  });
});

test("穿梭只能作为开屏过渡，误填为加载动画时读取回退到猫猫且不能保存", () => {
  const invalid = { loader: "warp" };
  assert.equal(getAppearance(invalid).loader, "cat");
  assert.ok(
    configError({ ...minimal, globalStyle: invalid }, true)?.includes(
      "globalStyle.loader"
    )
  );
  const globalStyle = { loaderTransition: "warp" };
  assert.equal(configError({ ...minimal, globalStyle }, true), undefined);
  assert.equal(getAppearance(globalStyle).loaderTransition, "warp");
});

test("开屏过渡独立于加载动画，读取未知过渡时只回退到无过渡", () => {
  for (const { value: loader } of loaderOptions) {
    const style = { loader, backgroundColor: "#abc" };
    const legacy = { ...style, loaderTransition: "unknown" };
    assert.equal(getAppearance(style).loader, loader);
    assert.equal(configError({ ...minimal, globalStyle: legacy }), undefined);
    assert.deepEqual(getAppearance(legacy), getAppearance(style));
    assert.equal(getAppearance(style).loaderTransition, "none");
    for (const { value: loaderTransition } of loaderTransitionOptions) {
      const globalStyle = { ...style, loaderTransition };
      assert.equal(configError({ ...minimal, globalStyle }, true), undefined);
      assert.deepEqual(getAppearance(globalStyle), {
        ...getAppearance(style),
        loaderTransition,
      });
    }
  }
});

test("旧版双开门默认不加主页入场效果，切换开屏和过渡时保留已选效果", () => {
  const legacy = { ...sampleStyle, homeReveal: "unknown" };
  assert.equal(configError({ ...minimal, globalStyle: legacy }), undefined);
  assert.deepEqual(getAppearance(legacy), {
    ...getAppearance(sampleStyle),
    homeReveal: "none",
  });
  for (const { value: loader } of loaderOptions) {
    for (const { value: loaderTransition } of loaderTransitionOptions) {
      const style = { loader, loaderTransition };
      assert.equal(getAppearance(style).homeReveal, "none");
      for (const homeReveal of ["none", "blur", "zoom", "blurZoom"]) {
        const globalStyle = { ...style, homeReveal };
        assert.equal(configError({ ...minimal, globalStyle }, true), undefined);
        assert.deepEqual(getAppearance(globalStyle), {
          ...getAppearance(style),
          homeReveal,
        });
      }
    }
  }
});

test("保存和导入允许省略开屏设置，拒绝不支持的动画、过渡、入场效果和非法颜色", () => {
  const check = (globalStyle: unknown) =>
    configError({ ...minimal, globalStyle }, true);
  assert.equal(configError(minimal, true), undefined);
  assert.equal(check({ theme: "dark" }), undefined);
  assert.equal(check({ loader: "cat", backgroundColor: "#ABC123" }), undefined);
  assert.equal(check(sampleStyle), undefined);
  for (const loader of ["other", true, 1]) {
    assert.ok(check({ loader })?.includes("globalStyle.loader"));
  }
  for (const loaderTransition of ["other", "", true, 1, null]) {
    assert.ok(
      check({ loaderTransition })?.includes("globalStyle.loaderTransition")
    );
  }
  for (const homeReveal of ["other", "", true, 1, null, [], {}]) {
    assert.ok(check({ homeReveal })?.includes("globalStyle.homeReveal"));
  }
  for (const backgroundColor of ["fff", "#1234", "#abcdeg", "#ffffffff", 0]) {
    assert.ok(
      check({ backgroundColor })?.includes("globalStyle.backgroundColor")
    );
  }
});

test("旧版动画开关映射到对应下拉项，数值 0 保留原值", () => {
  for (const [field, off] of [
    ["subTitleConfig", "none"],
    ["socialConfig", "default"],
  ]) {
    const group = AppRules.find((item) => item.field === field);
    const rule = group?.rules.find((item) => item.field === "loading");
    assert.ok(rule);
    assert.equal(getSelectionKey(rule, false), off);
    assert.equal(getSelectionKey(rule, true), "wave");
    assert.equal(getSelectionKey(rule, "wave"), "wave");
  }
  assert.equal(getSelectionKey({ field: "level", default: 1 }, 0), "0");
  const original = {
    ...minimal,
    subTitleConfig: { loading: true },
    socialConfig: { loading: true },
  };
  const content = getLayoutContent(original);
  assert.equal(content.subTitleConfig.loading, "wave");
  assert.equal(content.socialConfig.loading, "wave");
  assert.equal(original.socialConfig.loading, true);
});

test("默认卡片保留主题色，不透明卡片使用深色底以衬托白字", () => {
  assert.match(
    getLayoutContent(minimal).cardStyle.backgroundColor,
    /var[(]--mio-main[)]/
  );
  const opaque = getLayoutContent({ ...minimal, bgConfig: { cardOpacity: 1 } });
  assert.equal(opaque.cardStyle.backgroundColor, "rgba(15, 23, 42, 1)");
  assert.equal(opaque.cardStyle["--mio-home-ink"], "#fff");
});

test("布局 ID 唯一，后台选项和首页一致，旧配置与未知布局回退到竖版", () => {
  const ids = layouts.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(
    layoutDefinitions.map((item) => item.id),
    ids
  );
  assert.ok(layoutDefinitions.every((item) => !("load" in item)));
  for (const id of [undefined, "", "uninstalled"]) {
    assert.equal(selectLayout(layouts, id).id, "vertical");
  }
  assert.equal(selectLayout(layouts, "horizontal").id, "horizontal");
  assert.deepEqual(getLayoutContent(minimal).subTitleConfig, {});
});

test("切换布局保留原选项，字号恢复为数字，非法值只在展示时回退", () => {
  const sample = {
    id: "sample",
    label: "测试布局",
    fields: [
      {
        field: "fontSize",
        label: "字号",
        default: 16,
        choices: [16, 18].map((value) => ({ label: String(value), value })),
      },
    ],
  };
  const original = {
    style: sample.id,
    istTransition: false,
    options: {
      horizontal: { custom: true },
      sample: { fontSize: 99, extra: 1 },
    },
  };
  assert.deepEqual(resolveOptions(sample, original), { fontSize: 16 });
  const next = patchLayoutOptions(original, sample, { fontSize: "18" });
  assert.deepEqual(next.options, {
    horizontal: { custom: true },
    sample: { fontSize: 18, extra: 1 },
  });
  assert.equal(next.istTransition, false);
  assert.equal(original.options.sample.fontSize, 99);
});

test("单图、多图及显式关闭动画不会被默认值覆盖", () => {
  const config = {
    ...minimal,
    layoutConfig: { istTransition: false },
    bgConfig: {
      bg: ["a", "b"],
      mbg: "c",
      cardOpacity: 0,
      carousel: false,
      carouselGap: 9,
      transitionTime: 2,
      transitionStyle: "toLeft" as const,
      autoAnimate: true,
    },
  };
  assert.deepEqual(backgroundProps(config), {
    bgArr: ["a", "b"],
    mbgArr: ["c"],
    blur: "sm",
    carousel: false,
    carouselGap: 9,
    transitionTime: 2,
    transitionStyle: "toLeft",
    autoAnimate: true,
  });
  assert.equal(getLayoutContent(config).cardOpacity, 0);
  assert.equal(getLayoutContent(config).istTransition, false);
  assert.equal(
    getLayoutContent({ ...minimal, bgConfig: { cardOpacity: 0.65 } })
      .cardOpacity,
    0.65
  );
});

// 直接检查发给浏览器的 HTML，防止视频又要等页面脚本执行后才开始下载。
function renderBackground(bg: string | string[], mbg: string | string[]) {
  const props = backgroundProps({ ...minimal, bgConfig: { bg, mbg } });
  return renderToStaticMarkup(createElement(MainEffect, props));
}

test("首屏直接提供配置的视频和手机图片，不提前请求后续轮播项", () => {
  const html = renderBackground(
    ["/summer.MP4?version=2#t=1", "/autumn.mp4"],
    "/phone.webp"
  );
  assert.match(html, /<video[^>]*preload="auto"/);
  assert.doesNotMatch(html, /<video[^>]*(?: src=|opacity:0)/);
  const source = html.match(/<source[^>]*>/)?.[0];
  assert.ok(source?.includes('media="(min-width: 48rem)"'));
  assert.ok(source?.includes('src="/summer.MP4?version=2#t=1"'));
  assert.match(html, /md:hidden[^>]*background-image:[^>]*phone[.]webp/);
  assert.ok(!html.includes("autumn.mp4"));
});

test("两端的视频共用一个播放器，纯图片首页不生成视频节点", () => {
  const html = renderBackground("/wide.webm", "/tall.mp4");
  assert.equal(html.match(/<video/g)?.length, 1);
  const sources = html.match(/<source[^>]*>/g) ?? [];
  assert.equal(sources.length, 2);
  const wide = sources.find((src) => src.includes("/wide.webm"));
  const tall = sources.find((src) => src.includes("/tall.mp4"));
  assert.ok(wide?.includes('media="(min-width: 48rem)"'));
  assert.ok(tall?.includes('media="(width &lt; 48rem)"'));
  const images = renderBackground("/wide.webp", "/small.jpg");
  assert.doesNotMatch(images, /<video/);
  assert.match(images, /hidden md:block[^>]*background-image:[^>]*wide[.]webp/);
  assert.match(images, /md:hidden[^>]*background-image:[^>]*small[.]jpg/);
});

test("仅手机使用视频时桌面保留图片，背景列表为空时使用配置的底色", () => {
  const html = renderBackground("/desktop.jpg", ["/phone.mp4", "/next.jpg"]);
  assert.match(html, /<video[^>]*md:hidden/);
  assert.match(html, /<source[^>]*phone[.]mp4/);
  assert.match(html, /hidden md:block[^>]*background-image:[^>]*desktop[.]jpg/);
  assert.ok(!html.includes("next.jpg"));

  const empty = renderBackground([], []);
  assert.doesNotMatch(empty, /<video|background-image/);
  assert.match(empty, /class="[^"]*mio-backdrop/);
});

test("后台清空桌面和手机背景后保留空列表，避免重新加载示例图片", () => {
  const rules = AppRules.find((item) => item.field === "bgConfig")?.rules;
  for (const field of ["bg", "mbg"] as const) {
    const transform = rules?.find((item) => item.field === field)?.transform;
    assert.ok(transform);
    const cleared = transform("");
    assert.deepEqual(cleared, []);
    assert.deepEqual(transform("   "), []);
    assert.deepEqual(transform("/a.jpg;/b.mp4"), ["/a.jpg", "/b.mp4"]);
    assert.equal(transform(cleared, true), "");
    const props = backgroundProps({
      ...minimal,
      bgConfig: { [field]: cleared },
    });
    assert.deepEqual(field === "bg" ? props.bgArr : props.mbgArr, []);
  }
});

test("主页头像按配置预留正方形，横竖图都等比裁剪，手机横版保留宽度限制", () => {
  for (const layoutStyle of ["vertical", "horizontal"]) {
    const html = renderToStaticMarkup(
      createElement(Avatar, {
        src: "/portrait.jpg",
        alt: "头像",
        size: 180,
        layoutStyle,
      })
    );
    const frame = html.match(/<div[^>]*>/)?.[0] ?? "";
    const image = html.match(/<img[^>]*>/)?.[0] ?? "";
    assert.match(frame, /width:180px/);
    assert.match(frame, /aspect-square/);
    assert.match(frame, /max-w-full/);
    assert.equal(frame.includes("max-md:max-w-32"), layoutStyle === "horizontal");
    assert.match(image, /size-full/);
    assert.match(image, /object-cover/);
    assert.match(image, /rounded-full/);
  }
});

test("单独指定宽高的图标保留自己的尺寸", () => {
  const html = renderToStaticMarkup(
    createElement(Avatar, { src: "/icon.png", alt: "图标", width: 30, height: 24 })
  );
  assert.match(html, /<img[^>]*width="30"[^>]*height="24"/);
  assert.doesNotMatch(html, /aspect-square|size-full|object-cover/);
});

test("头像涟漪从容器四边定位，不受手机端文字居中影响", () => {
  const render = (
    animateStyle: string,
    size = 100,
    layoutStyle = "vertical",
    aloneRight = false
  ) =>
    renderToStaticMarkup(
      createElement(Avatar, {
        src: "/avatar.webp",
        alt: "头像",
        layoutStyle,
        aloneRight,
        size,
        animateStyle,
      })
    );
  const horizontal = render("wave", 100, "horizontal");
  assert.match(horizontal, /mio-avatar-wave/);
  const rings = horizontal.match(/<span[^>]*mio-ping[^>]*>/g) ?? [];
  assert.equal(rings.length, 3);
  for (const ring of rings) {
    assert.match(ring, /absolute/);
    assert.match(ring, /inset-0/);
    assert.match(ring, /pointer-events-none/);
    assert.match(ring, /motion-reduce:hidden/);
    assert.match(ring, /aria-hidden="true"/);
  }
  const spread = (html: string, size: number) => {
    const scale = Number(html.match(/--wave-scale:([0-9.]+)/)?.[1]);
    return Math.round(((scale - 1) * size) / 2);
  };
  // 同列时外圈停在简介前，独占右栏时仍有完整的扩散空间。
  assert.equal(spread(horizontal, 100), 24);
  assert.equal(spread(render("wave", 150, "horizontal", true), 150), 42);
  assert.equal(spread(render("wave", 100), 100), 28);
  for (const size of [150, 300, 600]) {
    assert.equal(spread(render("wave", size), size), 42);
  }
  assert.doesNotMatch(render("none"), /mio-ping|mio-avatar-wave/);
  assert.doesNotMatch(render("glint"), /mio-ping|mio-avatar-wave/);
});

function renderHome(style?: AppConfig["globalStyle"]) {
  const { loader, loaderTransition, homeReveal } = getAppearance(style);
  const props = {
    background: { bgArr: ["/wide.mp4"], mbgArr: ["/phone.webp"] },
    loader: createElement(Loader, { variant: loader }),
    loaderTransition,
    homeReveal,
    children: createElement("article", null, "我的主页"),
  };
  return renderToStaticMarkup(createElement(HomeScreen, props));
}

test("首页默认显示猫猫，服务端仍输出背景和隐藏的正文", () => {
  const html = renderHome();
  assert.match(html, /<video[^>]*preload="auto"/);
  assert.match(
    html,
    /role="status"[^>]*mio-backdrop.*id="bongo-cat".*猫猫正在努力加载/
  );
  assert.doesNotMatch(html, /data-loader="orbit"/);
  assert.doesNotMatch(html, /data-transition="doors"/);
  assert.match(html, /<div hidden="">.*<article>我的主页<\/article>/);
  assert.doesNotMatch(
    renderBackground("/wide.mp4", "/phone.webp"),
    /role="status"/
  );
});

test("等待主页就绪时，每种过渡都保留所选动画，只渲染一份加载提示和正文", () => {
  for (const { value: loader } of loaderOptions) {
    for (const { value: loaderTransition } of loaderTransitionOptions) {
      const html = renderHome({ loader, loaderTransition });
      assert.doesNotMatch(html, /data-warp-ready|data-home-reveal/);
      assert.equal(
        html.match(/data-transition="([^"]+)"/)?.[1] ?? "none",
        loaderTransition
      );
      assert.deepEqual(html.match(/data-loader="[^"]*"/g), [
        'data-loader="' + loader + '"',
      ]);
      assert.equal(html.match(/role="status"/g)?.length, 1);
      assert.equal(html.match(/<article>/g)?.length, 1);
      assert.match(html, /<div hidden="">.*<article>我的主页/);
    }
  }
});

test("首页和预览就绪后移除加载图案，只有双开门使用主页入场效果", () => {
  assert.doesNotMatch(renderHome(sampleStyle), /data-home-reveal/);
  for (const preview of [true, false]) {
    for (const { value: transition } of loaderTransitionOptions) {
      const props = {
        ready: true,
        preview,
        transition,
        homeReveal: "blurZoom",
        loader: createElement(Loader, { variant: "orbit", compact: preview }),
        children: "我的主页",
      } as const;
      const html = renderToStaticMarkup(createElement(LoaderOverlay, props));
      assert.doesNotMatch(html, /data-loader=|正在加载/);
      assert.match(html, /我的主页/);
      assert.equal(html.includes("data-warp-ready"), transition === "warp");
      if (transition === "warp") {
        assert.ok(html.includes("--mio-warp-duration:" + warpMotion.duration + "s"));
      }
      if (transition !== "doors") {
        assert.doesNotMatch(html, /data-home-reveal|--mio-reveal/);
        continue;
      }
      const { delay, duration } = doorMotion.slide;
      assert.match(html, /data-home-reveal="blurZoom"/);
      assert.ok(html.includes("--mio-reveal-delay:" + delay + "s"));
      assert.ok(html.includes("--mio-reveal-duration:" + duration + "s"));
    }
  }
});

test("穿梭时加载图案先淡出，底色褪去前各区块已开始入场", () => {
  const { entranceGap, istTransition } = getLayoutContent({
    ...minimal,
    globalStyle: { loaderTransition: "warp" },
  });
  const last = getMotion(entranceGap, 4, 0.2, istTransition);
  const { backdrop, duration, fade } = warpMotion;
  const cleared = backdrop.delay + backdrop.duration;
  assert.ok(last.transition && last.transition.delay < cleared);
  assert.ok(fade.duration < cleared && cleared < duration);
});

test("双开门前各区块已开始入场，加载图案在门板移动期间淡完", () => {
  const config = { ...minimal, globalStyle: sampleStyle };
  const { entranceGap, istTransition } = getLayoutContent(config);
  // 技能和页脚是最后一批开始入场的区块。
  const last = getMotion(entranceGap, 4, 0.2, istTransition);
  const { slide, fade } = doorMotion;
  assert.ok(last.transition && last.transition.delay < slide.delay);
  assert.ok(fade.duration > slide.delay);
  assert.ok(fade.duration < slide.delay + slide.duration);
  assert.equal(getLayoutContent(minimal).entranceGap, 0.1);

  const disabled = getLayoutContent({
    ...config,
    layoutConfig: { istTransition: false },
  });
  assert.deepEqual(getMotion(entranceGap, 4, 0.2, disabled.istTransition), {});
});

test("选择星轨时首屏直接输出星轨动画，旧版猫猫调用仍支持自定义文案", () => {
  const html = renderHome(sampleStyle);
  assert.match(html, /role="status".*data-loader="orbit".*正在加载/);
  const orbit = renderToStaticMarkup(createElement(Orbit, { size: "100%" }));
  assert.ok(html.includes(orbit));
  assert.doesNotMatch(html, /bongo-cat|猫猫/);
  const legacy = renderToStaticMarkup(
    createElement(Loader, { miao: true }, "请稍候")
  );
  assert.match(legacy, /id="bongo-cat".*请稍候/);
});

test("后台紧凑预览和旧版 miao=false 都使用图标包的星轨", () => {
  const orbit = renderToStaticMarkup(createElement(Orbit, { size: "100%" }));
  const preview = renderToStaticMarkup(
    createElement(Loader, { variant: "orbit", compact: true })
  );
  const legacy = renderToStaticMarkup(createElement(Loader, { miao: false }));
  assert.ok(preview.includes(orbit));
  assert.ok(legacy.includes(orbit));
});

function mockVideo(readyState = 0, currentSrc = "") {
  return Object.assign(new EventTarget(), {
    readyState,
    currentSrc,
    HAVE_CURRENT_DATA: 2,
    networkState: 3,
    NETWORK_NO_SOURCE: 3,
    querySelectorAll: () => [],
  }) as unknown as HTMLVideoElement;
}

function playbackFixture() {
  const page = Object.assign(new EventTarget(), {
    hidden: false,
    defaultView: new EventTarget(),
  });
  const video = Object.assign(new EventTarget(), {
    ownerDocument: page,
    isConnected: true,
    muted: true,
    paused: true,
    currentTime: 0,
    played: { length: 0 },
    attempts: 0,
    blocked: false,
    async play() {
      this.attempts++;
      if (this.blocked) throw new DOMException("", "NotAllowedError");
      this.paused = false;
    },
  });
  const watch = (isOpening = () => false) =>
    watchVideoPlayback(video as unknown as HTMLVideoElement, isOpening);
  return { page, video, watch };
}

test("视频起播被打断时补播一次，已在播放或缓冲时不重复启动", () => {
  const { video, watch } = playbackFixture();
  const cleanup = watch();
  video.dispatchEvent(new Event("canplay"));
  assert.equal(video.attempts, 1);
  video.paused = true;
  // 浏览器暂停时先通知进度，再通知暂停。
  video.dispatchEvent(new Event("timeupdate"));
  video.dispatchEvent(new Event("pause"));
  assert.equal(video.paused, false);
  video.paused = true;
  video.dispatchEvent(new Event("pause"));
  assert.equal(video.attempts, 2);
  cleanup();
});

test("开门期间已有播放进度，意外暂停仍能恢复", () => {
  const { video, watch } = playbackFixture();
  const cleanup = watch(() => true);
  video.currentTime = 0.4;
  video.dispatchEvent(new Event("timeupdate"));
  video.paused = true;
  video.dispatchEvent(new Event("pause"));
  assert.equal(video.paused, false);
  assert.equal(video.currentTime, 0.4);
  cleanup();
});

test("后台打开等到页面可见才播放，切回页面时保留原先的暂停和声音设置", () => {
  const { video, page, watch } = playbackFixture();
  const visibility = (hidden: boolean) => {
    page.hidden = hidden;
    page.dispatchEvent(new Event("visibilitychange"));
  };
  page.hidden = true;
  const cleanup = watch();
  video.dispatchEvent(new Event("canplay"));
  assert.equal(video.attempts, 0);
  visibility(false);
  video.currentTime = 1;
  video.played.length = 1;
  video.dispatchEvent(new Event("timeupdate"));
  visibility(true);
  video.paused = true;
  video.dispatchEvent(new Event("pause"));
  assert.equal(video.attempts, 1);
  visibility(false);
  assert.equal(video.attempts, 2);
  video.paused = true;
  video.dispatchEvent(new Event("pause"));
  visibility(true);
  visibility(false);
  page.defaultView.dispatchEvent(new Event("pageshow"));
  assert.equal(video.attempts, 2);
  video.muted = false;
  video.paused = false;
  visibility(true);
  video.paused = true;
  visibility(false);
  assert.equal(video.muted, false);
  assert.equal(video.attempts, 2);
  cleanup();
});

test("禁止自动播放时等用户操作，切换背景后旧视频不再响应", async () => {
  for (const input of ["click", "keydown"]) {
    const { video, page, watch } = playbackFixture();
    video.blocked = true;
    const cleanup = watch();
    await new Promise(setImmediate);
    video.dispatchEvent(new Event("canplay"));
    assert.equal(video.attempts, 1);
    video.blocked = false;
    page.dispatchEvent(new Event(input));
    assert.equal(video.paused, false);
    video.dispatchEvent(new Event("playing"));
    video.paused = true;
    page.dispatchEvent(new Event(input));
    assert.equal(video.attempts, 2);
    cleanup();
    page.defaultView.dispatchEvent(new Event("pageshow"));
    video.dispatchEvent(new Event("pause"));
    assert.equal(video.attempts, 2);
  }
});

test("新视频选源时继续等待，首帧到了只放行一次，换屏后忽略旧播放器", async (t) => {
  const show = t.mock.fn();
  const previous = mockVideo();
  const cancel = waitForFirstFrame(previous, undefined, show);
  cancel();
  const video = mockVideo();
  const cleanup = waitForFirstFrame(video, undefined, show);
  previous.dispatchEvent(new Event("loadeddata"));
  await new Promise(setImmediate);
  assert.equal(show.mock.callCount(), 0);
  video.dispatchEvent(new Event("loadeddata"));
  video.dispatchEvent(new Event("playing"));
  await new Promise(setImmediate);
  assert.equal(show.mock.callCount(), 1);
  cleanup();
});

test("缓存已有首帧、视频源已失败或未配置背景时无需等待后续事件", async (t) => {
  for (const media of [mockVideo(2), mockVideo(0, "/broken.mp4"), null]) {
    const show = t.mock.fn();
    const cleanup = waitForFirstFrame(media, undefined, show);
    await new Promise(setImmediate);
    assert.equal(show.mock.callCount(), 1);
    cleanup();
  }
});

test("浅色底只在背景成功显示后切换字色，失效和已切走的背景不影响新画面", async () => {
  const visible: boolean[] = [];
  const observe = (video: HTMLVideoElement | null) =>
    waitForFirstFrame(video, undefined, undefined, (ok) => visible.push(ok));
  const previous = mockVideo();
  const cancel = observe(previous);
  cancel();
  previous.dispatchEvent(new Event("loadeddata"));
  for (const video of [null, mockVideo(0, "/bad.mp4"), mockVideo(2)]) {
    const cleanup = observe(video);
    await new Promise(setImmediate);
    cleanup();
  }
  const late = mockVideo();
  const cleanup = observe(late);
  assert.deepEqual(visible, [false, false, true]);
  late.dispatchEvent(new Event("loadeddata"));
  await new Promise(setImmediate);
  assert.deepEqual(visible, [false, false, true, true]);
  cleanup();
});

test("默认站点图标只用域名并添加 .ico 后缀", () => {
  for (const { url, icon } of defaultAppConfig.sites) {
    assert.equal(
      icon,
      "https://api.remio.cc/icon/" + new URL(url).hostname + ".ico"
    );
  }
});

test("社交图标保留配置色，图形跟随按钮的深浅色样式", () => {
  const links = [
    { title: "GitHub", icon: "github", color: "#000000", url: "/git" },
    { title: "Steam", icon: "steam", color: "#123456", url: "/steam" },
  ];
  const html = renderToStaticMarkup(createElement(SocialIcons, { links }));
  for (const link of links) {
    assert.ok(html.includes("--social-color:" + link.color));
  }
  assert.equal(html.match(/<svg[^>]*color="currentColor"/g)?.length, 2);
});

test("更多弹框用可见标题命名，长描述可换行且不参与主页的悬停动画", () => {
  const data = {
    title: "站点",
    url: "/site",
    desc: "一段较长的站点描述".repeat(6),
  };
  const card = (outer: boolean) =>
    createElement(DefaultCard, {
      data,
      outer,
      hoverBlur: true,
      hoverScale: true,
    });
  const html = renderToStaticMarkup(
    createElement(Modal, { title: "更多站点", closeModal: () => {} }, card(false))
  );
  const titleId = html.match(/<dialog[^>]*aria-labelledby="([^"]+)"/)?.[1];
  assert.ok(titleId && html.includes('<h2 id="' + titleId + '"'));
  assert.match(html, /<button[^>]*aria-label="关闭弹窗"/);
  assert.ok(html.includes(data.desc));
  assert.match(html, /overflow-wrap:anywhere/);
  assert.doesNotMatch(html, /group-has|group-hover|translateY|scale[(]/);
  assert.ok(renderToStaticMarkup(card(true)).includes("group-has-[a:hover]"));
});

test("鼠标从更多入口移到弹框时，入口本身不会放大或回弹", () => {
  const html = renderToStaticMarkup(
    createElement(DefaultCard, {
      data: { title: "更多" },
      outer: true,
      hoverScale: true,
      hoverBlur: true,
    })
  );
  assert.doesNotMatch(html, /hover:!scale|group-hover/);
  assert.ok(html.includes("group-has-[a:hover]"));
});

test("旧站点分隔符仅在弹窗有内容时保留", () => {
  const a = { title: "A", url: "/a" },
    b = { title: "B", url: "/b" },
    more = { title: "More" };
  const config = {
    ...minimal,
    sites: [a, more, b],
    sitesConfig: { modal: true },
  };
  assert.deepEqual(getLayoutContent(config).staticSites, [a, more]);
  assert.deepEqual(getLayoutContent(config).modalSites, [b]);
  assert.deepEqual(
    getLayoutContent({ ...config, sites: [a, more] }).staticSites,
    [a]
  );
  assert.deepEqual(
    getLayoutContent({ ...config, sitesConfig: { modal: false } }).staticSites,
    [a, b]
  );
});

test("导入检查允许旧页脚和扩展字段，拒绝无效列表", () => {
  assert.equal(
    configError({ ...minimal, footer: "copyright", custom: 0 }),
    undefined
  );
  assert.ok(configError({ ...minimal, sites: [null] })?.includes("sites"));
  assert.ok(
    configError({ ...minimal, footer: { MPSICP: 123 } })?.includes(
      "footer.MPSICP"
    )
  );
  assert.ok(
    configError({ ...minimal, bgConfig: { bg: [123] } })?.includes(
      "bgConfig.bg"
    )
  );
  assert.ok(
    configError({ ...minimal, layoutConfig: { options: { sample: 2 } } })
  );
});

test("省略页脚排列方向时，竖版仍为三行备案信息留出空间", () => {
  const footer = { text: "Copyright", ICP: "ICP", MPSICP: "MPS" };
  assert.equal(getLayoutContent({ ...minimal, footer }).footers, 3);
  assert.equal(
    getLayoutContent({ ...minimal, footer: { ...footer, direction: "row" } })
      .footers,
    0
  );
});

test("文件保存后读取新值，空文件可初始化，损坏文件不会被自动覆盖", async () => {
  // 测试进程使用独立目录，绝不修改项目内的配置或访问真实数据库。
  delete process.env.PG_DATABASE_URL;
  const dir = await mkdtemp(join(tmpdir(), "remio-home-test-"));
  process.env.CONFIG_DIR = dir;
  const path = join(dir, "config.json");
  try {
    const { getConfig, setConfig } = await import("../src/lib/config");
    assert.deepEqual(await getConfig(), defaultAppConfig);
    await writeFile(path, "  ");
    assert.deepEqual(await getConfig(), defaultAppConfig);
    const config = {
      ...minimal,
      layoutConfig: sampleConfig,
      globalStyle: sampleStyle,
      bgConfig: { bg: [], mbg: [] },
    };
    assert.deepEqual(await setConfig(config), config);
    assert.deepEqual(await getConfig(), config);
    assert.deepEqual(await readdir(dir), ["config.json"]);

    // 模拟已经落盘的旧配置，避免只验证默认值而漏掉实际首页读取的图标。
    const base = "https://api.remio.cc/icon/";
    const url = "https://status.example.com:8443/status?view=all";
    const custom = { title: "自定义", url, icon: "/images/custom.png" };
    const oldSites = [
      { title: "监控", url, icon: base + url },
      {
        title: "博客",
        url: "http://blog.example.com",
        icon: base + "blog.example.com",
      },
      custom,
      { title: "更多" },
    ];
    const oldConfig = { ...minimal, sites: oldSites };
    const fixed = {
      ...minimal,
      sites: [
        { ...oldSites[0], icon: base + "status.example.com.ico" },
        { ...oldSites[1], icon: base + "blog.example.com.ico" },
        custom,
        { title: "更多" },
      ],
    };
    const original = JSON.stringify(oldConfig);
    await writeFile(path, original);
    assert.deepEqual(await getConfig(), fixed);
    assert.equal(await readFile(path, "utf8"), original);
    assert.deepEqual(await setConfig(oldConfig), fixed);
    assert.deepEqual(JSON.parse(await readFile(path, "utf8")), fixed);
    assert.deepEqual(await getConfig(), fixed);

    const legacy = {
      ...minimal,
      globalStyle: { loader: "legacy", backgroundColor: "#fff" },
    };
    await writeFile(path, JSON.stringify(legacy));
    assert.deepEqual(await getConfig(true), legacy);
    await writeFile(path, "{");
    await assert.rejects(getConfig(true), SyntaxError);
    assert.deepEqual(await getConfig(), defaultAppConfig);
    assert.equal(await readFile(path, "utf8"), "{");
  } finally {
    await unlink(path).catch(() => {});
    await rmdir(dir);
  }
});

test("开屏设置、布局选项和旧版文字页脚可以写入现有 JSONB 列", async () => {
  delete process.env.PG_DATABASE_URL;
  const { onConvert } = await import("../src/lib/service");
  assert.equal(onConvert(defaultAppConfig).globalStyle, "JSONB");
  const row = onConvert(
    {
      layoutConfig: sampleConfig,
      globalStyle: sampleStyle,
      footer: "copyright",
    },
    "stringify"
  );
  assert.deepEqual(JSON.parse(row.layoutConfig), sampleConfig);
  assert.deepEqual(JSON.parse(row.globalStyle), sampleStyle);
  assert.equal(JSON.parse(row.footer), "copyright");
});

test("导入精简配置后，编辑器拿到数据库保留的布局和专属选项", async (t) => {
  delete process.env.PG_DATABASE_URL;
  const { pg } = await import("../src/lib/db");
  const { service } = await import("../src/lib/service");
  const saved = { ...minimal, layoutConfig: sampleConfig, version: "latest" };
  // 用返回已有布局的模拟行代替真实连接，日常运行测试无需启动数据库。
  const query = t.mock.method(pg, "query", async (sql: string) => {
    assert.match(sql, /RETURNING [*]/i);
    assert.doesNotMatch(sql, /"(id|created_at|layoutConfig)"/);
    return { rows: [saved], rowCount: 1 };
  });
  const imported = await service.upsertConfig({
    ...minimal,
    version: "latest",
    id: 9,
    created_at: "2024-01-01",
  });
  assert.deepEqual(imported, saved);
  assert.equal(query.mock.callCount(), 1);
});
