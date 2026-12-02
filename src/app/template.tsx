"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { easeExpoOut } from "@/lib/motion";

/**
 * Subtle GPU-composited route entrance across subpages.
 * Home ("/") handles its own staged banner + profile choreography in HomeView.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  if (pathname === "/" || shouldReduceMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: easeExpoOut }}
      className="flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  );
}
