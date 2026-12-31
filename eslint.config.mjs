import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  // PWA 的脚本由构建工具生成。
  globalIgnores(["public/sw.js", "public/workbox-*.js", "public/worker-*.js"]),
]);
