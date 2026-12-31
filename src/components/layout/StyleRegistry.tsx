/*
 * @Author: kasuie
 * @Date: 2024-06-26 23:01:20
 * @LastEditors: kasuie
 * @LastEditTime: 2024-11-28 22:02:47
 * @Description:
 */
"use client";
import { AppConfig } from "@/config/config";
export default function StyleRegistry({
  globalStyle,
}: {
  globalStyle?: AppConfig["globalStyle"];
}) {
  const defaultFont = `
    @font-face {
      font-family: HYTMR;
      src: url("https://npm.elemecdn.com/fontcdn-ariasaka@1.0.0/HYTangMeiRen55W.woff2")
        format("woff2");
      font-weight: normal;
      font-style: normal;
      font-display: swap;
    }
  `;
  const { fonts, fallback } = globalStyle || {};

  if (fonts?.length || fallback) {
    const arr: string[] = [];
    const font = (fonts ?? []).reduce((prev, curr) => {
      if (curr?.name) arr.push(curr.name);
      return `
            @font-face {
                font-family: ${curr?.name};
                src: url("${curr?.src}");
                font-weight: normal;
                font-style: normal;
      font-display: swap;
            }
            ${prev}
        `;
    }, defaultFont);

    return (
      <style jsx global>{`
        ${font}
        .mio-fonts {
          font-family: ${arr.length
            ? [...arr, fallback].filter(Boolean).join(",")
            : fallback
            ? `HYTMR, ${fallback}`
            : fallback};
        }
      `}</style>
    );
  } else {
    return (
      <style jsx global>{`
        ${defaultFont}
        .mio-fonts {
          font-family: "HYTMR";
        }
      `}</style>
    );
  }
}
