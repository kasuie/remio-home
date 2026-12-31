export interface ItemsItem {
  label: string;
  value: string;
  controlKey?: string;
  desc?: string;
  controlProps?: any;
}

export interface RuleItem {
  controlKey?: string;
  isRequired?: boolean;
  label?: string;
  placeholder?: string;
  transform?: Function;
  items?: Array<ItemsItem>;
  field: string;
  desc?: string;
  controlProps?: any;
  default?: string | number | string[];
}

export function getSelectionKey(rule: RuleItem, value: unknown): string {
  const fallback = Array.isArray(rule.default) ? rule.default[0] : rule.default;
  const selected = Array.isArray(value) ? value[0] : value;
  const key = String(selected ?? "");
  // 旧版 loading 用布尔值。两个“无动画”的选项名不同，只在显示时取各自的默认值。
  if (
    rule.field === "loading" &&
    typeof selected === "boolean" &&
    !rule.items?.some((item) => item.value === key)
  ) {
    if (selected && rule.items?.some((item) => item.value === "wave"))
      return "wave";
    return String(fallback ?? "");
  }
  return key || String(fallback ?? "");
}

const mainRules: RuleItem[] = [
  {
    field: "favicon",
    isRequired: false,
    label: "站点图标地址",
    desc: "显示在浏览器标签页上",
  },
  {
    field: "name",
    isRequired: true,
    label: "站点标题",
  },
  {
    field: "keywords",
    isRequired: false,
    label: "站点关键词",
  },
  {
    field: "description",
    isRequired: false,
    label: "站点简介",
    desc: "搜索结果中可能展示这段文字",
  },
  {
    field: "subTitle",
    isRequired: false,
    label: "主页副标题",
    desc: "填写固定文字，或填入一言（hitokoto）接口地址来显示随机句子",
  },
  {
    controlKey: "list",
    field: "links",
    isRequired: false,
    label: "社媒链接",
    items: [
      { label: "标题", value: "title", controlKey: "input" },
      { label: "内置图标颜色", value: "color", controlKey: "input" },
      { label: "跳转链接", value: "url", controlKey: "input" },
      {
        label: "图标名称或图片地址",
        value: "icon",
        controlKey: "input",
        desc: "可填写 github、qq、email 等内置图标名称",
      },
    ],
  },
  {
    controlKey: "list",
    field: "sites",
    isRequired: false,
    label: "站点链接",
    items: [
      { label: "标题", value: "title", controlKey: "input" },
      { label: "描述", value: "desc", controlKey: "input" },
      { label: "站点地址", value: "url", controlKey: "input" },
      { label: "图标链接", value: "icon", controlKey: "input" },
    ],
  },
];

const globalStyleRules: RuleItem[] = [
  {
    field: "primaryColor",
    isRequired: false,
    label: "主题颜色",
    default: "#229fff",
  },
  {
    controlKey: "radio",
    field: "theme",
    isRequired: false,
    label: "主题设置",
    items: [
      { label: "浅色", value: "light" },
      { label: "深色", value: "dark" },
      { label: "允许访客切换", value: "switcher" },
    ],
    default: ["light"],
  },
  {
    field: "fallback",
    isRequired: false,
    label: "备用字体",
    desc: "自定义字体无法显示时使用，例如微软雅黑",
  },
  {
    controlKey: "list",
    field: "fonts",
    isRequired: false,
    label: "自定义字体",
    items: [
      { label: "字体名称", value: "name", controlKey: "input" },
      { label: "字体文件地址", value: "src", controlKey: "input" },
    ],
  },
  {
    controlKey: "checkbox",
    field: "$boolean",
    isRequired: false,
    label: "天气信息",
    items: [{ label: "显示当地天气", value: "weather" }],
  },
];

