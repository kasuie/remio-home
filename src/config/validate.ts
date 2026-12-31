import {
  homeRevealOptions,
  isBackgroundColor,
  loaderOptions,
  loaderTransitionOptions,
} from "./appearance";

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// 只检查渲染所依赖的数据结构。旧配置允许省略可选项，新布局也可以保留自己的字段。
export function configError(value: unknown, forSave = false): string | undefined {
  if (!isObject(value)) return "主页配置必须是 JSON 对象";
  if (typeof value.name !== "string" || !value.name.trim())
    return "请填写站点标题 name";
  for (const key of ["links", "sites"]) {
    const items = value[key];
    if (items != null && (!Array.isArray(items) || !items.every(isObject))) {
      return key + " 应为对象数组";
    }
  }
  for (const key of [
    "layoutConfig",
    "bgConfig",
    "sitesConfig",
    "avatarConfig",
    "subTitleConfig",
    "socialConfig",
    "globalStyle",
    "sliders",
    "resources",
  ]) {
    if (value[key] != null && !isObject(value[key])) return key + " 应为对象";
  }
  if (value.subTitle != null && typeof value.subTitle !== "string")
    return "subTitle 应为字符串";
  // 旧文件里即使有不支持的样式，也只回退该项。保存和导入时才提示用户修正。
  if (forSave && isObject(value.globalStyle)) {
    const { loader, loaderTransition, homeReveal, backgroundColor } =
      value.globalStyle;
    if (loader != null && !loaderOptions.some((item) => item.value === loader))
      return "请选择支持的开屏动画（globalStyle.loader）";
    if (
      loaderTransition !== undefined &&
      !loaderTransitionOptions.some((item) => item.value === loaderTransition)
    )
      return "请选择支持的开屏过渡（globalStyle.loaderTransition）";
    if (
      homeReveal !== undefined &&
      !homeRevealOptions.some((item) => item.value === homeReveal)
    )
      return "请选择支持的主页入场效果（globalStyle.homeReveal）";
    if (backgroundColor != null && !isBackgroundColor(backgroundColor))
      return "背景颜色应为 #RGB 或 #RRGGBB 格式（globalStyle.backgroundColor）";
  }
  // 保留旧版纯文字页脚。新版页脚会解析排列方向和备案号，先检查它们是否为文字。
  const footer = value.footer;
  if (footer != null && typeof footer !== "string") {
    if (!isObject(footer)) return "footer 应为字符串或对象";
    for (const key of ["direction", "text", "url", "ICP", "MPSICP"]) {
      if (footer[key] != null && typeof footer[key] !== "string")
        return "footer." + key + " 应为字符串";
    }
  }
  if (isObject(value.subTitleConfig)) {
    for (const key of ["content", "desc"]) {
      const text = value.subTitleConfig[key];
      if (text != null && typeof text !== "string")
        return "subTitleConfig." + key + " 应为字符串";
    }
  }
  for (const [group, key] of [
    ["globalStyle", "fonts"],
    ["sliders", "data"],
  ]) {
    const section = value[group];
    const list = isObject(section) ? section[key] : undefined;
    if (list != null && (!Array.isArray(list) || !list.every(isObject)))
      return group + "." + key + " 应为对象数组";
  }
  if (isObject(value.layoutConfig)) {
    const { options } = value.layoutConfig;
    if (
      options != null &&
      (!isObject(options) || !Object.values(options).every(isObject))
    ) {
      return "layoutConfig.options 应按布局名称分别保存设置";
    }
  }
  if (isObject(value.bgConfig)) {
    for (const key of ["bg", "mbg"]) {
      const source = value.bgConfig[key];
      if (
        source != null &&
        typeof source !== "string" &&
        !(
          Array.isArray(source) &&
          source.every((item) => typeof item === "string")
        )
      ) {
        return "bgConfig." + key + " 应为字符串或字符串数组";
      }
    }
  }
}
