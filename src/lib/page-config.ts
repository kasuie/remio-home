import { cache } from "react";
import { getConfig } from "./config";

// 标题、根布局和页面共用本次请求的读取结果。下一次访问会重新读取，保存后无需清缓存。
export const getPageConfig = cache(() => getConfig());
