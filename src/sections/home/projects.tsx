"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";
import { projects } from "@/data/projects";
import { copy } from "@/data/copy";
import { SectionHeader } from "@/components/layout/section-header";
import { ProjectCard } from "@/components/project/project-card";
import { Icon } from "@/components/shared/icon";
import type { Project } from "@/types";
import { cn } from "@/lib/utils";

type FilterCategory = "all" | "web" | "ml";
type ViewMode = "grid" | "index";

const FILTER_TABS: { id: FilterCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "web", label: "Web" },
  { id: "ml", label: "AI / ML" },
];

const CATEGORY_LABEL: Record<Project["category"], string> = {
  web: "Web",
  ml: "AI / ML",
  agents: "Agents",
};

export function ProjectsSection({
  isStandalonePage = false,
}: {
  isStandalonePage?: boolean;
} = {}) {
  const shouldReduceMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("index");
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);

  // Spring-lagged floating thumbnail preview for Index view
  const previewX = useMotionValue(0);
  const previewY = useMotionValue(0);
  const springConfig = { damping: 24, stiffness: 260, mass: 0.45 };
  const smoothX = useSpring(previewX, springConfig);
  const smoothY = useSpring(previewY, springConfig);

  const handleIndexPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    previewX.set(e.clientX - rect.left + 24);
    previewY.set(e.clientY - rect.top - 80);
  };

  // Sort featured projects first, then preserve order
  const sortedProjects = [...projects].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return 0;
  });

  const filteredProjects =
    activeFilter === "all"
      ? sortedProjects
      : sortedProjects.filter((p) => p.category === activeFilter);

  const filterTabsAction = (
    <div className="flex items-center gap-2">
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex items-center gap-1 p-1 rounded-full border border-border bg-secondary/70"
      >
        {FILTER_TABS.map((tab) => {
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              data-cuelume-select
              data-cuelume-emphasis="subtle"
              aria-selected={isActive}
              onClick={() => setActiveFilter(tab.id)}
              className={cn(
                "relative px-2.5 sm:px-3 py-1 text-xs font-mono rounded-full transition-colors cursor-pointer select-none",
                isActive
                  ? "text-background font-medium"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeProjectFilter"
                  className="absolute inset-0 rounded-full bg-foreground"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Grid / Editorial Index view toggle */}
      <div
        role="group"
        aria-label="Switch project layout"
        className="flex items-center gap-0.5 p-1 rounded-full border border-border bg-secondary/70"
      >
        {(
          [
            { id: "index", icon: "lucide:list", label: "Index view" },
            { id: "grid", icon: "lucide:layout-grid", label: "Grid view" },
          ] as const
        ).map((mode) => {
          const isActive = viewMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              aria-pressed={isActive}
              aria-label={mode.label}
              title={mode.label}
              data-cuelume-select
              data-cuelume-emphasis="subtle"
              onClick={() => {
                setViewMode(mode.id);
                setHoveredProject(null);
              }}
              className={cn(
                "relative flex items-center justify-center size-7 rounded-full transition-colors cursor-pointer select-none",
                isActive
                  ? "text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeProjectView"
                  className="absolute inset-0 rounded-full bg-foreground"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon name={mode.icon} size={13} className="relative z-10" />
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section id="projects" aria-labelledby="projects-heading" className="mb-20 sm:mb-24">
      {/* Header: Clean 2-line intro on standalone page, or standard SectionHeader on home */}
      {isStandalonePage ? (
        <div className="mb-8 space-y-4">
          <div>
            <h1
              id="projects-heading"
              className="font-display text-3xl sm:text-4xl font-normal text-foreground tracking-tight"
            >
              Projects
            </h1>
            <p className="font-sans text-sm sm:text-base text-muted-foreground leading-relaxed mt-2 max-w-xl">
              A collection of web and machine learning projects I&apos;ve built. Filter by category or select any project to explore its full details.
            </p>
          </div>
          <div className="flex items-center justify-start pt-1">
            {filterTabsAction}
          </div>
        </div>
      ) : (
        <SectionHeader
          title={copy.sections.projects.title}
          action={filterTabsAction}
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        {viewMode === "grid" ? (
          <motion.div
            key="projects-grid"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="group/spotlight grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch"
          >
            <AnimatePresence initial={false}>
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.slug}
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.2,
                    ease: "easeOut",
                  }}
                  className="flex flex-col h-full transition-opacity duration-300 [@media(hover:hover)]:group-hover/spotlight:opacity-45 [@media(hover:hover)]:hover:!opacity-100"
                >
                  <ProjectCard
                    project={project}
                    priority={index < 2}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="projects-index"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onPointerMove={handleIndexPointerMove}
            onPointerLeave={() => setHoveredProject(null)}
            className="relative"
          >
            <div className="group/spotlight divide-y divide-border/70 border-y border-border/70">
              {filteredProjects.map((project) => (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  onPointerEnter={(e) => {
                    setHoveredProject(project);
                    const rect =
                      e.currentTarget.parentElement?.parentElement?.getBoundingClientRect();
                    if (rect) {
                      previewX.set(e.clientX - rect.left + 24);
                      previewY.set(e.clientY - rect.top - 80);
                    }
                  }}
                  onFocus={() => setHoveredProject(project)}
                  onBlur={() => setHoveredProject(null)}
                  className="group/row flex items-center justify-between gap-4 py-4 sm:py-[18px] text-left transition-[opacity,color] duration-250 [@media(hover:hover)]:group-hover/spotlight:opacity-40 [@media(hover:hover)]:hover:!opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        "size-1.5 rounded-full shrink-0",
                        project.status === "live"
                          ? "bg-emerald-500 dark:bg-emerald-400"
                          : "bg-amber-500 dark:bg-amber-400"
                      )}
                      aria-hidden="true"
                    />
                    <span className="sr-only">
                      {project.status === "live" ? "Live" : "Building"}
                    </span>
                    <span className="font-display text-xl sm:text-2xl font-normal tracking-tight text-foreground truncate transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/row:translate-x-1">
                      {project.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                    <div className="hidden sm:flex items-center gap-1.5 text-muted-foreground/70">
                      {project.stack.slice(0, 3).map((tech) => (
                        <Icon
                          key={tech.name}
                          name={tech.icon}
                          size={14}
                          className="shrink-0"
                        />
                      ))}
                    </div>

                    <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider text-muted-foreground/80 min-w-[54px] text-right">
                      {project.year || CATEGORY_LABEL[project.category]}
                    </span>

                    <Icon
                      name="lucide:arrow-up-right"
                      size={15}
                      className="text-muted-foreground/60 transition-all duration-300 group-hover/row:text-foreground group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 shrink-0"
                    />
                  </div>
                </Link>
              ))}
            </div>

            {/* Spring-lagged floating thumbnail preview (desktop hover only) */}
            <AnimatePresence>
              {hoveredProject && !shouldReduceMotion && (
                <motion.div
                  key="index-preview"
                  style={{ x: smoothX, y: smoothY }}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none hidden [@media(hover:hover)_and_(pointer:fine)]:block absolute top-0 left-0 z-30 w-[260px] aspect-[16/10] rounded-xl overflow-hidden border border-border-strong bg-card shadow-2xl"
                >
                  <Image
                    key={hoveredProject.slug}
                    src={hoveredProject.image}
                    alt={hoveredProject.imageAlt}
                    fill
                    sizes="260px"
                    className="object-cover object-top"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
