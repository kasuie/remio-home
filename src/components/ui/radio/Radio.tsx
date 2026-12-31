/*
 * @Author: kasuie
 * @Date: 2024-06-13 14:17:37
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-13 15:10:45
 * @Description:
 */
"use client";
import {
  RadioGroup,
  Radio as HeroRadio,
  type RadioGroupProps,
} from "@heroui/radio";
import type { ItemsItem } from "@/lib/rules";

export const Radio = ({
  items,
  orientation = "horizontal",
  ...props
}: RadioGroupProps & { items?: ItemsItem[] }) => (
  <RadioGroup orientation={orientation} {...props}>
    {items?.map(({ value, label, desc }) => (
      <HeroRadio
        key={value}
        value={value}
        description={desc}
        classNames={{
          base: "m-0 min-h-11 max-w-full p-0",
          wrapper:
            "shrink-0 border-white/60 bg-black/15 group-data-[selected=true]:border-[var(--editor-accent)]",
          control: "bg-[var(--editor-accent)]",
          label: "text-sm text-white",
          description: "text-xs text-[var(--editor-secondary)]",
        }}
      >
        {label}
      </HeroRadio>
    ))}
  </RadioGroup>
);
