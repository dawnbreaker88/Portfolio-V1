"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { easeExpoOut, defaultViewport } from "@/lib/motion";

export type ScrollRevealProps = {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
};

export function ScrollReveal({
  children,
  delay = 0,
  y = 14,
  className,
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={defaultViewport}
      transition={{ duration: 0.5, delay, ease: easeExpoOut }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
