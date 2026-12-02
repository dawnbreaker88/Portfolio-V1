"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { experience } from "@/data/experience";
import { copy } from "@/data/copy";
import { SectionHeader } from "@/components/layout/section-header";
import { easeExpoOut, defaultViewport } from "@/lib/motion";

export function ExperienceSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="experience" aria-labelledby="experience-heading" className="mb-20 sm:mb-24">
      <SectionHeader
        title={copy.sections.experience.title}
        index={copy.sections.experience.index}
      />

      <div className="relative pl-6 space-y-8">
        {/* Animated vertical timeline rail */}
        <motion.div
          initial={shouldReduceMotion ? false : { scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={defaultViewport}
          transition={{ duration: 0.7, ease: easeExpoOut }}
          className="absolute left-2 top-2 bottom-2 w-[1px] bg-border/60 origin-top"
          aria-hidden="true"
        />

        {experience.map((item, index) => (
          <motion.div
            key={index}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={defaultViewport}
            transition={{
              duration: 0.5,
              delay: index * 0.08,
              ease: easeExpoOut,
            }}
            className="relative group text-left"
          >
            {/* Timeline Dot: Centered on the 8px vertical rule (24px pl - 22px = 2px, + 6px radius = 8px) */}
            <motion.div
              initial={shouldReduceMotion ? false : { scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={defaultViewport}
              transition={{
                type: "spring",
                stiffness: 350,
                damping: 22,
                delay: index * 0.08 + 0.06,
              }}
              className="absolute -left-[22px] top-1.5 w-3 h-3 rounded-full bg-foreground border-2 border-background ring-2 ring-border/50 transition-all duration-200 group-hover:scale-125 group-hover:ring-foreground/30"
              aria-hidden="true"
            />

            {/* Role & Period */}
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <h3 className="font-display text-xl sm:text-2xl font-normal text-foreground tracking-tight">
                {item.role}
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {item.period}
              </span>
            </div>

            {/* Organisation */}
            <p className="font-sans text-xs sm:text-sm text-muted-foreground/80 mt-0.5">
              {item.org}
            </p>

            {/* Bullet Points */}
            <ul className="list-disc list-inside mt-3 space-y-1.5 text-xs sm:text-sm text-muted-foreground font-sans leading-relaxed">
              {item.points.map((point, pIdx) => (
                <li key={pIdx}>{point}</li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