const avatarRules: RuleItem[] = [
  {
    field: "src",
    isRequired: false,
    label: "头像图片地址",
  },
  {
    field: "size",
    isRequired: true,
    label: "头像尺寸（像素）",
    controlProps: {
      type: "number",
      min: 0,
    },
  },
  {
    controlKey: "select",
    field: "round",
    isRequired: false,
    label: "圆角程度",
    items: [
      { label: "圆形", value: "full" },
      { label: "24px", value: "3xl" },
      { label: "12px", value: "xl" },
      { label: "8px", value: "lg" },
      { label: "6px", value: "md" },
      { label: "2px", value: "sm" },
    ],
    default: "full",
  },
  {
    controlKey: "radio",
    field: "style",
    isRequired: false,
    label: "头像动画",
    items: [
      { label: "无动画", value: "none" },
      { label: "边框闪烁", value: "glint" },
      { label: "涟漪动画", value: "wave" },
    ],
    default: ["none"],
  },
  {
    controlKey: "radio",
    field: "hoverAnimate",
    isRequired: false,
    label: "鼠标悬停动画",
    items: [
      { label: "无动画", value: "none" },
      { label: "上移", value: "top" },
      { label: "旋转", value: "rotate" },
    ],
    default: ["none"],
  },
  {
    controlKey: "checkbox",
    field: "$boolean",
    isRequired: false,
    label: "头像显示",
    items: [
      { label: "隐藏头像", value: "hidden" },
      {
        label: "头像独占右栏",
        value: "aloneRight",
        desc: "仅在横向布局的宽屏下生效",
      },
    ],
  },
];

const layoutRules: RuleItem[] = [
  {
    controlKey: "select",
    field: "gapSize",
    isRequired: false,
    label: "区块间距",
    items: [
      { label: "宽松", value: "lg" },
      { label: "标准", value: "md" },
      { label: "紧凑", value: "sm" },
    ],
    default: "md",
  },
  {
    controlKey: "checkbox",
    field: "$boolean",
    isRequired: false,
    label: "页面动画",
    items: [{ label: "播放区块入场动画", value: "istTransition" }],
    default: ["istTransition"],
  },
];

// 未设置的背景沿用默认图片，手动清空才保存空数组。输入末尾的分号要保留，方便继续添加地址。
function resourceLinks(value: string | string[] | undefined, input = false) {
  if (input) return Array.isArray(value) ? value.join(";") : value;
  if (typeof value !== "string") return value;
  return value.trim() ? value.split(";") : [];
}

const backgroundHint =
  "支持图片和视频，多个地址用英文分号（;）隔开。清空后只显示底色。";

const bgRules: RuleItem[] = [
  {
    field: "bg",
    isRequired: false,
    label: "桌面端背景地址",
    transform: resourceLinks,
    default: "https://s2.loli.net/2024/06/21/euQ48saP7UgMyDr.webp",
    desc: backgroundHint,
  },
  {
    field: "mbg",
    isRequired: false,
    label: "移动端背景地址",
    transform: resourceLinks,
    default: "https://s2.loli.net/2024/06/21/59b6eRscAvQWHT1.webp",
    desc: backgroundHint,
  },
  {
    field: "audio",
    isRequired: false,
    label: "背景音乐地址",
    desc: "填写音频文件地址，留空则不单独播放音乐",
  },
  {
    field: "bgStyle",
    isRequired: false,
    label: "飘落特效",
    desc: "填 sakura 显示樱花，填 snow 显示雪花，也可填写图片地址。留空关闭。",
  },
  {
    controlKey: "select",
    field: "blur",
    isRequired: false,
    label: "背景模糊",
    items: [
      { label: "无模糊", value: "none" },
      { label: "4px", value: "sm" },
      { label: "12px", value: "md" },
      { label: "16px", value: "lg" },
    ],
    default: "sm",
  },
  {
    field: "cardOpacity",
    isRequired: false,
    label: "卡片背景不透明度",
    desc: "0 为完全透明，1 为完全不透明，默认 0.1",
    controlProps: {
      type: "number",
      max: 1,
      min: 0,
      step: "0.05",
    },
    default: 0.1,
  },
  {
    field: "carouselGap",
    isRequired: false,
    label: "轮播间隔（秒）",
    desc: "默认 5 秒，最短 3 秒",
    controlProps: {
      type: "number",
      min: 3,
    },
    default: 5,
  },
  {
    controlKey: "select",
    field: "transitionStyle",
    isRequired: false,
    label: "背景切换动画",
    items: [
      { label: "默认", value: "default" },
      { label: "向下", value: "toBottom" },
      { label: "向上", value: "toTop" },
      { label: "向左", value: "toLeft" },
      { label: "向右", value: "toRight" },
      { label: "由远及近", value: "toIn" },
      { label: "远近混合", value: "toInOut" },
    ],
    default: "default",
  },
  {
    field: "transitionTime",
    isRequired: false,
    label: "切换动画时长（秒）",
    desc: "默认 0.7 秒",
    controlProps: {
      type: "number",
    },
    default: 0.7,
  },
  {
    controlKey: "checkbox",
    field: "$boolean",
    isRequired: false,
    label: "背景效果",
    items: [
      { label: "自动轮播背景", value: "carousel" },
      { label: "背景图片缓慢缩放", value: "autoAnimate" },
    ],
    default: ["carousel"],
  },
];

