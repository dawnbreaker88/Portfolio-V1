"use client";

import React, { useSyncExternalStore } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Icon } from "@/components/shared/icon";
import { useSound } from "@/providers/sound-provider";
import { easeExpoOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function SoundToggle({ className }: { className?: string }) {
  const { soundEnabled, toggleSound } = useSound();
  const shouldReduceMotion = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) {
    return <div className="w-8 h-8 rounded-full" aria-hidden="true" />;
  }

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={soundEnabled ? "Mute interaction sounds" : "Enable interaction sounds"}
      title={soundEnabled ? "Mute sounds" : "Unmute sounds"}
      className={cn(
        "relative flex items-center justify-center w-8 h-8 rounded-full",
        "text-muted-foreground hover:text-foreground transition-all duration-200",
        "hover:bg-muted/60 active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={soundEnabled ? "on" : "off"}
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.75 }}
          transition={{ duration: 0.16, ease: easeExpoOut }}
          className="inline-flex items-center justify-center"
        >
          <Icon
            name={soundEnabled ? "lucide:volume-2" : "lucide:volume-x"}
            size={16}
            className={cn(
              "transition-transform duration-200 hover:scale-110",
              !soundEnabled && "opacity-60"
            )}
          />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
