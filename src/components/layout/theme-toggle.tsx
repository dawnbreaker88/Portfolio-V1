"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Icon } from "@/components/shared/icon";
import { copy } from "@/data/copy";
import { toggleThemeWithTransition } from "@/lib/theme-transition";
import { easeExpoOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) {
    return <div className="w-8 h-8 rounded-full" aria-hidden="true" />;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      data-cuelume-toggle
      data-cuelume-emphasis="subtle"
      onClick={() =>
        toggleThemeWithTransition(isDark ? "light" : "dark", setTheme)
      }
      aria-label={copy.topBar.themeToggleAria}
      className={cn(
        "relative flex items-center justify-center w-8 h-8 rounded-full",
        "text-muted-foreground hover:text-foreground transition-all duration-200",
        "hover:bg-muted/60 active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? "sun" : "moon"}
          initial={shouldReduceMotion ? false : { opacity: 0, rotate: -45, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, rotate: 45, scale: 0.7 }}
          transition={{ duration: 0.2, ease: easeExpoOut }}
          className="inline-flex items-center justify-center"
        >
          <Icon
            name={isDark ? "lucide:sun" : "lucide:moon"}
            size={16}
            className="transition-transform duration-200 hover:rotate-12"
          />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
