/*
 * @Author: kasuie
 * @Date: 2024-05-26 01:00:52
 * @LastEditors: kasuie
 * @LastEditTime: 2025-02-22 19:17:24
 * @Description:
 */
export interface Link {
  title: string;
  color?: string;
  url?: string;
  icon?: string;
}

export interface Site {
  icon?: string;
  title: string;
  url?: string;
  desc?: string;
}

export interface FontItem {
  src?: string;
  name?: string;
}

export interface Slider {
  icon?: string;
  title?: string;
  value?: number;
  color?: string;
}

export interface SitesConfig {
  hidden?: boolean;
  cardStyle?: string;
  hoverBlur?: boolean;
  hoverScale?: boolean;
  hoverFlip?: boolean;
  direction?: string;
  modal?: boolean;
  modalTips?: string;
  modalTitle?: string;
}

export interface SubTitleConfig {
  heart?: boolean;
  shadow?: boolean;
  typing?: boolean;
  loading?: string | boolean;
  typingGap?: number | string;
  loopTyping?: boolean;
  typingCursor?: boolean;
  showFrom?: boolean;
  desc?: string;
  content?: string;
  style?: string;
  gapDelay?: number;
}

export interface SocialConfig {
  ripple?: boolean;
  autoAnimate?: boolean;
  loading?: string | boolean;
}
export interface BgConfig {
  bg?: string | string[]; // 单张背景和轮播列表都能使用
  mbg?: string | string[];
  audio?: string; // 背景音频
  bgStyle?: string; // 背景飘浮风格 可选 sakura 或者 snow 或者自行填写飘浮物资源图片
  blur?: string;
  cardOpacity?: number;
  carousel?: boolean;
  carouselGap?: number;
  transitionTime?: number;
  transitionStyle?:
    | "default"
    | "toBottom"
    | "toTop"
    | "toLeft"
    | "toRight"
    | "toIn"
    | "toOut"
    | "toInOut"
    | "toOutIn";
  autoAnimate?: boolean;
}

interface AvatarConfig {
  hidden?: boolean;
  src?: string; // 头像资源路径
  size?: number; // 头像尺寸
  round?: string; // full | 3xl | xl | sm | md | lg 圆角程度
  hoverAnimate?: string; // top
  style?: string; // glint
  aloneRight?: boolean;
}

export interface LayoutConfig {
  // 每个布局只读写自己名下的选项，切换布局时保留其他布局的设置。
  options?: Record<string, Record<string, unknown>>;
  istTransition?: boolean; // 是否启用过渡动画。沿用旧配置的字段拼写。
  gapSize?: string; // sm | md | lg  组件间隔大小
  style?: string; // 对应布局注册表里的 id，例如 vertical、horizontal
}

interface PWA {
  theme_color: string;
  background_color: string;
  display: string;
  orientation: string;
  scope: string;
  start_url: string;
  icons: Array<{
    src: string;
    sizes: string;
    type: string;
    purpose: string;
  }>;
  splash_pages: any;
}

interface SlidersConfig {
  data?: Slider[];
  title?: string;
  hidden?: boolean;
  color?: string;
  column?: number;
}

interface FooterConfig {
  text?: string;
  url?: string;
  ICP?: string; // https://beian.miit.gov.cn
  MPSICP?: string; // https://beian.mps.gov.cn/#/query/webSearch?code=
  direction?: string;
  isExternal?: boolean;
}

interface GlobalStyle {
  loader?: import("./appearance").LoaderVariant; // 开屏动画
  loaderTransition?: import("./appearance").LoaderTransition; // 开屏结束时的过渡，默认直接显示主页
  homeReveal?: import("./appearance").HomeReveal; // 双开门时的主页入场效果，默认关闭
  backgroundColor?: string; // 开屏与背景图片、视频下方的底色
  fonts?: FontItem[];
  fallback?: string;
  primaryColor?: string;
  theme?: string;
  weather?: boolean;
}

interface Resources {
  js?: string[];
  css?: string[];
  bodyHtml?: string;
}

export interface AppConfig {
  name: string; // 站点标题
  favicon?: string; // 站点图标
  domain?: string; // 站点链接
  keywords?: string; // 站点关键词
  description?: string; // 站点描述性信息
  avatarConfig?: AvatarConfig; // 主页头像相关配置
  layoutConfig?: LayoutConfig; // 布局相关的一些配置
  bgConfig?: BgConfig; // 背景相关的一些配置
  globalStyle?: GlobalStyle;
  subTitle?: string; // 站点头像下方的次标题，可填入一言api，例：https://v1.hitokoto.cn?c=a&c=b&c=c
  subTitleConfig?: SubTitleConfig;
  socialConfig?: SocialConfig;
  footer?: string | FooterConfig; // 底部文字
  links: Link[]; // 社交媒体的链接
  sites: Site[]; // 项目或者其他站点链接
  sitesConfig?: SitesConfig; // sites 渲染组件配置项
  sliders?: SlidersConfig;
  resources?: Resources;
}
