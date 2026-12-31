/*
 * @Author: kasuie
 * @Date: 2024-05-22 19:32:38
 * @LastEditors: kasuie
 * @LastEditTime: 2026-04-28 15:25:40
 * @Description:
 */
"use client";
import { DefaultCard } from "@/components/cards/DefaultCard";
import useModal from "@/components/ui/modal/useModal";
import { Modal } from "@/components/ui/modal/Modal";
import Link from "next/link";
import { clsx } from "@kasuie/utils";
import type { Site, SitesConfig } from "@/config/config";
import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";

const FlipCard = dynamic(
  async () => (await import("../cards/FlipCard")).FlipCard
);

export function Links({
  staticSites,
  modalSites,
  cardStyle,
  sitesConfig = {
    hoverScale: true,
    hoverBlur: true,
    modal: true,
  },
  motions = {},
}: {
  cardStyle: CSSProperties;
  staticSites: Array<Site>;
  modalSites: Array<Site>;
  sitesConfig?: SitesConfig;
  motions?: object;
}) {
  // 空 URL 是“更多”的分隔项。入口和弹窗共用条件，避免没有内容时锁住滚动。
  const canOpen = !!sitesConfig.modal && modalSites.some((site) => site.url);
  const { isVisible, openModal, closeModal } = useModal(canOpen);
  // 关闭按钮下方可能正好有链接。等鼠标再次移动才恢复悬停，避免关窗时卡片突然缩放。
  const [pauseHover, setPauseHover] = useState(false);

  const linkItem = (item: Site, key: number, outer = true) => {
    if (!item.url && (!outer || !canOpen)) return null;

    const style = outer ? cardStyle : undefined;
    const card =
      sitesConfig.cardStyle === "flip" ? (
        <FlipCard
          data={item}
          outer={outer}
          style={style}
          warpClass="!min-w-0"
          direction={sitesConfig.direction}
          hoverFlip={sitesConfig.hoverFlip}
        />
      ) : (
        <DefaultCard
          data={item}
          outer={outer}
          style={style}
          hoverScale={sitesConfig.hoverScale}
          hoverBlur={sitesConfig.hoverBlur}
        />
      );

    return (
      <div
        key={key}
        title={item.title}
        className={clsx("flex cursor-pointer flex-col justify-center", {
          "sm:mio-col-2 md:mio-col-2 lg:mio-col-3 xl:mio-col-4 min-w-[min(215px,100%)] basis-11/12":
            outer,
          "min-w-0": !outer,
        })}
      >
        {item.url ? (
          <Link
            href={item.url}
            className="mio-site block h-full w-full rounded-2xl"
            target="_blank"
          >
            {card}
          </Link>
        ) : (
          <button
            type="button"
            aria-label={item.title || "更多站点"}
            aria-haspopup="dialog"
            onClick={(event) => {
              setPauseHover(true);
              openModal(event);
            }}
            className="mio-site h-full w-full rounded-2xl text-left"
          >
            {card}
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <motion.div
        {...motions}
        className={clsx(
          "z-[1] mt-3 flex w-full min-w-0 flex-wrap justify-evenly gap-x-4 gap-y-6 md:mt-8",
          { "group/links": !pauseHover }
        )}
        onPointerMove={pauseHover ? () => setPauseHover(false) : undefined}
      >
        {staticSites.map((v, index) => linkItem(v, index))}
      </motion.div>
      {/* 弹框独立于主页的悬停区域，移动到列表上不会让背后的站点缩小或模糊。 */}
      <AnimatePresence initial={false}>
        {isVisible && (
          <Modal
            key="more-sites"
            title={
              sitesConfig.modalTitle?.trim() ||
              staticSites.find((site) => !site.url)?.title?.trim() ||
              "更多站点"
            }
            closeModal={closeModal}
          >
            {sitesConfig.modalTips && (
              <p className="mb-3 whitespace-pre-line text-sm leading-relaxed text-home-ink/80 [overflow-wrap:anywhere] sm:mb-5">
                {sitesConfig.modalTips}
              </p>
            )}
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-3">
              {modalSites.map((v, index) => linkItem(v, index, false))}
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}
