"use client";

import React, { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { useLenis } from "lenis/react";
import { isBlogVisible } from "@/data/posts";
import { isFavoritesVisible } from "@/data/favorites";
import { CardNav, type CardNavItem } from "./card-nav";
import { NavbarMoonAscii } from "./navbar-moon-ascii";
import { ThemeToggle } from "./theme-toggle";
import { SoundToggle } from "./sound-toggle";
import { CommandPalette } from "./command-palette";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function TopBar() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const shouldReduceMotion = useReducedMotion();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(pathname !== "/");
  const [isVisible, setIsVisible] = useState(true);
  const [profileBottom, setProfileBottom] = useState(520);

  const lastScrollY = useRef(0);
  const accumulatedDown = useRef(0);
  const accumulatedUp = useRef(0);
  const { scrollY } = useScroll();
  const lenis = useLenis();

  // Reset visibility, compact state, and close menu on route navigation
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsVisible(true);
    setIsCompact(
      pathname !== "/" || (typeof window !== "undefined" && window.scrollY > 65)
    );
    setMenuOpen(false);
  }

  // Sync compact state on initial client hydration (e.g. page reload while scrolled)
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (pathname !== "/" || window.scrollY > 65) {
        setIsCompact(true);
      } else if (window.scrollY < 25) {
        setIsCompact(false);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  // Measure the exact position where the hero heading scrolls off screen
  useEffect(() => {
    const updateProfileBottom = () => {
      const heading = document.getElementById("profile-heading");
      if (heading) {
        const rect = heading.getBoundingClientRect();
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        setProfileBottom(rect.bottom + scrollTop + 24);
      }
    };

    updateProfileBottom();
    window.addEventListener("resize", updateProfileBottom, { passive: true });
    const timer = setTimeout(updateProfileBottom, 600);

    return () => {
      window.removeEventListener("resize", updateProfileBottom);
      clearTimeout(timer);
    };
  }, [resolvedTheme]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastScrollY.current;
    const diff = latest - previous;
    lastScrollY.current = latest;

    // Smooth expanded <-> compact pill transition with hysteresis
    if (pathname === "/") {
      if (latest > 65) {
        setIsCompact(true);
      } else if (latest < 25) {
        setIsCompact(false);
      }
    } else {
      setIsCompact(true);
    }

    // 1. Stay visible in the top / hero area
    if (latest <= 80 || (pathname === "/" && latest < profileBottom)) {
      setIsVisible(true);
      accumulatedDown.current = 0;
      accumulatedUp.current = 0;
      return;
    }

    // 2. Stay visible while command palette or CardNav drawer is open
    if (paletteOpen || menuOpen) {
      setIsVisible(true);
      accumulatedDown.current = 0;
      accumulatedUp.current = 0;
      return;
    }

    // 3. Smooth downward hide threshold (75px)
    if (diff > 0) {
      accumulatedUp.current = 0;
      accumulatedDown.current += diff;

      if (accumulatedDown.current > 75) {
        setIsVisible(false);
        if (menuOpen) setMenuOpen(false);
      }
    }
    // 4. Smooth upward reveal threshold (35px)
    else if (diff < 0) {
      accumulatedDown.current = 0;
      accumulatedUp.current += Math.abs(diff);

      if (accumulatedUp.current > 35) {
        setIsVisible(true);
      }
    }
  });

  const scrollToSection = (id: string) => {
    if (lenis) {
      lenis.scrollTo(`#${id}`, { offset: -80, duration: 1.2 });
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const navCards: CardNavItem[] = [
    {
      label: "Explore",
      description: "Pages across the portfolio.",
      links: [
        { label: "Home", href: "/" },
        { label: "Projects", href: "/projects" },
        ...(isBlogVisible ? [{ label: "Blog", href: "/blog" }] : []),
        ...(isFavoritesVisible
          ? [{ label: "Favorites", href: "/favorites" }]
          : []),
        {
          label: "Search",
          ariaLabel: "Open site search",
          onClick: () => setPaletteOpen(true),
        },
      ],
    },
    {
      label: "Sections",
      description: "Jump straight to what matters.",
      links: [
        { label: "About", href: "/#about" },
        { label: "Experience", href: "/#experience" },
        { label: "Tech stack", href: "/#tech-stack" },
        { label: "Highlights", href: "/#highlights" },
      ],
    },
    {
      label: "Connect",
      description: "Say hello or view my work.",
      links: [
        { label: "Contact", href: "/contact" },
        {
          label: "GitHub",
          href: "https://github.com/dawnbreaker88",
          external: true,
        },
        {
          label: "LinkedIn",
          href: "https://linkedin.com/in/vankaprabhath",
          external: true,
        },
        {
          label: "Resume",
          href: "/resume/Prabhath_Resume%20(3).pdf",
          external: true,
        },
      ],
    },
  ];

  const cardNavTheme =
    mounted && resolvedTheme === "light" ? "light" : "dark";

  return (
    <>
      <motion.header
        initial={false}
        animate={{
          y: isVisible ? 0 : -84,
        }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : {
                duration: 0.38,
                ease: [0.16, 1, 0.3, 1],
              }
        }
        className="fixed top-0 inset-x-0 z-50 flex flex-col items-center pointer-events-none pt-3 sm:pt-4 px-3 sm:px-6"
      >
        <div
          aria-hidden={!isVisible}
          className={cn(
            "w-full",
            isVisible ? "pointer-events-auto" : "pointer-events-none"
          )}
        >
          <CardNav
            items={navCards}
            align="split"
            logo={
              <span className="font-display text-xl sm:text-2xl font-normal tracking-tight">
                Prabs
              </span>
            }
            logoAlt="Prabs"
            logoHref="/"
            centerContent={<NavbarMoonAscii active={isCompact} />}
            rightUtilities={
              <div className="inline-flex items-center gap-0.5">
                <SoundToggle />
                <ThemeToggle />
              </div>
            }
            theme={cardNavTheme}
            surface={isCompact || menuOpen ? "glass" : "clear"}
            openOn="click"
            cardEffect="rise"
            intro={false}
            maxWidth={isCompact ? 720 : 1280}
            barHeight={54}
            cardHeight={164}
            open={menuOpen}
            onOpenChange={setMenuOpen}
            linkComponent={Link}
            onLinkClick={(link, _item, event) => {
              if (pathname === "/" && link.href?.startsWith("/#")) {
                event.preventDefault();
                scrollToSection(link.href.slice(2));
              }
            }}
          />
        </div>
      </motion.header>

      {/* Interactive Command Palette (still accessible via Cmd/Ctrl+K or Search in menu) */}
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}
