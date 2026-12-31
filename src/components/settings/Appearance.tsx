import { useEffect, useState, type CSSProperties } from "react";
import { Check, Home, Play, Reset } from "@kasuie/icon";
import { Button } from "@heroui/button";
import type { AppConfig } from "@/config/config";
import {
  defaultAppearance,
  getAppearance,
  homeRevealOptions,
  isBackgroundColor,
  loaderOptions,
  loaderTransitionOptions,
  type LoaderVariant,
} from "@/config/appearance";
import { Loader } from "../ui/loader/Loader";
import { LoaderOverlay } from "../ui/loader/LoaderOverlay";
import { Select } from "../ui/select/Select";

const presets = [
  ["纯黑", defaultAppearance.backgroundColor],
  ["深蓝", "#1e293b"],
  ["松绿", "#134e4a"],
  ["靛青", "#3730a3"],
  ["紫罗兰", "#6d28d9"],
  ["玫瑰", "#9f3559"],
  ["浅紫", "#ede9fe"],
  ["纯白", "#ffffff"],
];

type Style = NonNullable<AppConfig["globalStyle"]>;

export function Appearance({
  value,
  onMerge,
}: {
  value?: Style;
  onMerge: (patch: Style) => void;
}) {
  const { loader, loaderTransition, homeReveal, backgroundColor, color } =
    getAppearance(value);
  const [playing, setPlaying] = useState<LoaderVariant | null>(null);
  const previewStyle = {
    "--mio-page-bg": backgroundColor,
    "--mio-page-color": color,
  } as CSSProperties;

  // 预览只在选中的卡片里运行。短暂停留后恢复开屏，方便反复比较。
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setPlaying(null), 1600);
    return () => window.clearTimeout(timer);
  }, [playing]);

  // 输入到一半的色值保留在草稿中，预览和系统取色器只使用有效颜色。
  const raw = value?.backgroundColor ?? defaultAppearance.backgroundColor;
  const invalid = !isBackgroundColor(raw);
  const changeColor = (next: string) => onMerge({ backgroundColor: next });

  return (
    <div>
      <div className="-mt-2 flex items-center justify-between">
        <span id="loader-label" className="text-[15px] font-semibold">
          开屏动画
        </span>
        <Button
          variant="light"
          isDisabled={!!playing}
          startContent={<Play size={15} />}
          className="-mr-2 h-11 min-w-0 gap-1 rounded-lg px-2 font-medium text-white/90 data-[hover=true]:bg-white/10"
          onPress={() => setPlaying(loader)}
        >
          预览过渡
        </Button>
      </div>
      <div
        role="radiogroup"
        aria-labelledby="loader-label"
        className="grid grid-cols-2 gap-3 sm:gap-4"
      >
        {loaderOptions.map(({ value: variant, label }) => (
          <label key={variant} className="group min-w-0 cursor-pointer">
            <input
              type="radio"
              name="loader"
              value={variant}
              className="peer sr-only"
              checked={variant === loader}
              onChange={() => {
                setPlaying(null);
                onMerge({ loader: variant });
              }}
            />
            <span className="editor-group block overflow-hidden transition-shadow group-hover:ring-1 group-hover:ring-white/40 peer-checked:ring-2 peer-checked:ring-[var(--editor-accent)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[var(--editor-accent)]">
              <span
                aria-hidden="true"
                style={previewStyle}
                className="relative flex h-[clamp(6rem,15dvh,8rem)] flex-col items-center justify-center gap-2 overflow-hidden bg-black/25 text-sm text-white sm:h-[clamp(7.75rem,calc(40dvh-10rem),12.5rem)]"
              >
                {/* 中途切换选项时重置预览，避免停在上一段过渡中。 */}
                <LoaderOverlay
                  key={[loader, loaderTransition, homeReveal].join("-")}
                  preview
                  ready={playing === variant}
                  transition={loaderTransition}
                  homeReveal={homeReveal}
                  loader={
                    <Loader
                      variant={variant}
                      compact
                      warpClass="size-full max-sm:scale-[.85] max-sm:[&>p]:hidden max-sm:[&>span]:hidden"
                    />
                  }
                >
                  <span className="mio-home-preview flex flex-col items-center gap-2">
                    <Home size={26} />
                    我的主页
                  </span>
                </LoaderOverlay>
              </span>
              <span className="flex items-center justify-between gap-1 border-t border-[var(--editor-line)] px-3 py-2.5 text-[15px] font-medium sm:px-4">
                {label}
                {variant === loader && (
                  <Check size={18} className="text-[var(--editor-accent)]" />
                )}
              </span>
            </span>
          </label>
        ))}
      </div>
      <div className="editor-group mt-4 px-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 border-b border-[var(--editor-line)] py-1.5 text-[15px]">
          <span id="transition-label" className="font-medium">
            开屏过渡
          </span>
          <div
            role="radiogroup"
            aria-labelledby="transition-label"
            className="flex flex-wrap gap-x-3 sm:gap-x-6"
          >
            {loaderTransitionOptions.map(({ value: option, label }) => (
              <label
                key={option}
                className="flex min-h-11 cursor-pointer items-center gap-1.5 text-sm"
              >
                <input
                  className="size-4 cursor-pointer accent-[var(--editor-accent)]"
                  type="radio"
                  name="loaderTransition"
                  value={option}
                  checked={option === loaderTransition}
                  onChange={() => {
                    setPlaying(null);
                    onMerge({ loaderTransition: option });
                  }}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
        {loaderTransition === "doors" && (
          <div className="flex items-center justify-between gap-2 border-b border-[var(--editor-line)] py-1.5">
            <span id="reveal-label" className="shrink-0 text-[15px] font-medium">
              主页入场
            </span>
            <Select
              aria-labelledby="reveal-label"
              className="max-w-44"
              variant="bordered"
              items={homeRevealOptions}
              selectedKeys={[homeReveal]}
              onSelectionChange={(keys) => {
                if (keys === "all") return;
                const option = homeRevealOptions.find(({ value }) =>
                  keys.has(value)
                );
                if (!option || option.value === homeReveal) return;
                setPlaying(null);
                onMerge({ homeReveal: option.value });
              }}
              classNames={{
                trigger:
                  "editor-field h-11 shadow-none ring-[var(--editor-accent)] data-[focus-visible=true]:ring-2 data-[open=true]:ring-1",
                value: "text-sm group-data-[has-value=true]:text-white",
              }}
            />
          </div>
        )}
        <div className="pb-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label
              className="text-[15px] font-medium"
              htmlFor="background-color"
            >
              全局背景色
            </label>
            <Button
              size="sm"
              variant="light"
              className="-mr-2 h-11 gap-1.5 rounded-lg px-2 text-sm text-white/90 data-[hover=true]:bg-white/10"
              startContent={<Reset size={14} />}
              onPress={() => changeColor(defaultAppearance.backgroundColor)}
            >
              恢复纯黑
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
            <div className="editor-field flex h-11 w-full items-center gap-2 px-2 sm:w-36 lg:w-44">
              <span
                className="relative size-7 shrink-0 overflow-hidden rounded-md border border-white/25"
                style={{ backgroundColor }}
              >
                <input
                  type="color"
                  aria-label="选择背景颜色"
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                  value={backgroundColor}
                  onChange={(event) => changeColor(event.target.value)}
                />
              </span>
              <input
                id="background-color"
                aria-invalid={invalid}
                aria-describedby="background-hint"
                className="aria-invalid:text-rose-200 min-w-0 flex-1 bg-transparent text-base uppercase outline-none sm:text-sm"
                autoComplete="off"
                spellCheck={false}
                value={raw}
                onChange={(event) => changeColor(event.target.value.trim())}
              />
            </div>
            <div className="grid w-full grid-cols-8 justify-items-center sm:w-auto sm:flex-1 lg:max-w-[420px]">
              {presets.map(([name, hex]) => (
                <button
                  key={hex}
                  type="button"
                  title={name}
                  aria-label={name}
                  aria-pressed={
                    !invalid && hex === backgroundColor.toLowerCase()
                  }
                  onClick={() => changeColor(hex)}
                  className="group grid h-11 w-full place-items-center rounded-lg focus-visible:outline-[var(--editor-accent)]"
                >
                  <span
                    style={{ backgroundColor: hex }}
                    className="size-6 rounded-md border border-white/25 transition-transform group-hover:scale-105 group-aria-pressed:ring-2 group-aria-pressed:ring-[var(--editor-accent)] group-aria-pressed:ring-offset-2 group-aria-pressed:ring-offset-[#16181a] min-[360px]:size-7 lg:size-8"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p
        id="background-hint"
        className={
          "mx-2 mt-2 text-[13px] leading-5 " +
          (invalid ? "text-rose-200" : "text-[var(--editor-secondary)]")
        }
      >
        {invalid
          ? "请输入三位或六位十六进制颜色，例如 #123 或 #112233。"
          : "开屏和主页共用底色。想用纯色，请在「背景设置」里清空背景地址。"}
      </p>
    </div>
  );
}
