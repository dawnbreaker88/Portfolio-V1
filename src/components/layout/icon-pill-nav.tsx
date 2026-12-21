"use client";

import React, { useState, useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { AppDock, DEFAULT_ITEMS } from "@/components/provided/app-dock";

export function IconPillNav() {
  const [activeSection, setActiveSection] = useState<string>("home");
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const lastScrollY = useRef<number>(0);
  const accumulatedDown = useRef<number>(0);
  const accumulatedUp = useRef<number>(0);
  const shouldReduceMotion = useReducedMotion();
  const lenis = useLenis();
  const { scrollY } = useScroll();

  // Scroll direction and footer proximity detection with smooth hysteresis:
  // - When scrolling down into the footer, softly slide & fade out the side dock navbar.
  // - When scrolling up, slide smoothly back into view without unmounting the dock.
  useMotionValueEvent(scrollY, "change", (latest) => {
    const diff = latest - lastScrollY.current;
    lastScrollY.current = latest;

    const footer = document.getElementById("footer");
    if (!footer) return;

    const rect = footer.getBoundingClientRect();
    // Footer enters into the lower 80% of the viewport
    const isAtFooter = rect.top <= window.innerHeight * 0.8;

    if (isAtFooter) {
      if (diff > 0) {
        accumulatedUp.current = 0;
        accumulatedDown.current += diff;
        if (accumulatedDown.current > 24) {
          setIsVisible(false);
        }
      } else if (diff < 0) {
        accumulatedDown.current = 0;
        accumulatedUp.current += Math.abs(diff);
        if (accumulatedUp.current > 18) {
          setIsVisible(true);
        }
      }
    } else {
      accumulatedDown.current = 0;
      accumulatedUp.current = 0;
      setIsVisible(true);
    }
  });

  // Initial check on mount in case the page is loaded/refreshed already at the footer
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const footer = document.getElementById("footer");
      if (footer) {
        const rect = footer.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.8) {
          setIsVisible(false);
        }
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Active section tracking with IntersectionObserver
  useEffect(() => {
    const sectionIds = DEFAULT_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        root: null,
        rootMargin: "-20% 0px -40% 0px",
        threshold: 0.15,
      }
    );

    elements.forEach((el) => observer.observe(el));

    // Scroll listener for top of page -> home
    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveSection("home");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollTo = (id: string) => {
    if (lenis) {
      lenis.scrollTo(`#${id}`, { offset: -70, duration: 1.2 });
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    /* Desktop AppDock on Right Edge (Hidden on mobile/tablet, moved to TopBar collapse list) */
    <div className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:block select-none pointer-events-none">
      <motion.div
        initial={false}
        animate={
          shouldReduceMotion
            ? { opacity: isVisible ? 1 : 0 }
            : {
                opacity: isVisible ? 1 : 0,
                x: isVisible ? 0 : 18,
              }
        }
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden={!isVisible}
        className={isVisible ? "pointer-events-auto" : "pointer-events-none"}
      >
        <AppDock
          orientation="vertical"
          items={DEFAULT_ITEMS}
          activeId={activeSection}
          onSelect={scrollTo}
        />
      </motion.div>
    </div>
  );
}
