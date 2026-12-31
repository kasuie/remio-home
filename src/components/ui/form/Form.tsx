/*
 * @Author: kasuie
 * @Date: 2024-06-13 11:03:00
 * @LastEditors: kasuie
 * @LastEditTime: 2024-07-05 17:51:44
 * @Description:
 */
"use client";
import { Input } from "../input/Input";
import { Radio } from "../radio/Radio";
import { Select } from "../select/Select";
import { Checkbox } from "../checkbox/Checkbox";
import { getSelectionKey, type RuleItem } from "@/lib/rules";
import { FormList } from "./FormList";
import { Textarea } from "../textarea/Textarea";

export interface FormObj {
  [key: string]: any;
}

const fieldLabel = "text-sm font-medium text-white";
const fieldHint =
  "text-xs leading-5 text-[var(--editor-secondary)] [overflow-wrap:anywhere]";
// 玻璃效果由外层面板统一处理，输入框只叠加深色底和焦点提示。
const fieldBox = "editor-field min-h-11 shadow-none";

// 标题固定在输入框上方。手机上使用 16px 字号，避免 iOS 聚焦输入框时自动放大页面。
const inputProps = {
  labelPlacement: "outside-top",
  variant: "bordered",
  classNames: {
    label: fieldLabel,
    description: fieldHint,
    helperWrapper: "px-0 pb-0",
    input:
      "min-w-0 text-base text-white placeholder:text-white/60 group-data-[has-value=true]:text-white md:text-sm",
    inputWrapper:
      fieldBox +
      " group-data-[focus=true]:ring-1 group-data-[focus=true]:ring-[var(--editor-accent)]",
    trigger:
      fieldBox +
      " ring-[var(--editor-accent)] data-[focus=true]:ring-1 data-[open=true]:ring-1",
    value: "truncate text-sm text-white group-data-[has-value=true]:text-white",
  },
};

const choiceProps = {
  color: "primary",
  classNames: {
    label: fieldLabel,
    description: fieldHint,
    wrapper: "editor-group gap-x-4 gap-y-1 px-3",
  },
};

export const Form = ({
  className = "",
  rules,
  form,
  controlProps,
  transform: expandBooleans = true,
  onMerge,
}: {
  className?: string;
  title?: string;
  rules?: Array<RuleItem>;
  form?: FormObj;
  controlProps?: FormObj;
  transform?: boolean;
  onMerge?: (patch: FormObj) => void;
}) => {
  return (
    <div
      className={
        "grid min-w-0 grid-cols-1 items-start gap-5 md:grid-cols-2 " + className
      }
    >
      {rules?.map(
        ({
          field,
          default: defaultValue,
          transform,
          controlKey,
          items = [],
          desc,
          controlProps: fieldProps,
          ...others
        }) => {
          const choice = controlKey === "radio" || controlKey === "checkbox";
          const fullWidth =
            controlKey === "textarea" || controlKey === "checkbox";
          const props = {
            ...(choice ? choiceProps : inputProps),
            ...others,
            ...controlProps,
            ...fieldProps,
            description: desc,
            className: fullWidth ? "col-span-full min-w-0" : "min-w-0",
          };
          // 默认值只用于显示，编辑时仅回传当前字段，保留其他布局的配置。
          const value = form?.[field] ?? defaultValue;
          const update = (next: unknown) => onMerge?.({ [field]: next });

          switch (controlKey) {
            case "select":
            case "radio": {
              const key = getSelectionKey(
                { field, items, default: defaultValue },
                value
              );
              const choose = (next: string) =>
                update(transform ? transform(next) : next);
              return controlKey === "radio" ? (
                <Radio
                  {...props}
                  key={field}
                  value={key}
                  items={items}
                  onValueChange={choose}
                />
              ) : (
                <Select
                  {...props}
                  key={field}
                  selectedKeys={key ? [key] : []}
                  items={items}
                  onSelectionChange={(keys) => {
                    if (typeof keys === "string") return;
                    const [next] = Array.from(keys);
                    if (next != null) choose(String(next));
                  }}
                />
              );
            }
            case "checkbox": {
              const group = expandBooleans && field.includes("$boolean");
              const defaults = Array.isArray(value) ? value : [];
              const fields = items.map((item) => item.value);
              // 布尔组由多个独立字段组成，只有缺省时才使用默认勾选项。
              const selected = group
                ? fields.filter(
                    (name) => form?.[name] ?? defaults.includes(name)
                  )
                : defaults;
              return (
                <Checkbox
                  {...props}
                  key={field}
                  value={selected}
                  items={items}
                  onValueChange={(next: string[]) => {
                    if (!group) return update(next);
                    onMerge?.(
                      Object.fromEntries(
                        fields.map((name) => [name, next.includes(name)])
                      )
                    );
                  }}
                />
              );
            }
            case "list": {
              const rows: FormObj[] = Array.isArray(value) ? value : [];
              return (
                <FormList
                  key={field}
                  title={props.label}
                  controlProps={{
                    ...inputProps,
                    ...controlProps,
                    ...fieldProps,
                  }}
                  rules={items}
                  data={rows}
                  onProxy={(action, index) => {
                    if (action === "add") update([...rows, {}]);
                    if (action === "del" && index != null) {
                      update(rows.filter((_, i) => i !== index));
                    }
                  }}
                  onChange={(index, column, next) => {
                    // 复制修改的行，避免直接改动父组件持有的原始配置。
                    const copy = rows.slice();
                    copy[index] = { ...rows[index], [column]: next };
                    update(copy);
                  }}
                />
              );
            }
            case "textarea":
              return (
                <Textarea
                  {...props}
                  key={field}
                  value={value ?? ""}
                  onValueChange={update}
                />
              );
            default: {
              const input = transform ? transform(value, true) : value;
              return (
                <Input
                  {...props}
                  key={field}
                  value={String(input ?? "")}
                  onValueChange={(text: string) => {
                    const next = transform ? transform(text) : text;
                    update(
                      props.type === "number" && text !== "" ? +next : next
                    );
                  }}
                />
              );
            }
          }
        }
      )}
    </div>
  );
};
