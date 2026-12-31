"use client";
import { HeroUIProvider } from "@heroui/system";
import { useRouter } from "next/navigation";
import "./editor.css";

// 只有编辑器和验证页使用 HeroUI 表单，普通访客无需加载这部分脚本。
export default function ConfigLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  return <HeroUIProvider navigate={router.push}>{children}</HeroUIProvider>;
}
