/*
 * @Author: kasuie
 * @Date: 2024-06-13 15:45:16
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-13 17:23:03
 * @Description:
 */
"use client";
import {
  CheckboxGroup,
  Checkbox as HeroCheckbox,
  type CheckboxGroupProps,
} from "@heroui/checkbox";
import type { ItemsItem } from "@/lib/rules";

export const Checkbox = ({
  items,
  orientation = "horizontal",
  ...props
}: CheckboxGroupProps & { items?: ItemsItem[] }) => (
  <CheckboxGroup orientation={orientation} {...props}>
    {items?.map(({ value, label, desc }) => (
      <HeroCheckbox
        key={value}
        value={value}
        classNames={{
          base: "m-0 min-h-11 max-w-full gap-2 py-1.5 pl-0 pr-2",
          wrapper:
            "me-0 shrink-0 rounded-sm bg-black/15 text-[var(--editor-on-accent)] before:rounded-sm before:border-white/60 after:rounded-sm after:bg-[var(--editor-accent)]",
          label: "text-sm text-white",
        }}
      >
        {label}
        {desc && (
          <span className="block text-xs leading-5 text-[var(--editor-secondary)]">
            {desc}
          </span>
        )}
      </HeroCheckbox>
    ))}
  </CheckboxGroup>
);
