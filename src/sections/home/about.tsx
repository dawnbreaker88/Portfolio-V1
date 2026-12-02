"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { site } from "@/data/site";
import { copy } from "@/data/copy";
import { SectionHeader } from "@/components/layout/section-header";
import { easeExpoOut, defaultViewport } from "@/lib/motion";

export function AboutSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="about" aria-labelledby="about-heading" className="mb-20 sm:mb-24">
      <SectionHeader
        title={copy.sections.about.title}
        index={copy.sections.about.index}
      />
      <div className="space-y-4 text-sm sm:text-base text-muted-foreground/90 font-sans leading-relaxed text-left">
        {site.bio.map((paragraph, index) => (
          <motion.p
            key={index}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={defaultViewport}
            transition={{
              duration: 0.5,
              delay: index * 0.08,
              ease: easeExpoOut,
            }}
          >
            {paragraph}
          </motion.p>
        ))}
      </div>
    </section>
  );
}
