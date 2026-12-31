"use client";
import { ThemeProvider } from "next-themes";
import { useEffect } from "react";
import StyledRegistry from "./StyleJsxProvider";

export function AppProviders({
  children,
  ver,
  forcedTheme,
}: {
  children: React.ReactNode;
  ver: string;
  forcedTheme?: "light" | "dark";
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        console.warn("离线缓存注册失败，仍可在线访问主页");
      });
    }
    // 两个 %c 分别给项目名和 GitHub 链接设置控制台样式。
    console.log(
      `\n %c Remio-home${
        ver ? " v" + ver : ""
      } By kasuie %c https://github.com/kasuie`,
      "color:#555;background:linear-gradient(to right, #a8edea 0%, #fed6e3 100%);padding:5px 0;",
      "color:#fff;background:#fff;padding:5px 10px 5px 0px;"
    );
  }, [ver]);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      forcedTheme={forcedTheme}
      enableSystem
    >
      <StyledRegistry>{children}</StyledRegistry>
    </ThemeProvider>
  );
}
