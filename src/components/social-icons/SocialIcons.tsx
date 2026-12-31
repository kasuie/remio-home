/*
 * @Author: kasuie
 * @Date: 2024-05-22 15:54:06
 * @LastEditors: kasuie
 * @LastEditTime: 2025-08-22 17:29:07
 * @Description:
 */
"use client";
import {
  Github,
  Twitter,
  QQ,
  Telegram,
  Email,
  Steam,
  Bilibili,
  Discord,
  Instargram,
  X,
  SvgProps,
} from "@kasuie/icon";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Avatar } from "../ui/image/Avatar";
import { clsx, isValidUrl } from "@kasuie/utils";
import { motion } from "framer-motion";
import { Link as LinkType } from "@/config/config";
import { ATransition } from "../ui/transition/ATransition";

export const SocialIcons = ({
  links,
  autoAnimate = true,
  ripple = true,
  loading = false,
  motions = {},
  initialDelay = 0,
  warpClass = "",
}: {
  links: Array<LinkType>;
  autoAnimate?: boolean;
  ripple?: boolean;
  loading?: boolean | string;
  motions?: any;
  initialDelay?: number;
  warpClass?: string;
}) => {
  const IconsMap: any = {
    github: (props: SvgProps) => <Github {...props} />,
    twitter: (props: SvgProps) => <Twitter {...props} />,
    qq: (props: SvgProps) => <QQ {...props} />,
    telegram: (props: SvgProps) => <Telegram {...props} />,
    email: (props: SvgProps) => <Email {...props} />,
    steam: (props: SvgProps) => <Steam {...props} />,
    bilibili: (props: SvgProps) => <Bilibili {...props} />,
    discord: (props: SvgProps) => <Discord {...props} />,
    instargram: (props: SvgProps) => <Instargram {...props} />,
    x: (props: SvgProps) => <X {...props} />,
  };

  const renderIcon = (key: any) => {
    if (key && Object.keys(IconsMap).includes(key)) {
      return IconsMap[key]({ color: "currentColor", size: 18 });
    }
    return null;
  };

  return (
    <motion.div
      className={clsx("z-[1] px-4 md:px-0", {
        [`${warpClass}`]: warpClass,
      })}
      {...motions}
    >
      <ul className="relative m-0 flex flex-wrap justify-center gap-6 md:gap-9">
        {links?.map((v: LinkType, index: number) => {
          return (
            <ATransition
              key={index}
              animate={loading == "wave"}
              delay={index * 100 + initialDelay * 1000 + 300}
              className="inline-block"
              as="li"
            >
              <Link
                style={{ "--social-color": v.color || undefined } as CSSProperties}
                aria-label={v.title}
                href={v?.url || ""}
                target="_blank"
                className={clsx(
                  "mio-social group relative flex size-10 shrink-0 items-center justify-center rounded-full text-center before:absolute before:left-[-8px] before:top-[-8px] before:h-[calc(100%+16px)] before:w-[calc(100%+16px)] before:rounded-full before:border before:border-[#ffffff8c] before:opacity-0 hover:animate-[move_0.9s_both] hover:before:animate-[1.5s_linear_0s_normal_none_infinite_focuse] motion-reduce:hover:animate-none motion-reduce:before:hidden",
                  {
                    "before:animate-[1.5s_linear_0s_normal_none_infinite_focuse]":
                      autoAnimate && ripple,
                  }
                )}
              >
                {v.title && (
                  <span className="mio-tooltip group-hover:pointer-events-auto group-hover:visible group-hover:bottom-[-50px] group-hover:opacity-100">
                    {v.title}
                  </span>
                )}
                {v.icon && isValidUrl(v.icon) ? (
                  <Avatar
                    alt={v.title}
                    src={v.icon}
                    width={24}
                    height={24}
                    className={"rounded-full"}
                  />
                ) : (
                  renderIcon(v.icon)
                )}
              </Link>
            </ATransition>
          );
        })}
      </ul>
    </motion.div>
  );
};
