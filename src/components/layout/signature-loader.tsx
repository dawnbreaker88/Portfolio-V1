"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useSyncExternalStore,
} from "react";
import { motion } from "motion/react";
import { Signature } from "@/components/ui/signature";
import { easeExpoOut } from "@/lib/motion";

const SESSION_KEY = "prabhath-intro-seen";
const emptySubscribe = () => () => { };

/**
 * First-visit session intro curtain featuring the handwritten "Prabhath." signature.
 * Coordinates with the inline <head> pre-paint check (`data-intro="pending"`) so
 * subpages, returning refreshes, and reduced-motion users never see a flash.
 */
export function SignatureLoader() {
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [isExiting, setIsExiting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const exitTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startedExitRef = useRef(false);

  const finish = useCallback(() => {
    try {
      delete document.documentElement.dataset.intro;
    } catch {
      // Ignore cleanup errors
    }
    setIsDone(true);
  }, []);

  const triggerExit = useCallback((delayMs = 0) => {
    if (startedExitRef.current) return;
    startedExitRef.current = true;

    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    if (delayMs <= 0) {
      setIsExiting(true);
      return;
    }

    exitTimerRef.current = setTimeout(() => {
      setIsExiting(true);
    }, delayMs);
  }, []);

  // Determine on client post-hydration whether the pre-paint script flagged this session
  const introState = isClient
    ? document.documentElement.dataset.intro
    : undefined;
  const shouldShow =
    isClient &&
    !isDone &&
    (introState === "pending" || introState === "active");

  useEffect(() => {
    if (!shouldShow) return;

    try {
      sessionStorage.setItem(SESSION_KEY, "1");
      document.documentElement.dataset.intro = "active";
    } catch {
      // Ignore storage access restrictions
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        triggerExit(0);
      }
    };

    // Hard failsafe so the curtain can never trap the visitor if font loading stalls
    const failsafe = setTimeout(() => {
      triggerExit(0);
    }, 2400);

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(failsafe);
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [shouldShow, triggerExit]);

  // Pre-hydration shell: opaque cover when <head> flagged data-intro="pending",
  // otherwise hidden before first paint by globals.css.
  if (!isClient) {
    return (
      <div
        data-signature-loader-ssr
        aria-hidden="true"
        className="fixed inset-0 z-[100] bg-background pointer-events-none"
      />
    );
  }

  if (!shouldShow) {
    return null;
  }

  return (
    <motion.div
      data-signature-loader-ssr
      role="status"
      aria-label="Loading portfolio"
      onClick={() => triggerExit(0)}
      initial={{ y: 0 }}
      animate={isExiting ? { y: "-100%" } : { y: 0 }}
      transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (isExiting) {
          finish();
        }
      }}
      className="fixed inset-0 z-[100] bg-background text-foreground border-b border-border/50 flex flex-col items-center justify-center px-6 select-none overflow-hidden cursor-pointer touch-none"
    >
      {/* Counter-drifting center stage */}
      <motion.div
        animate={
          isExiting
            ? { opacity: 0, y: 24, scale: 0.98 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: 0.42, ease: easeExpoOut }}
        className="flex flex-col items-center justify-center text-center"
      >
        <div className="min-h-[5rem] sm:min-h-[6.5rem] flex items-center justify-center">
          <Signature
            text="Prabhath."
            fontSize={76}
            duration={0.95}
            delay={0.05}
            inView={false}
            interactive={false}
            hideFallback
            onComplete={() => triggerExit(160)}
            onError={() => triggerExit(0)}
            className="h-20 sm:h-24 md:h-28 w-auto text-foreground"
          />
        </div>

        {/* Hairline rule synchronized with signature stroke */}
        <div className="w-32 sm:w-44 h-[1px] bg-border/50 overflow-hidden mt-4">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.0, ease: easeExpoOut }}
            className="h-full w-full bg-foreground/65 origin-left"
          />
        </div>

        {/* Editorial index micro-label */}
        <motion.span
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12, ease: easeExpoOut }}
          className="mt-3 font-mono text-[10px] tracking-[0.22em] uppercase text-muted-foreground/60"
        >
       
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
