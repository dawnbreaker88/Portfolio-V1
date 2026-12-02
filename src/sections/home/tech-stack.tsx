"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { techStack } from "@/data/tech-stack";
import { copy } from "@/data/copy";
import { SectionHeader } from "@/components/layout/section-header";
import { TechChip } from "@/components/shared/tech-chip";
import { springSnappy } from "@/lib/motion";
import type { TechItemGroup } from "@/types";
import { cn } from "@/lib/utils";

type FilterTab = "all" | TechItemGroup;

const TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "languages", label: "Languages" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "databases", label: "Databases" },
  { id: "devops", label: "DevOps & Cloud" },
  { id: "ai", label: "AI" },
];

export function TechStackSection() {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const shouldReduceMotion = useReducedMotion();

  const getTabCount = (id: FilterTab) => {
    if (id === "all") return techStack.length;
    return techStack.filter((item) => item.group === id).length;
  };

  const filteredItems =
    activeTab === "all"
      ? techStack
      : techStack.filter((item) => item.group === activeTab);

  return (
    <section id="tech-stack" aria-labelledby="tech-stack-heading" className="mb-20 sm:mb-24">
      <SectionHeader
        title={copy.sections.techStack.title}
        index={copy.sections.techStack.index}
      />

      {/* Tabs Filter Bar with Mobile Scroll Hint Mask */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none mb-6 [mask-image:linear-gradient(to_right,black_88%,transparent_100%)] sm:[mask-image:none]">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = getTabCount(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              data-cuelume-select
              data-cuelume-emphasis="subtle"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative px-3 py-1 rounded-full text-xs font-mono transition-colors duration-150 shrink-0 cursor-pointer select-none inline-flex items-center",
                isActive
                  ? "text-background font-medium"
                  : "bg-card/40 dark:bg-[#111113]/60 text-muted-foreground hover:text-foreground border border-border/60 dark:border-white/10 hover:border-border-strong dark:hover:border-white/20 hover:bg-muted/40 dark:hover:bg-[#18181b]/80"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTechFilter"
                  transition={springSnappy}
                  className="absolute inset-0 rounded-full bg-foreground shadow-sm"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
              <span
                className={cn(
                  "relative z-10 ml-1.5 text-[10px] font-mono px-1 rounded-full",
                  isActive
                    ? "bg-background/25 text-background"
                    : "text-muted-foreground/70"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tech Chips Grid with layout morphing */}
      <div className="flex flex-wrap gap-2.5">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => (
            <motion.div
              key={item.name}
              layout={shouldReduceMotion ? undefined : "position"}
              initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.2 }}
            >
              <TechChip name={item.name} icon={item.icon} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
