/*
 * @Author: kasuie
 * @Date: 2024-05-30 10:45:37
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-28 10:47:10
 * @Description:
 */
// 单位是秒。开屏有过渡时，让各区块提前开始入场。
export const transitionEntranceGap = 0.03;

// 左右门板用同一条缓动曲线，平稳起步，靠近屏幕边缘时再减速。
export const doorMotion = {
  fade: { duration: 0.5, ease: [0.42, 0, 0.35, 1] },
  slide: { delay: 0.22, duration: 0.7, ease: [0.4, 0, 0.34, 1] },
} as const;

// 穿梭只在主页准备好后播放一次。前景先掠过镜头，主页在后半段减速停稳。
export const warpMotion = {
  duration: 0.8,
  fade: { duration: 0.28, ease: [0.32, 0, 0.5, 1] },
  backdrop: { delay: 0.11, duration: 0.26, ease: [0.42, 0, 0.55, 1] },
} as const;

export const showMotion = {
  initial: "initial",
  animate: "animate",
  exit: "exit",
  variants: {
    initial: { opacity: 0, y: -100 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -100 },
  },
  transition: {
    duration: 0.5,
    delay: 0,
  },
};

export const getMotion = (
  gap: number = 0.3,
  index: number = 0,
  duration: number = 0.3,
  animate: boolean = true,
  key: string = "toBottom"
): Partial<typeof showMotion> => {
  if (!animate) return {};
  const motions = createMotions(key);
  return {
    ...motions,
    transition: {
      ...motions.transition,
      duration: duration,
      delay: Math.max(gap * index - gap / 2, 0),
    },
  };
};

const createMotions = (key: string) => {
  let motions = Object.assign({}, showMotion);
  switch (key) {
    case "toTop":
      motions.variants = {
        initial: { opacity: 0, y: 30 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 30 },
      };
      return motions;
    case "toBottom":
      return motions;
    default:
      return motions;
  }
};

export const variants = {
  default: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  toBottom: {
    initial: { opacity: 0.5, y: -15, scale: 1 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0.5, y: 15, scale: 1 },
  },
  toTop: {
    initial: { opacity: 0.5, y: 15, scale: 1 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0.5, y: -15, scale: 1 },
  },
  toLeft: {
    initial: { opacity: 0.5, x: 15, scale: 1 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0.5, x: -15, scale: 1 },
  },
  toRight: {
    initial: { opacity: 0.5, x: -15, scale: 1 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0.5, x: 15, scale: 1 },
  },
  toIn: {
    initial: { opacity: 0.5, scale: 1.1 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0.5, scale: 0.9 },
  },
  toOut: {
    initial: { opacity: 0.5, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0.5, scale: 1.1 },
  },
  toInOut: {
    initial: { opacity: 0.5, scale: 1.1 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0.5, scale: 1.1 },
  },
  toOutIn: {
    initial: { opacity: 0.5, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0.5, scale: 0.9 },
  },
};
