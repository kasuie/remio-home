/*
 * @Author: kasuie
 * @Date: 2024-06-04 14:53:15
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-18 11:39:49
 * @Description:
 */
"use client";

import { clsx } from "@kasuie/utils";
import { motion } from "framer-motion";
import type { CSSProperties } from "react";
import { SlidersConfig, Slider as SliderType } from "@/config/config";
import { Slider } from "../ui/slider/Slider";

export const Sliders = ({
  data,
  color,
  title,
  cardStyle,
  column = 2,
  motions = {},
}: SlidersConfig & {
  motions?: object;
  cardStyle: CSSProperties;
}) => {
  if (!data?.length) return null;

  return (
    <motion.div
      style={cardStyle}
      className="mio-glass z-[1] mb-8 w-full rounded-2xl p-5 text-home-ink/90 sm:p-6"
      {...motions}
    >
      {title && (
        <div className="mb-3 flex flex-nowrap items-center gap-2">
          <span className="ml-1 h-2 w-2 rounded-full bg-[var(--primary-color)]"></span>
          <span className="text-base font-medium text-home-ink">{title}</span>
        </div>
      )}
      <ul className="relative flex flex-wrap justify-between gap-y-3 px-[2px]">
        {data?.map((v: SliderType, index: number) => {
          return (
            <Slider
              key={index}
              warpClass={clsx("", {
                "md:w-[49%]": column === 2,
                "lg:w-[33%] md:w-[49%]": column === 3,
                "xl:w-[24%] lg:w-[33%] md:w-[49%]": column >= 4,
              })}
              {...v}
              color={v.color || color}
            >
              {v.title}
            </Slider>
          );
        })}
      </ul>
    </motion.div>
  );
};