const footerRules: RuleItem[] = [
  {
    field: "text",
    isRequired: false,
    label: "页脚文字",
  },
  {
    field: "url",
    isRequired: false,
    label: "页脚文字链接",
  },
  {
    field: "ICP",
    isRequired: false,
    label: "ICP 备案号",
    desc: "点击备案号可打开工信部备案查询页",
  },
  {
    field: "MPSICP",
    isRequired: false,
    label: "公安联网备案号",
    desc: "请填写完整备案号，方便访客查询备案信息",
  },
  {
    controlKey: "select",
    field: "direction",
    isRequired: false,
    label: "页脚排列方式",
    items: [
      { label: "垂直排列", value: "col" },
      { label: "水平排列", value: "row" },
      { label: "反向垂直排列", value: "col-reverse" },
      { label: "反向水平排列", value: "row-reverse" },
    ],
    desc: "默认垂直排列",
    default: "col",
  },
  {
    controlKey: "checkbox",
    field: "$boolean",
    isRequired: false,
    label: "页脚链接",
    items: [{ label: "在文字旁显示外链图标", value: "isExternal" }],
  },
];

const sitesRules: RuleItem[] = [
  {
    controlKey: "select",
    field: "cardStyle",
    isRequired: false,
    label: "站点卡片风格",
    items: [
      { label: "默认", value: "default" },
      { label: "翻转", value: "flip" },
    ],
    default: "default",
  },
  {
    controlKey: "select",
    field: "direction",
    isRequired: false,
    label: "卡片图标与标题排列方式",
    items: [
      { label: "垂直排列", value: "col" },
      { label: "水平排列", value: "row" },
    ],
    desc: "仅用于翻转卡片，默认垂直排列",
    default: "col",
  },
  {
    field: "modalTitle",
    isRequired: false,
    label: "更多站点弹窗标题",
  },
  {
    field: "modalTips",
    isRequired: false,
    label: "更多站点弹窗说明",
  },
  {
    controlKey: "checkbox",
    field: "$boolean",
    isRequired: false,
    label: "站点显示与交互",
    items: [
      { label: "隐藏站点列表", value: "hidden" },
      {
        label: "悬停时模糊其他卡片",
        value: "hoverBlur",
        desc: "仅用于默认卡片",
      },
      {
        label: "悬停时缩小其他卡片",
        value: "hoverScale",
        desc: "仅用于默认卡片",
      },
      { label: "悬停时翻转卡片", value: "hoverFlip", desc: "仅用于翻转卡片" },
      {
        label: "启用更多站点弹窗",
        value: "modal",
        desc: "在站点链接中留空一项地址，该项会成为入口，后续站点显示在弹窗中。",
      },
    ],
    default: ["hoverFlip"],
  },
];

const subTitleRules: RuleItem[] = [
  {
    controlKey: "select",
    field: "loading",
    isRequired: false,
    label: "文字入场动画",
    items: [
      { label: "无动画", value: "none" },
      { label: "波浪渐入", value: "wave" },
    ],
    default: "none",
  },
  {
    field: "typingGap",
    isRequired: false,
    label: "一言停留时间（秒）",
    desc: "循环打字时，默认停留 10 秒，最短 3 秒",
    controlProps: {
      type: "number",
      min: 3,
      step: "0.5",
    },
    default: 10,
  },
  {
    controlKey: "select",
    field: "style",
    isRequired: false,
    label: "文字显示方式",
    items: [
      { label: "主页副标题", value: "default" },
      { label: "个人介绍", value: "desc" },
    ],
    default: "default",
    desc: "横向布局可选个人介绍，竖向布局始终显示主页副标题",
  },
  {
    field: "desc",
    isRequired: false,
    label: "介绍正文",
    desc: "选择个人介绍后显示在标题下方，用英文分号（;）换行",
  },
  {
    field: "content",
    isRequired: false,
    label: "介绍标题",
    desc: "选择个人介绍后以大字显示，用英文分号（;）换行",
  },
  {
    field: "gapDelay",
    isRequired: false,
    label: "逐字渐入间隔（秒）",
    controlProps: {
      type: "number",
      step: "0.01",
    },
    default: 0.05,
    desc: "波浪渐入时每个字之间的间隔，默认 0.05 秒",
  },
  {
    controlKey: "checkbox",
    field: "$boolean",
    isRequired: false,
    label: "副标题与一言效果",
    items: [
      { label: "爱心图标", value: "heart" },
      { label: "一言打字效果", value: "typing" },
      { label: "循环切换一言", value: "loopTyping", desc: "需开启打字效果" },
      { label: "文字阴影", value: "shadow" },
      { label: "显示打字光标", value: "typingCursor", desc: "需开启打字效果" },
      { label: "显示一言出处", value: "showFrom" },
    ],
    default: ["heart", "typingCursor", "showFrom"],
  },
];

