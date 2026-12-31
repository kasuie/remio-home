import {
  AlignJustify,
  AlignLeft,
  Globe,
  Home,
  Image as Picture,
  Palette,
  Person,
  Ranking,
  Setting,
  Share,
  Star,
  PinTop,
} from "@kasuie/icon";
import { useEffect, useState } from "react";
import { AppRules } from "@/lib/rules";
import { Select } from "../ui/select/Select";

// 导航只管理标题和说明，真正的字段定义仍由 AppRules 和布局注册表提供。
const sections = {
  main: [Home, "编辑站点信息、社媒链接和站点链接。"],
  globalStyle: [Palette, "设置主题色、字体和天气显示。"],
  avatarConfig: [Person, "调整头像大小、形状和交互效果。"],
  layoutConfig: [AlignJustify, "切换布局时会保留其他布局的专属设置。"],
  bgConfig: [Picture, "电脑和手机可以分别使用图片、视频或纯色背景。"],
  footer: [PinTop, "设置页脚文字、链接和备案信息。"],
  sitesConfig: [Globe, "调整站点卡片与弹窗。链接内容在「主要设置」中编辑。"],
  subTitleConfig: [AlignLeft, "自定义简介、逐字动画和一言的显示方式。"],
  socialConfig: [Share, "设置图标的出现方式。社媒链接在「主要设置」中编辑。"],
  sliders: [Ranking, "添加技能，并设置每项的颜色和掌握程度。"],
  resources: [Setting, "添加自定义样式、脚本和 HTML。请只使用可信的资源。"],
} as const;

export const groups = [
  {
    id: "appearance",
    title: "开屏与底色",
    field: "globalStyle",
    rules: [],
    icon: Star,
    description: "设置访客打开主页时看到的动画和底色。",
  },
  ...AppRules.map((group) => {
    const id = group.field ?? "main";
    const [icon, description] = sections[id as keyof typeof sections] ?? [
      Setting,
      "",
    ];
    return { ...group, id, icon, description };
  }),
];

// 手机菜单和桌面侧栏共用分组编号，切换屏幕宽度时仍停在当前分组。
const groupOptions = groups.map(({ id, title }) => ({
  value: id,
  label: title,
}));

export function Navigation({
  active,
  select,
}: {
  active: string;
  select: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  // 菜单挂在 body 下，切到桌面侧栏时，隐藏触发按钮不会自动关掉菜单。
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 48rem)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open]);

  return (
    <nav
      aria-label="配置分组"
      className="editor-glass mio-scroll shrink-0 shadow-mio-link md:w-48 md:overflow-y-auto md:p-3 lg:w-[218px]"
    >
      <Select
        aria-label="设置分组"
        className="md:hidden"
        items={groupOptions}
        isOpen={open}
        onOpenChange={setOpen}
        selectedKeys={[active]}
        onSelectionChange={(keys) => {
          // 再点当前分组时 HeroUI 会传回空集合，只收起菜单，保留原分组。
          if (keys === "all") return;
          const [id] = keys;
          if (typeof id === "string") select(id);
        }}
        startContent={
          <span
            aria-hidden="true"
            className="shrink-0 text-sm text-[var(--editor-secondary)]"
          >
            设置分组
          </span>
        }
        variant="bordered"
        scrollShadowProps={{ style: { maxHeight: "min(50dvh, 22rem)" } }}
        classNames={{
          trigger:
            "h-11 min-h-11 rounded-2xl border-0 shadow-none ring-[var(--editor-accent)] data-[focus-visible=true]:ring-2 data-[open=true]:ring-1",
          value:
            "truncate text-right text-base group-data-[has-value=true]:text-white",
          listboxWrapper: "overscroll-contain",
        }}
      />
      <div className="hidden md:block">
        {groups.map(({ id, title, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={active === id ? "page" : undefined}
            onClick={() => select(id)}
            className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-white/85 transition-colors hover:bg-white/10 focus-visible:outline-[var(--editor-accent)] aria-[current=page]:bg-white/10 aria-[current=page]:font-semibold aria-[current=page]:text-white aria-[current=page]:[&_svg]:text-[var(--editor-accent)]"
          >
            <Icon size={17} aria-hidden="true" />
            {title}
          </button>
        ))}
      </div>
    </nav>
  );
}
