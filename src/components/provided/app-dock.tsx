"use client";

import { forwardRef, useState, useEffect, type ComponentPropsWithoutRef } from "react";
import {
  Home,
  LayoutGrid,
  Search,
  UserRound,
  FolderGit2,
  Briefcase,
  Wrench,
  Sparkles,
  GitCommitHorizontal,
  type LucideIcon,
  Folder,
  FileStack,
  Layers,
  Award,
} from "lucide-react";


import { cn } from "@/lib/utils";

export type AppDockItem = Readonly<{
  id: string;
  label: string;
  icon?: LucideIcon;
}>;

export type AppDockProps = Readonly<
  {
    items?: readonly AppDockItem[];
    activeId?: string;
    showLabels?: boolean;
    orientation?: "vertical" | "horizontal";
    onSelect?: (id: string) => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "onSelect">
>;

export const DEFAULT_ITEMS: readonly AppDockItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "projects", label: "Projects", icon: Folder },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "tech-stack", label: "Tech stack", icon: Layers },

  { id: "highlights", label: "Highlights", icon: Award },
];

// App dock — launcher matching MacDock frosted tray + hover motion (horizontal or vertical on the right).
export const AppDock = forwardRef<HTMLDivElement, AppDockProps>(
  (
    {
      className,
      items = DEFAULT_ITEMS,
      activeId: activeIdProp,
      showLabels = false,
      orientation = "horizontal",
      onSelect,
      ...props
    },
    ref,
  ) => {
    const [activeId, setActiveId] = useState(
      activeIdProp ?? items[0]?.id ?? "",
    );
    const currentId = activeIdProp ?? activeId;

    useEffect(() => {
      if (activeIdProp !== undefined) {
        setActiveId(activeIdProp);
      }
    }, [activeIdProp]);

    const isVertical = orientation === "vertical";

    return (
      <div
        ref={ref}
        data-slot="app-dock"
        className={cn(
          "relative overflow-visible font-sans select-none",
          isVertical ? "pt-0" : "pt-10",
          className
        )}
        {...props}
      >
        <nav
          aria-label="App dock"
          className={cn(
            "relative overflow-visible rounded-2xl",
            "border border-white/60 dark:border-white/[0.14]",
            "bg-white/40 dark:bg-[#0b0b0f]/45",
            "backdrop-blur-2xl backdrop-saturate-[1.9] backdrop-contrast-[1.04]",
            "shadow-[0_14px_38px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.05),inset_0_1px_1px_rgba(255,255,255,0.88),inset_0_-1px_1px_rgba(0,0,0,0.04)]",
            "dark:shadow-[0_20px_50px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.22),inset_0_-1px_1px_rgba(255,255,255,0.04)]",
            "supports-[not(backdrop-filter:blur(1px))]:bg-background/90",
            isVertical
              ? "flex flex-col items-center gap-2 p-2"
              : "mx-auto inline-flex items-end gap-2.5 p-3"
          )}
        >
          {/* Specular diagonal liquid-glass sheen overlay */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-br from-white/50 via-transparent to-white/15 dark:from-white/[0.12] dark:via-transparent dark:to-white/[0.03]"
          />

          {items.map((item) => {
            const Icon = item.icon ?? Home;
            const active = item.id === currentId;

            return (
              <button
                key={item.id}
                type="button"
                data-cuelume-select
                data-cuelume-emphasis="subtle"
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  setActiveId(item.id);
                  onSelect?.(item.id);
                }}
                className="group relative z-10 flex flex-col items-center outline-none cursor-pointer"
              >
                {/* Tooltip */}
                <span
                  className={cn(
                    "ease-smooth pointer-events-none absolute z-20 rounded-md border border-white/60 dark:border-white/[0.14] bg-white/75 dark:bg-[#0d0d11]/75 backdrop-blur-xl backdrop-saturate-150 px-2.5 py-1 text-[11px] font-mono text-foreground opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.16)] transition-[opacity,transform] duration-200 group-hover:opacity-100 group-focus-visible:opacity-100",
                    isVertical
                      ? "right-full mr-3.5 top-1/2 -translate-y-1/2 group-hover:-translate-x-0.5 group-focus-visible:-translate-x-0.5"
                      : "-top-10 left-1/2 -translate-x-1/2 group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5"
                  )}
                >
                  {item.label}
                </span>

                {/* Animated Icon Box with MacDock hover motion */}
                <span
                  className={cn(
                    "ease-smooth flex size-10 sm:size-11 cursor-pointer items-center justify-center rounded-xl transition-all duration-300 will-change-transform group-hover:scale-125 group-focus-visible:scale-125",
                    isVertical
                      ? "origin-right group-hover:-translate-x-1"
                      : "origin-bottom group-hover:-translate-y-1.5",
                    active
                      ? "bg-foreground text-background shadow-md shadow-black/15"
                      : "bg-white/35 dark:bg-white/[0.08] hover:bg-white/60 dark:hover:bg-white/[0.16] text-muted-foreground hover:text-foreground border border-black/[0.06] dark:border-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]",
                  )}
                >
                  <Icon size={18} aria-hidden strokeWidth={1.75} />
                </span>

                {showLabels ? (
                  <span className="mt-1 text-[10px] font-medium text-neutral-500">
                    {item.label}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>
    );
  },
);

AppDock.displayName = "AppDock";