const socialRules: RuleItem[] = [
  {
    controlKey: "select",
    field: "loading",
    isRequired: false,
    label: "社媒图标入场动画",
    items: [
      { label: "无动画", value: "default" },
      { label: "波浪渐入", value: "wave" },
    ],
    default: "default",
  },
  {
    controlKey: "checkbox",
    field: "$boolean",
    isRequired: false,
    label: "图标效果",
    items: [{ label: "持续播放涟漪动画", value: "ripple" }],
    default: ["ripple"],
  },
];

const slidersRules: RuleItem[] = [
  {
    field: "title",
    isRequired: false,
    label: "技能区标题",
    desc: "留空时隐藏标题",
  },
  {
    field: "color",
    isRequired: false,
    label: "进度条默认颜色",
    default: "#fff",
  },
  {
    field: "column",
    isRequired: false,
    label: "每行最多显示的列数",
    desc: "可填 2 至 4，手机上自动改为单列",
    controlProps: {
      type: "number",
      min: 2,
      max: 4,
    },
    default: 2,
  },
  {
    controlKey: "checkbox",
    field: "$boolean",
    isRequired: false,
    label: "技能显示",
    items: [{ label: "隐藏技能区", value: "hidden" }],
  },
  {
    controlKey: "list",
    field: "data",
    isRequired: false,
    label: "技能",
    items: [
      { label: "技能名称", value: "title", controlKey: "input" },
      { label: "进度条颜色", value: "color", controlKey: "input" },
      {
        label: "熟练度（0 至 100）",
        value: "value",
        controlKey: "input",
        controlProps: {
          type: "number",
          min: 0,
          max: 100,
        },
      },
      { label: "图标链接", value: "icon", controlKey: "input" },
    ],
  },
];

const resourcesRules: RuleItem[] = [
  {
    field: "css",
    isRequired: false,
    label: "自定义样式表地址（CSS）",
    transform: resourceLinks,
    default: [],
    desc: "多个文件地址用英文分号（;）隔开",
  },
  {
    field: "js",
    isRequired: false,
    label: "自定义脚本地址（JavaScript）",
    transform: resourceLinks,
    default: [],
    desc: "多个文件地址用英文分号（;）隔开",
  },
  {
    field: "bodyHtml",
    isRequired: false,
    label: "主页附加内容（HTML）",
    controlKey: "textarea",
    controlProps: {
      type: "textarea",
    },
    desc: "填写 HTML 代码，内容会显示在主页正文之后",
  },
];

export const AppRules = [
  { title: "主要设置", rules: mainRules },
  { title: "样式设置", rules: globalStyleRules, field: "globalStyle" },
  { title: "头像设置", rules: avatarRules, field: "avatarConfig" },
  { title: "布局设置", rules: layoutRules, field: "layoutConfig" },
  { title: "背景设置", rules: bgRules, field: "bgConfig" },
  { title: "底部设置", rules: footerRules, field: "footer" },
  { title: "站点设置", rules: sitesRules, field: "sitesConfig" },
  { title: "标题设置", rules: subTitleRules, field: "subTitleConfig" },
  { title: "社媒设置", rules: socialRules, field: "socialConfig" },
  { title: "技能设置", rules: slidersRules, field: "sliders" },
  { title: "资源设置", rules: resourcesRules, field: "resources" },
];
