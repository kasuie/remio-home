import { getPageConfig } from "@/lib/page-config";
import { getAppearance } from "@/config/appearance";
import { backgroundProps, getLayoutContent } from "@/layouts/content";
import { resolveOptions, selectLayout } from "@/layouts/options";
import { layouts } from "@/layouts/registry";
import { Loader } from "@/components/ui/loader/Loader";
import { HomeScreen } from "@/components/layout/HomeScreen";
import { getMotion } from "@/lib/motion";
import { Footer } from "@/components/layout/Footer";
import { Weather } from "@/components/weather/Weather";

export const revalidate = 0;

export default async function Home() {
  const config = await getPageConfig();
  const { layoutConfig, footer, globalStyle, resources } = config;
  const appearance = getAppearance(globalStyle);
  const layout = selectLayout(layouts, layoutConfig?.style);
  const Layout = await layout.load();
  const content = getLayoutContent(config);
  const motions = getMotion(content.entranceGap, 4, 0.2, content.istTransition);
  const { bodyHtml } = resources ?? {};

  return (
    <HomeScreen
      background={{
        ...backgroundProps(config),
        lightBackground: appearance.color === "#000000",
        theme: globalStyle?.theme,
        motions,
      }}
      avatar={content.avatarConfig.hidden ? undefined : content.avatarConfig.src}
      loader={<Loader variant={appearance.loader} warpClass="h-full" />}
      loaderTransition={appearance.loaderTransition}
      homeReveal={appearance.homeReveal}
    >
      {globalStyle?.weather && <Weather size={18} />}
      <Layout content={content} options={resolveOptions(layout, layoutConfig)} />
      {footer && <Footer motions={motions} footer={footer} />}
      {bodyHtml && (
        <section
          id="remio-bodyHtml"
          className="relative z-20"
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        ></section>
      )}
    </HomeScreen>
  );
}
