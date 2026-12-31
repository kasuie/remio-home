/*
 * @Author: kasuie
 * @Date: 2024-06-15 20:58:32
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-24 21:18:54
 * @Description:
 */
"use client";
import type { ItemsItem } from "@/lib/rules";
import { Select } from "../select/Select";
import { Input } from "../input/Input";
import type { FormObj } from "./Form";
import { Accordion, AccordionItem } from "@heroui/accordion";
import { Cross } from "@kasuie/icon";

interface FormListProps {
  className?: string;
  data?: FormObj[];
  rules?: Array<ItemsItem>;
  controlProps?: FormObj;
  title?: string;
  onChange?: (index: number, field: string, value: string | number) => void;
  onProxy?: (action: "add" | "del", index?: number) => void;
}

export const FormList = ({
  className,
  data = [],
  rules,
  controlProps,
  title = "条目",
  onChange,
  onProxy,
}: FormListProps) => {
  const renderCol = (
    {
      controlKey,
      desc,
      value: field,
      label,
      controlProps: _props,
      ...others
    }: ItemsItem,
    row: FormObj,
    index: number
  ) => {
    const props = {
      ...others,
      ...controlProps,
      ..._props,
      label,
      description: desc,
      className: "min-w-0",
    };
    switch (controlKey) {
      case "select": {
        const key = String(row?.[field] ?? "");
        return (
          <Select
            {...props}
            key={field}
            selectedKeys={key ? [key] : []}
            onSelectionChange={(keys) => {
              if (typeof keys === "string") return;
              const [next] = Array.from(keys);
              if (next != null) onChange?.(index, field, String(next));
            }}
          />
        );
      }
      default:
        return (
          <Input
            {...props}
            key={field}
            value={String(row?.[field] ?? "")}
            onValueChange={(val: string) => {
              const value = props.type === "number" && val !== "" ? +val : val;
              onChange?.(index, field, value);
            }}
          />
        );
    }
  };

  return (
    <Accordion
      className={"editor-group col-span-full min-w-0 px-4 " + (className ?? "")}
    >
      <AccordionItem
        aria-label={title}
        classNames={{
          trigger: "min-h-12 py-3",
          title: "flex items-center gap-2 text-sm font-semibold text-white",
          indicator: "text-[var(--editor-secondary)]",
          content: "border-t border-[var(--editor-line)] pb-4 pt-2",
        }}
        title={
          <>
            {title}
            <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium tabular-nums text-[var(--editor-secondary)]">
              {data.length}
            </span>
          </>
        }
      >
        {/* 每项都有自己的字段名，手机上即使换成单列也能看清正在编辑哪一项。 */}
        <ul className="divide-y divide-[var(--editor-line)]">
          {data.map((row, index) => (
            <li key={index} className="not-first:pt-2 pb-5">
              <div className="mb-2 flex min-w-0 items-center gap-2">
                <span className="shrink-0 text-xs font-medium tabular-nums text-[var(--editor-secondary)]">
                  第 {index + 1} 项
                </span>
                <span className="truncate text-sm font-medium text-white">
                  {String(row.title || row.name || "")}
                </span>
                <button
                  type="button"
                  aria-label={"删除" + title + "第 " + (index + 1) + " 项"}
                  className="ml-auto inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-sm text-red-200 hover:bg-red-500/15 focus-visible:outline-2 focus-visible:outline-red-300"
                  onClick={() => onProxy?.("del", index)}
                >
                  <Cross size={14} />
                  删除
                </button>
              </div>
              <div
                role="group"
                aria-label={title + "第 " + (index + 1) + " 项"}
                className="grid grid-cols-1 items-start gap-4 md:grid-cols-2"
              >
                {rules?.map((col) => renderCol(col, row, index))}
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--editor-line)] bg-white/5 text-sm font-medium text-[var(--editor-accent)] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[var(--editor-accent)]"
          onClick={() => onProxy?.("add")}
        >
          <span aria-hidden="true" className="text-lg leading-none">
            +
          </span>
          新增{title}
        </button>
      </AccordionItem>
    </Accordion>
  );
};
