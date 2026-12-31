/*
 * @Author: kasuie
 * @Date: 2024-06-13 14:17:37
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-13 15:13:45
 * @Description: 
 */
"use client";
import {
  Select as HeroSelect,
  SelectItem,
  type SelectProps as HeroSelectProps,
} from "@heroui/select";
import type { ItemsItem } from "@/lib/rules";

type SelectProps = Omit<HeroSelectProps<ItemsItem>, "children">;

// 分组和表单的菜单都挂在 body 下，统一使用站点字体和深色玻璃底。
export const Select = ({ classNames, ...props }: SelectProps) => (
  <HeroSelect<ItemsItem>
    {...props}
    classNames={{
      popoverContent:
        "mio-fonts dark rounded-xl border border-white/15 bg-zinc-900/95 text-white shadow-lg backdrop-blur-lg [color-scheme:dark]",
      listbox: "text-white [&_[role=option]]:min-h-11",
      ...classNames,
    }}
  >
    {/* HeroUI 用 key 对应 selectedKeys，显示名称变化时仍能选中原来的值。 */}
    {(item) => <SelectItem key={item.value}>{item.label}</SelectItem>}
  </HeroSelect>
);
