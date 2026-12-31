/*
 * @Author: kasuie
 * @Date: 2024-06-24 22:12:19
 * @LastEditors: kasuie
 * @LastEditTime: 2024-10-22 21:33:45
 * @Description:
 */
"use client";
import { motion } from "framer-motion";
import { SpeakerLoud, SpeakerOff } from "@kasuie/icon";

export const MuteSwitcher = ({
  className = "relative",
  size = 8,
  muted = true,
  onSwitch,
  motions,
}: {
  className?: string;
  size?: number;
  muted?: boolean;
  onSwitch?: (muted: boolean) => void;
  motions?: object;
}) => {
  const Icon = muted ? SpeakerOff : SpeakerLoud;
  return (
    <motion.div {...motions} className={className}>
      <button
        type="button"
        aria-label={muted ? "开启声音" : "关闭声音"}
        onClick={() => onSwitch?.(!muted)}
        className="mio-control relative z-10 grid size-11 place-items-center rounded-full"
      >
        <Icon size={size * 2} />
      </button>
    </motion.div>
  );
};
