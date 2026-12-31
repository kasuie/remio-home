/*
 * @Author: kasuie
 * @Date: 2024-05-20 19:31:13
 * @LastEditors: kasuie
 * @LastEditTime: 2024-11-28 20:57:07
 * @Description:
 */
import type { Config } from "tailwindcss";
import { heroui } from "@heroui/theme/plugin";

const config: Config = {
  theme: {
    extend: {
      keyframes: {
        "mio-pulse": {
          "0%": { opacity: "100" },
          "50%": { opacity: "0" },
          "100%": { opacity: "100" },
        },
        "mio-rotation": {
          "0%": { transform: "rotateZ(0deg)" },
          "100%": { transform: "rotateZ(360deg)" },
        },
        "mio-floating": {
          "0%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(10px)" },
          "100%": { transform: "translateY(0px)" },
        },
        "mio-ping": {
          "0%": { transform: "scale(1)", opacity: "0.13" },
          "50%": { transform: "scale(1.4)", opacity: "0.1" },
          "100%": { transform: "scale(1.8)", opacity: "0" },
        },
        "mio-bg-top": {
          "0%": {
            transform: "scale(1) translateY(0)",
            transformOrigin: "50% 16%",
          },
          "100%": {
            transform: "scale(1.25) translateY(-15px)",
            transformOrigin: "top",
          },
        },
        "mio-bg-bottom": {
          "0%": {
            transform: "scale(1) translateY(0)",
            transformOrigin: "50% 84%",
          },
          "100%": {
            transform: "scale(1.25) translateY(15px)",
            transformOrigin: "bottom",
          },
        },
        "mio-bg-right": {
          "0%": {
            transform: "scale(1) translate(0, 0)",
            transformOrigin: "50% 84%",
          },
          "100%": {
            transform: "scale(1.25) translateX(20px)",
            transformOrigin: "right",
          },
        },
        "mio-bg-left": {
          "0%": {
            transform: "scale(1) translate(0, 0)",
            transformOrigin: "16% 50%",
          },
          "100%": {
            transform: "scale(1.25) translate(-20px, 15px)",
            transformOrigin: "left",
          },
        },
        "mio-fade-out": {
          "0%": { opacity: "100" },
          "100%": { opacity: "0" },
        },
      },
      transitionTimingFunction: {
        "mio-tooltip": "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
      },
      boxShadow: {
        "mio-link":
          "0 2px 4px 0 rgba(136, 144, 195, 0.2), 0 5px 15px 0 rgba(37, 44, 97, 0.15)",
      },
      colors: {
        "mio-main": "hsl(var(--mio-background))",
        "mio-bg": "rgba(var(--mio-bg))",
        "mio-content": "rgba(var(--mio-text-default))",
      },
      textColor: {
        "mio-text-color": "rgba(var(--mio-text-color))",
        "mio-text-default": "hsl(var(--mio-foreground))",
      },
    },
  },
  // 保留现有的 --mio-* 变量，让配置页设置的主题色继续作用于表单。
  plugins: [heroui({ prefix: "mio" })],
};
export default config;
