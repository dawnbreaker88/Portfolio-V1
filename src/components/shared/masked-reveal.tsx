"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { defaultViewport } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface MaskedRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  as?: "div" | "span";
}

export function MaskedReveal({
  children,
  delay = 0,
  duration = 0.62,
  className,
  as = "div",
}: MaskedRevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const MotionTag = as === "span" ? motion.span : motion.div;

  return (
    <motion.span
      initial={shouldReduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={defaultViewport}
      className={cn("block overflow-hidden", className)}
    >
      <MotionTag
        variants={{
          hidden: { y: "105%", opacity: 0 },
          visible: {
            y: "0%",
            opacity: 1,
            transition: {
              duration,
              delay,
              ease: [0.16, 1, 0.3, 1],
            },
          },
        }}
        className="block will-change-transform"
      >
        {children}
      </MotionTag>
    </motion.span>
  );
}
