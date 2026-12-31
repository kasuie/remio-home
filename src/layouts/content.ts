import type { CSSProperties } from "react";
import type { AppConfig, Site } from "../config/config";
import { defaultAppConfig } from "../config/defaults";
import { transitionEntranceGap } from "../lib/motion";

function backgrounds(value: string | string[] | undefined, fallback: string) {
  return Array.isArray(value) ? value : [value || fallback];
}

export function backgroundProps({ bgConfig }: AppConfig) {
  const { bg, mbg, cardOpacity, blur, ...effects } = bgConfig ?? {};
  return {
    ...effects,
    blur: blur || "sm",
    bgArr: backgrounds(bg, defaultAppConfig.bgConfig.bg),
    mbgArr: backgrounds(mbg, defaultAppConfig.bgConfig.mbg),
  };
}

function splitSites(sites: Site[], modal?: boolean) {
  // 兼容旧配置，首个空链接代表“更多”。后面没有可访问的站点时，连入口一起隐藏。
  const index = sites.findIndex((site) => !site.url);
  if (index < 0) return { staticSites: sites, modalSites: [] };
  const more = modal ? sites.slice(index + 1).filter((site) => site.url) : [];
  return {
    staticSites: more.length
      ? sites.slice(0, index + 1)
      : sites.filter((site) => site.url),
    modalSites: more,
  };
}

// 旧版用 true 表示开启动画。只转换用于展示的副本，配置文件仍可原样导出。
function withAnimation<T extends { loading?: string | boolean }>(config: T) {
  return config.loading === true ? { ...config, loading: "wave" } : config;
}

// 所有布局共享这一份内容。只在渲染时补默认值，避免保存时改写用户原来的配置。
export function getLayoutContent(config: AppConfig) {
  const { layoutConfig, footer, sitesConfig, bgConfig, globalStyle } = config;
  const sites = config.sites ?? [];
  const cardOpacity = bgConfig?.cardOpacity ?? 0.1;
  // 保留默认的玻璃效果。卡片底色较实时，使用深色衬托白字。
  const cardColor = cardOpacity > 0.25 ? "15, 23, 42" : "var(--mio-main)";
  // Footer 默认纵向排列，只有明确选择横排时才把多行文字合并为一行。
  const footers =
    footer && typeof footer === "object" && !footer.direction?.startsWith("row")
      ? [footer.text, footer.ICP, footer.MPSICP].filter(Boolean).length
      : 0;
  return {
    name: config.name,
    avatarConfig: config.avatarConfig ?? {},
    subTitle: config.subTitle,
    subTitleConfig: withAnimation(config.subTitleConfig ?? {}),
    socialConfig: withAnimation(config.socialConfig ?? {}),
    links: config.links ?? [],
    sites,
    sitesConfig: sitesConfig ?? {},
    ...splitSites(sites, sitesConfig?.modal),
    sliders: config.sliders,
    footers,
    gapSize: layoutConfig?.gapSize || "md",
    istTransition: layoutConfig?.istTransition ?? true,
    // 有过渡时提前让各区块入场，避免穿过遮罩后才逐个出现。
    entranceGap:
      globalStyle?.loaderTransition === "doors" ||
      globalStyle?.loaderTransition === "warp"
        ? transitionEntranceGap
        : 0.1,
    cardOpacity,
    cardStyle: {
      backgroundColor: `rgba(${cardColor}, ${cardOpacity})`,
      // 深色实底卡片始终用白字，透明卡片跟随主页。
      ...(cardOpacity > 0.25 && { "--mio-home-ink": "#fff" }),
    },
    style: {
      "--primary-color": globalStyle?.primaryColor || "#229fff",
    } as CSSProperties,
  };
}

export type LayoutContent = ReturnType<typeof getLayoutContent>;
