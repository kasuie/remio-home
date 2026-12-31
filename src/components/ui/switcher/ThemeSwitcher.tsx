/*
 * @Author: kasuie
 * @Date: 2024-06-04 10:29:21
 * @LastEditors: kasuie
 * @LastEditTime: 2024-08-17 21:17:44
 * @Description:
 */
"use client";
import { useTheme } from "next-themes";
import { Moon, Sun } from "@kasuie/icon";
import { motion } from "framer-motion";

export const ThemeSwitcher = ({
  className = "relative",
  size = 8,
  motions,
}: {
  className?: string;
  size?: number;
  motions?: object;
}) => {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <motion.label
      {...motions}
      className={`mio-control z-10 grid size-11 cursor-pointer place-items-center rounded-full ${className}`}
    >
      <input
        role="switch"
        aria-label="深色模式"
        className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0"
        checked={resolvedTheme === "dark"}
        onChange={(event) => setTheme(event.target.checked ? "dark" : "light")}
        type="checkbox"
      />
      <span aria-hidden="true" className="peer-checked:hidden">
        <Sun size={size * 2 + 2} />
      </span>
      <span aria-hidden="true" className="hidden peer-checked:block">
        <Moon size={size * 2 + 2} />
      </span>
    </motion.label>
  );
};
