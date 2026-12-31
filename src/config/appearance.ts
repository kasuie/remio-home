export const loaderOptions = [
  { value: "cat", label: "猫猫打字" },
  { value: "orbit", label: "星轨" },
] as const;

export type LoaderVariant = (typeof loaderOptions)[number]["value"];

// 开屏动画和结束时的过渡分开配置，所有动画都可以搭配任意过渡。
export const loaderTransitionOptions = [
  { value: "none", label: "无过渡" },
  { value: "doors", label: "双开门" },
  { value: "warp", label: "穿梭" },
] as const;

export type LoaderTransition = (typeof loaderTransitionOptions)[number]["value"];

// 穿梭自带推进效果。切换到其他过渡时，保留上次为双开门选择的入场效果。
export const homeRevealOptions = [
  { value: "none", label: "无效果" },
  { value: "blur", label: "模糊渐清" },
  { value: "zoom", label: "放大还原" },
  { value: "blurZoom", label: "模糊与缩放" },
] as const;

export type HomeReveal = (typeof homeRevealOptions)[number]["value"];

export const defaultAppearance = {
  loader: "cat",
  loaderTransition: "none",
  homeReveal: "none",
  backgroundColor: "#000000",
} as const;

// 固定主题只控制显示，不写入浏览器。恢复访客切换时，仍能沿用上次的选择。
export function getForcedTheme(theme?: string) {
  if (theme === "switcher") return undefined;
  return theme === "dark" ? "dark" : "light";
}

export function isBackgroundColor(value: unknown): value is string {
  return (
    typeof value === "string" && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
  );
}

// 开屏、编辑器预览和安装到桌面的启动页共用默认值，不会改写旧配置。
export function getAppearance(style?: {
  loader?: string;
  loaderTransition?: string;
  homeReveal?: string;
  backgroundColor?: string;
}) {
  const loader = loaderOptions.find((item) => item.value === style?.loader)
    ?.value;
  const loaderTransition = loaderTransitionOptions.find(
    (item) => item.value === style?.loaderTransition
  )?.value;
  const homeReveal = homeRevealOptions.find(
    (item) => item.value === style?.homeReveal
  )?.value;
  const hex = isBackgroundColor(style?.backgroundColor)
    ? style.backgroundColor
    : defaultAppearance.backgroundColor;
  // 浏览器的取色器需要六位色值，例如把 #abc 展开成 #aabbcc。
  const backgroundColor = hex.length === 4 ? hex.replace(/[^#]/g, "$&$&") : hex;

  // 用相对亮度选择对比度更高的黑字或白字，浅色底上的提示也能看清。
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(backgroundColor.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179;
  return {
    loader: loader ?? defaultAppearance.loader,
    loaderTransition: loaderTransition ?? defaultAppearance.loaderTransition,
    homeReveal: homeReveal ?? defaultAppearance.homeReveal,
    backgroundColor,
    color: light ? "#000000" : "#ffffff",
  };
}
