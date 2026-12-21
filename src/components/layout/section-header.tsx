"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { easeExpoOut, defaultViewport } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SectionHeaderProps = {
  title: string;
  action?: React.ReactNode;
  className?: string;
};

export function SectionHeader({
  title,
  action,
  className,
}: SectionHeaderProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        "flex items-center justify-between w-full mb-6 select-none",
        className
      )}
    >
      <motion.span
        initial={shouldReduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={defaultViewport}
        className="overflow-hidden"
      >
        <motion.h2
          variants={{
            hidden: { y: "105%", opacity: 0 },
            visible: {
              y: "0%",
              opacity: 1,
              transition: { duration: 0.58, ease: easeExpoOut },
            },
          }}
          className="font-display text-2xl sm:text-3xl text-foreground font-normal tracking-tight will-change-transform"
        >
          {title}
        </motion.h2>
      </motion.span>
      <motion.div
        initial={shouldReduceMotion ? false : { scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={defaultViewport}
        transition={{ duration: 0.65, delay: 0.08, ease: easeExpoOut }}
        className={cn(
          "h-[1px] bg-border/60 flex-1 origin-left",
          action ? "mx-4" : "ml-4"
        )}
        aria-hidden="true"
      />
      {action && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: -6 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={defaultViewport}
          transition={{ duration: 0.45, delay: 0.12, ease: easeExpoOut }}
          className="flex items-center gap-3 shrink-0"
        >
          {action}
        </motion.div>
      )}
    </div>
  );
}
