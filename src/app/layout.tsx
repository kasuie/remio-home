/*
 * @Author: kasuie
 * @Date: 2024-05-20 16:08:41
 * @LastEditors: kasuie
 * @LastEditTime: 2024-11-28 21:01:15
 * @Description:
 */
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getAppearance, getForcedTheme } from "@/config/appearance";
import { Layout } from "@/components/layout/Layout";
import { AppProviders } from "@/providers";
import { getPageConfig } from "@/lib/page-config";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import Script from "next/script";
import "@/styles/index.css";
import StyleRegistry from "@/components/layout/StyleRegistry";

export async function generateMetadata() {
  const appConfig = await getPageConfig();

  return {
    title: appConfig.name,
    description: appConfig.description,
    keywords: appConfig.keywords,
    manifest: "/api/manifest",
    icons: {
      icon: appConfig.favicon || "/favicon.ico",
      shortcut: "/icons/favicon192.png",
      apple: "/icons/favicon192.png",
    },
    other: { "baidu-site-verification": process.env.BaiduSiteVerify || "" },
  } satisfies Metadata;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const appConfig = await getPageConfig();
  const { css, js } = appConfig.resources || {};
  const { backgroundColor, color } = getAppearance(appConfig.globalStyle);
  // 浏览器收到 HTML 就能画出正确的底色，不需要等主题脚本运行。
  const style = {
    "--mio-page-bg": backgroundColor,
    "--mio-page-color": color,
  } as CSSProperties;
  return (
    <html lang="zh-CN" style={style} suppressHydrationWarning>
      <body className={`mio-scroll mio-fonts overflow-y-auto`}>
        {/* 客户端只接收实际使用的资源。站点列表等内容已由各区块单独渲染。 */}
        <AppProviders
          ver={process.env.VERSION || ""}
          forcedTheme={getForcedTheme(appConfig.globalStyle?.theme)}
        >
          <Layout>{children}</Layout>
          <StyleRegistry globalStyle={appConfig.globalStyle} />
          {Array.isArray(css) &&
            css.map((url) => <link rel="stylesheet" key={url} href={url} />)}
          {Array.isArray(js) &&
            js.map((url) => (
              <Script key={url} src={url} strategy="afterInteractive" />
            ))}
        </AppProviders>
        {process.env.GTAGID && <GoogleAnalytics gaId={process.env.GTAGID} />}
        {process.env.GTMID && <GoogleTagManager gtmId={process.env.GTMID} />}
        {process.env.BAIDUID && (
          <Script
            strategy={"afterInteractive"}
            src={`https://hm.baidu.com/hm.js?${process.env.BAIDUID}`}
          />
        )}
      </body>
    </html>
  );
}
