import type { ComponentType } from "react";
import type { LayoutContent } from "./content";
import type { LayoutDefinition } from "./options";

export interface LayoutProps {
  // 头像、站点等通用内容由首页准备，布局组件不用自己读取文件或数据库。
  content: LayoutContent;
  // 这里只包含当前布局声明过的选项，缺失或不支持的值已经换成默认值。
  options: Record<string, string | number>;
}

interface LayoutEntry extends LayoutDefinition {
  load: () => Promise<ComponentType<LayoutProps>>;
}

// 新布局在这里登记一次即可。使用固定的 import 路径，构建时 Next.js 才能找到组件。
export const layouts: LayoutEntry[] = [
  {
    id: "vertical",
    label: "竖向布局",
    load: async () => (await import("@/components/content/Vertical")).Vertical,
  },
  {
    id: "horizontal",
    label: "横向布局",
    load: async () =>
      (await import("@/components/content/Horizontal")).Horizontal,
  },
];

// 后台只需要名称和选项，不要把组件或加载函数传到浏览器。
export const layoutDefinitions = layouts.map(
  ({ load, ...definition }) => definition
);
