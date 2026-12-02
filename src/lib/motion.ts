import type { Transition, Variants } from "motion/react";

export const easeExpoOut = [0.16, 1, 0.3, 1] as const;

export const springSoft: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 20,
};

export const springSnappy: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 30,
};

export const ease = [0.25, 0.1, 0.25, 1] as const;

export const defaultViewport = {
  once: true,
  amount: 0.15,
} as const;

export const durationFast = 0.15;
export const durationNormal = 0.3;
export const durationSlow = 0.6;

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: durationNormal, ease: easeExpoOut },
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: (custom: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      delay: Math.min(custom * 0.06, 0.36),
      ease: easeExpoOut,
    },
  }),
};

export const blurIn: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: durationSlow, ease },
  },
};

export const staggerContainer = (
  staggerChildren = 0.08,
  delayChildren = 0
): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const blogRowReveal: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: (custom: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: durationNormal,
      delay: Math.min(custom * 0.05, 0.4),
      ease,
    },
  }),
};

export const shelfItemReveal: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: (custom: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: durationNormal,
      delay: Math.min(custom * 0.06, 0.4),
      ease,
    },
  }),
};


