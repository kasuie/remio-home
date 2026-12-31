/*
 * @Author: kasuie
 * @Date: 2024-05-20 16:08:41
 * @LastEditors: kasuie
 * @LastEditTime: 2025-04-17 17:48:01
 * @Description:
 */
import nextPWA from "next-pwa";
import defaultCache from "next-pwa/cache.js";

const isProd = process.env.NODE_ENV === "production";

const withPWA = nextPWA({
  dest: "public",
  // next-pwa 只给 Pages Router 注入注册脚本，App Router 由 AppProviders 注册。
  register: false,
  runtimeCaching: [
    {
      // 编辑页与配置接口只读网络，避免离线时显示上一次的私有设置。
      urlPattern: ({ url, request }) =>
        url.pathname === "/config" ||
        ["/api/config", "/api/file", "/api/verify"].includes(url.pathname) ||
        request.headers.has("RSC"),
      handler: "NetworkOnly",
    },
    ...defaultCache,
  ],
  skipWaiting: true,
  disable: !isProd,
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // ?core 让常用函数与按需加载的飘落特效分开打包，首屏不必解析内嵌的图片。
      config.resolve.alias["@kasuie/utils$"] =
        "@kasuie/utils/dist/index.mjs?core";
    }
    return config;
  },
  images: {
    minimumCacheTTL: 60,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.staticaly.com",
      },
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
      },
      {
        protocol: "https",
        hostname: "pixiv.re",
      },
    ],
  },
};

export default withPWA(nextConfig);
