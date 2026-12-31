import type { LayoutConfig } from "@/config/config";

export interface LayoutDefinition {
  // id 会写入配置文件。发布后改显示名称只需改 label，保留 id 才能读回旧设置。
  id: string;
  label: string;
  // 每个字段对应后台的一个下拉框。没有专属设置的布局可以省略 fields。
  fields?: {
    field: string;
    label: string;
    default: string | number;
    choices: { label: string; value: string | number }[];
  }[];
}

// 读到尚未安装的布局时暂用竖版。保留原 ID 和选项，装回布局后仍能使用。
export function selectLayout<T extends LayoutDefinition>(
  layouts: T[],
  style?: string
) {
  return (
    layouts.find((layout) => layout.id === style) ??
    layouts.find((layout) => layout.id === "vertical")!
  );
}

export function resolveOptions(
  layout: LayoutDefinition,
  config?: LayoutConfig
) {
  const stored = config?.options?.[layout.id];
  const options: Record<string, string | number> = {};
  for (const { field, choices, default: fallback } of layout.fields ?? []) {
    // 下拉框的键是字符串，按选项声明恢复为原类型，例如把 “3” 还原为数字 3。
    const choice = choices.find(
      (item) => String(item.value) === String(stored?.[field])
    );
    options[field] = choice?.value ?? fallback;
  }
  return options;
}

export function patchLayoutOptions(
  config: LayoutConfig,
  layout: LayoutDefinition,
  patch: Record<string, unknown>
): LayoutConfig {
  const { options } = config;
  const current = options?.[layout.id];
  const next = { ...current, ...patch };
  const resolved = resolveOptions(layout, { options: { [layout.id]: next } });
  // 只更新本次编辑的字段。别的布局和新版扩展字段都原样保留。
  for (const field of Object.keys(patch)) next[field] = resolved[field];
  return { ...config, options: { ...options, [layout.id]: next } };
}
