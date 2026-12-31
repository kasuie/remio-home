import type { AppConfig } from "./config";

const iconBase = "https://api.remio.cc/icon/";
const httpPrefix = /^https?:\/\//i;

// 接口要求“域名.ico”，hostname 会去掉协议、端口、路径和查询参数。
export function siteIconUrl(url: string) {
  return iconBase + new URL(url).hostname + ".ico";
}

// 只修正旧版自动拼出的图标地址，保留用户自选的图标和没有网址的分隔项。
export function normalizeSiteIcons(config: AppConfig): AppConfig {
  if (!config.sites?.length) return config;
  const sites = config.sites.map((site) => {
    const { url, icon } = site;
    if (typeof icon !== "string" || !icon.startsWith(iconBase)) return site;
    if (typeof url !== "string" || !httpPrefix.test(url)) return site;

    // 旧配置有两种写法，分别拼接了完整网址和去掉协议头的网址。
    const target = icon.slice(iconBase.length);
    if (target !== url && target !== url.replace(httpPrefix, "")) return site;
    if (!URL.canParse(url)) return site;
    return { ...site, icon: siteIconUrl(url) };
  });
  return { ...config, sites };
}
