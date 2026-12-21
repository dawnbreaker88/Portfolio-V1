"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";
import { experience } from "@/data/experience";
import { copy } from "@/data/copy";
import { SectionHeader } from "@/components/layout/section-header";
import { Icon } from "@/components/shared/icon";
import { easeExpoOut, defaultViewport } from "@/lib/motion";

export function ExperienceSection() {
  const shouldReduceMotion = useReducedMotion();
  const [hoveredOrg, setHoveredOrg] = useState<string | null>(null);

  const previewX = useMotionValue(0);
  const previewY = useMotionValue(0);
  const springConfig = { damping: 24, stiffness: 260, mass: 0.45 };
  const smoothX = useSpring(previewX, springConfig);
  const smoothY = useSpring(previewY, springConfig);

  return (
    <section id="experience" aria-labelledby="experience-heading" className="mb-20 sm:mb-24">
      <SectionHeader
        title={copy.sections.experience.title}
      />

      <div className="group/spotlight relative pl-6 space-y-8">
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
            className="relative group text-left transition-opacity duration-300 [@media(hover:hover)]:group-hover/spotlight:opacity-45 [@media(hover:hover)]:hover:!opacity-100"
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
            {item.url ? (
              <div className="mt-0.5 relative inline-block">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerEnter={(e) => {
                    setHoveredOrg(item.org);
                    const rect = e.currentTarget.getBoundingClientRect();
                    previewX.set(e.clientX - rect.left + 20);
                    previewY.set(e.clientY - rect.top - 160);
                  }}
                  onPointerMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    previewX.set(e.clientX - rect.left + 20);
                    previewY.set(e.clientY - rect.top - 160);
                  }}
                  onPointerLeave={() => setHoveredOrg(null)}
                  onFocus={() => setHoveredOrg(item.org)}
                  onBlur={() => setHoveredOrg(null)}
                  className="group/org inline-flex items-center gap-1 font-sans text-xs sm:text-sm text-muted-foreground/85 hover:text-foreground transition-colors underline underline-offset-4 decoration-muted-foreground/30 hover:decoration-foreground/60"
                >
                  <span>{item.org}</span>
                  <Icon
                    name="lucide:arrow-up-right"
                    size={13}
                    className="text-muted-foreground/60 transition-transform duration-300 group-hover/org:text-foreground group-hover/org:translate-x-0.5 group-hover/org:-translate-y-0.5 shrink-0"
                  />
                </a>

                <AnimatePresence>
                  {hoveredOrg === item.org && !shouldReduceMotion && (
                    <motion.div
                      key={`exp-preview-${item.org}`}
                      style={{ x: smoothX, y: smoothY }}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="pointer-events-none hidden [@media(hover:hover)_and_(pointer:fine)]:block absolute top-0 left-0 z-30 w-[260px] aspect-[16/10] rounded-xl overflow-hidden border border-border-strong bg-card shadow-2xl"
                    >
                      <Image
                        src="/projects/loopers.png"
                        alt={`${item.org} preview`}
                        fill
                        sizes="260px"
                        className="object-cover object-top"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <p className="font-sans text-xs sm:text-sm text-muted-foreground/80 mt-0.5">
                {item.org}
              </p>
            )}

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
