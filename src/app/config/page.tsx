/*
 * @Author: kasuie
 * @Date: 2024-06-12 19:46:02
 * @LastEditors: kasuie
 * @LastEditTime: 2024-08-18 15:27:56
 * @Description:
 */
import { MainEffect } from "@/components/effect/MainEffect";
import { Settings } from "@/components/settings/Settings";
import { Loader } from "@/components/ui/loader/Loader";
import { Verify } from "@/components/verify/Verify";
import { getPageConfig } from "@/lib/page-config";
import { Encrypt } from "@/lib/utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backgroundProps } from "@/layouts/content";
import { layoutDefinitions } from "@/layouts/registry";
import { getAppearance } from "@/config/appearance";
import { defaultAppConfig } from "@/config/defaults";
import { Suspense, type CSSProperties } from "react";

export const revalidate = 0;

export default async function Config({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // 只有配置页需要验证。直接在服务端决定显示哪个表单，避免把 /config 重写到自身。
  const password = process.env.PASSWORD;
  if (!password) redirect("/");
  const [query, store, appConfig] = await Promise.all([
    searchParams,
    cookies(),
    getPageConfig(),
  ]);
  const token = store.get("accessToken")?.value;
  const verify =
    Object.hasOwn(query, "verify") || !token || token !== Encrypt(password);

  // 编辑时保留图片和轮播效果，但不自动播放主页的背景音乐。
  const { audio, ...background } = backgroundProps(appConfig);

  const appearance = getAppearance(appConfig.globalStyle);
  const style = {
    "--primary-color":
      appConfig.globalStyle?.primaryColor ||
      defaultAppConfig.globalStyle.primaryColor,
  } as CSSProperties;

  return (
    <Suspense
      fallback={
        <Loader
          variant={appearance.loader}
          warpClass="mio-backdrop fixed inset-0"
        />
      }
    >
      <div
        className="mio-editor relative z-[11] flex min-h-dvh w-full items-center justify-center dark"
        style={style}
        data-light-base={appearance.color === "#000000" || undefined}
      >
        {!verify ? (
          <Settings config={appConfig} layouts={layoutDefinitions} />
        ) : (
          <Verify />
        )}
      </div>
      <MainEffect {...background} />
    </Suspense>
  );
}
