"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";

const BLUR_STEPS = [
  {
    blur: "blur(1.5px)",
    mask: "linear-gradient(to bottom, transparent 0%, black 38%, black 100%)",
  },
  {
    blur: "blur(3.5px)",
    mask: "linear-gradient(to bottom, transparent 24%, black 62%, black 100%)",
  },
  {
    blur: "blur(7px)",
    mask: "linear-gradient(to bottom, transparent 48%, black 86%, black 100%)",
  },
  {
    blur: "blur(12px)",
    mask: "linear-gradient(to bottom, transparent 70%, black 100%)",
  },
] as const;

/**
 * Gradual progressive backdrop blur anchored to the bottom of the viewport while scrolling.
 * Gently dissolves content entering/leaving the bottom edge and fades out cleanly near the footer.
 */
export function ProgressiveScrollBlur() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  const evaluateVisibility = (y: number) => {
    if (typeof window === "undefined") return;

    if (pathname === "/contact") {
      setVisible(false);
      return;
    }

    const doc = document.documentElement;
    // Only show when page has scrollable content below the viewport
    if (doc.scrollHeight <= window.innerHeight + 80) {
      setVisible(false);
      return;
    }

    const nearPageBottom =
      y + window.innerHeight >= doc.scrollHeight - 72;
    if (nearPageBottom) {
      setVisible(false);
      return;
    }

    // Keep the full-screen footer artwork & copyright sharp when visible
    const footer = document.getElementById("footer");
    if (footer && footer.getBoundingClientRect().top <= window.innerHeight * 0.9) {
      setVisible(false);
      return;
    }

    setVisible(true);
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    evaluateVisibility(latest);
  });

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      evaluateVisibility(window.scrollY || 0);
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-0 inset-x-0 z-30 h-20 sm:h-24 pointer-events-none select-none overflow-hidden"
    >
      {BLUR_STEPS.map((step, index) => (
        <div
          key={index}
          className="absolute inset-0"
          style={{
            backdropFilter: step.blur,
            WebkitBackdropFilter: step.blur,
            maskImage: step.mask,
            WebkitMaskImage: step.mask,
          }}
        />
      ))}

      {/* Subtle atmospheric edge veil matching page background */}
      <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-background/20 to-transparent" />
    </motion.div>
  );
}
