import type { LayoutContent } from "@/layouts/content";
import { getMotion } from "@/lib/motion";
import { Avatar } from "../ui/image/Avatar";
import { TextEffect } from "../effect/TextEffect";
import { HoriTextEffect } from "../effect/HoriTextEffect";
import { SocialIcons } from "../social-icons/SocialIcons";
import { Links } from "../links/Links";
import { Sliders } from "../sliders/Sliders";

// 这些区块在服务端组装，只把各自需要的字段交给交互组件。布局可以自由排列或单独替换它们。
type BlockProps = { content: LayoutContent; className?: string };

export function ProfileAvatar({
  content,
  horizontal,
}: BlockProps & { horizontal?: boolean }) {
  const { name, avatarConfig, istTransition } = content;
  const { style, src, hidden, ...avatar } = avatarConfig;
  if (hidden || !src) return null;
  return (
    <Avatar
      {...avatar}
      preload
      isShowMotion
      alt={name}
      src={src}
      size={avatar.size || 150}
      layoutStyle={horizontal ? "horizontal" : undefined}
      motions={getMotion(
        content.entranceGap,
        horizontal ? 1 : 0,
        0,
        istTransition,
        horizontal && !avatar.aloneRight ? "toTop" : "toBottom"
      )}
      animateStyle={style}
      className={horizontal ? "[@media(max-width:768px)]:mx-auto" : undefined}
    />
  );
}

export function Intro({
  content,
  allowDescription,
}: BlockProps & { allowDescription?: boolean }) {
  const { subTitle, subTitleConfig, istTransition } = content;
  if (
    allowDescription &&
    subTitleConfig.style === "desc" &&
    (subTitleConfig.content || subTitleConfig.desc)
  ) {
    return <HoriTextEffect {...subTitleConfig} />;
  }
  return subTitle ? (
    <TextEffect
      {...subTitleConfig}
      text={subTitle}
      motions={getMotion(content.entranceGap, 1, 0.2, istTransition)}
    />
  ) : null;
}

export function Social({
  content,
  delay,
  className,
}: BlockProps & { delay?: number }) {
  if (!content.links.length) return null;
  return (
    <SocialIcons
      {...content.socialConfig}
      links={content.links}
      initialDelay={delay}
      warpClass={className}
      motions={getMotion(content.entranceGap, 2, 0.2, content.istTransition)}
    />
  );
}

const showSites = (content: LayoutContent) =>
  !content.sitesConfig.hidden && content.staticSites.length > 0;
const showSkills = (content: LayoutContent) =>
  !content.sliders?.hidden && !!content.sliders?.data?.length;
export const hasDetails = (content: LayoutContent) =>
  showSites(content) || showSkills(content);

export function Sites({ content, className }: BlockProps) {
  if (!showSites(content)) return null;
  return (
    <div className={className}>
      <Links
        sitesConfig={content.sitesConfig}
        staticSites={content.staticSites}
        modalSites={content.modalSites}
        cardStyle={content.cardStyle}
        motions={getMotion(content.entranceGap, 3, 0.2, content.istTransition)}
      />
    </div>
  );
}

export function Skills({ content, className }: BlockProps) {
  if (!showSkills(content)) return null;
  return (
    <div className={className}>
      <Sliders
        {...content.sliders}
        cardStyle={content.cardStyle}
        motions={getMotion(content.entranceGap, 4, 0.2, content.istTransition)}
      />
    </div>
  );
}
