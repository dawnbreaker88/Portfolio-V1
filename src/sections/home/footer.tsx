"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useLenis } from "lenis/react";
import { site } from "@/data/site";
import { PixelCanvas } from "@/components/ui/pixel-canvas";
import { Signature } from "@/components/ui/signature";
import { Icon } from "@/components/shared/icon";
const contactLinks = [
  {
    name: "Email",
    href: "mailto:vankaprabhath@gmail.com",
    external: false,
  },
  {
    name: "GitHub",
    href: "https://github.com/dawnbreaker88",
    external: true,
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com/in/vankaprabhath",
    external: true,
  },
  {
    name: "Instagram",
    href: "https://instagram.com/pra.bha.th",
    external: true,
  },
];

export type FooterProps = {
  fullScreen?: boolean;
};

export function Footer({ fullScreen = false }: FooterProps) {
  // Minimal footer for subpages (/projects, /blog, /favorites)
  if (!fullScreen) {
    return (
      <footer className="w-full text-center py-10 border-t border-border/40 text-muted-foreground/60 font-mono text-xs">
        <p>© 2026 {site.name}</p>
      </footer>
    );
  }

  return <FullScreenFooter />;
}

function FullScreenFooter() {
  const shouldReduceMotion = useReducedMotion();
  const lenis = useLenis();
  const footerRef = useRef<HTMLElement | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);

  // Scroll-coupled magnetic reach for desktop Creation of Adam scene
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 22,
    mass: 1,
  });
  const adamReachX = useTransform(smoothProgress, [0, 1], [-42, 0]);
  const godReachX = useTransform(smoothProgress, [0, 1], [42, 0]);
  const handsOpacity = useTransform(smoothProgress, [0, 0.4], [0.15, 1]);
  const handsScale = useTransform(smoothProgress, [0, 1], [0.975, 1]);

  const handleBackToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleEmailClick = async () => {
    try {
      await navigator.clipboard.writeText("vankaprabhath@gmail.com");
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // standard mailto fallback is handled by the <a> href
    }
  };

  // Full-screen footer for home page with Creation of Adam graphite sketch
  return (
    <footer
      ref={footerRef}
      id="footer"
      className="relative w-full h-screen min-h-[100dvh] overflow-hidden flex flex-col justify-between bg-background border-t border-border/30 select-none"
    >
      {/* Desktop & Tablet (md+): Creation of Adam graphite sketch with buttery scroll reach + floating arc */}
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : {
                opacity: handsOpacity,
                scale: handsScale,
              }
        }
        className="hidden md:flex absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden items-center justify-center will-change-[transform,opacity]"
      >
        {/* Subtle luminous aura nestled between the nearly-touching fingertips */}
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  opacity: [0.22, 0.5, 0.28, 0.45, 0.22],
                  scale: [0.94, 1.06, 0.98, 1.03, 0.94],
                }
          }
          transition={{
            duration: 9.6,
            times: [0, 0.28, 0.54, 0.8, 1],
            ease: "easeInOut",
            repeat: Infinity,
          }}
          className="absolute left-[49.5%] top-[47%] -translate-x-1/2 -translate-y-1/2 w-56 h-36 rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.045)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.075)_0%,transparent_70%)] pointer-events-none will-change-[transform,opacity]"
        />

        {/* Adam's Hand (Left) — outer scroll reach + inner shoulder-pivoted organic float */}
        <motion.div
          style={shouldReduceMotion ? undefined : { x: adamReachX }}
          className="absolute inset-0 w-full h-full will-change-transform"
        >
          <motion.div
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    x: [0, 6, 9, 3, 0],
                    y: [0, -3.5, 1, 3.5, 0],
                    rotate: [0, 0.32, 0.12, -0.22, 0],
                  }
            }
            transition={{
              duration: 9.2,
              times: [0, 0.25, 0.52, 0.78, 1],
              ease: "easeInOut",
              repeat: Infinity,
            }}
            style={{ transformOrigin: "0% 52%" }}
            className="absolute inset-0 w-full h-full will-change-transform"
          >
            {/* Light Mode: Adam */}
            <Image
              src="/footer/adam-hand-light.webp"
              alt="Adam's hand graphite sketch"
              fill
              priority={false}
              sizes="100vw"
              className="object-contain lg:object-cover w-full h-full object-center opacity-90 dark:hidden pointer-events-none"
            />

            {/* Dark Mode: Adam */}
            <Image
              src="/footer/adam-hand-dark.webp"
              alt="Adam's hand graphite sketch"
              fill
              priority={false}
              sizes="100vw"
              className="object-contain lg:object-cover w-full h-full object-center opacity-85 hidden dark:block pointer-events-none"
            />
          </motion.div>
        </motion.div>

        {/* God's Hand (Right) — out-of-phase reach with wrist/shoulder pivot */}
        <motion.div
          style={shouldReduceMotion ? undefined : { x: godReachX }}
          className="absolute inset-0 w-full h-full will-change-transform"
        >
          <motion.div
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    x: [0, -7, -4, -9, 0],
                    y: [0, 3, -1.5, -3.5, 0],
                    rotate: [0, -0.28, 0.18, 0.08, 0],
                  }
            }
            transition={{
              duration: 10.6,
              times: [0, 0.27, 0.55, 0.81, 1],
              delay: 0.4,
              ease: "easeInOut",
              repeat: Infinity,
            }}
            style={{ transformOrigin: "100% 48%" }}
            className="absolute inset-0 w-full h-full will-change-transform"
          >
            {/* Light Mode: God */}
            <Image
              src="/footer/god-hand-light.webp"
              alt="God's hand graphite sketch"
              fill
              priority={false}
              sizes="100vw"
              className="object-contain lg:object-cover w-full h-full object-center opacity-90 dark:hidden pointer-events-none"
            />

            {/* Dark Mode: God */}
            <Image
              src="/footer/god-hand-dark.webp"
              alt="God's hand graphite sketch"
              fill
              priority={false}
              sizes="100vw"
              className="object-contain lg:object-cover w-full h-full object-center opacity-85 hidden dark:block pointer-events-none"
            />
          </motion.div>
        </motion.div>

        {/* Subtle gradient vignette at bottom to guarantee pristine text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent pointer-events-none" />
      </motion.div>

      {/* Mobile (< md): Portrait Thorfinn manga-ink cutout over atmospheric sky */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.15 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="md:hidden absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden will-change-[transform,opacity]"
      >
        {/* Soft atmospheric backlight behind silhouette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_75%_42%_at_58%_54%,rgba(0,0,0,0.035),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_42%_at_58%_54%,rgba(255,255,255,0.055),transparent_70%)]"
        />

        {/* Quiet breathing stillness — rock dissolves cleanly above bottom signature */}
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  y: [0, -4, -1, -2.5, 0],
                  rotate: [0, -0.15, 0.1, -0.08, 0],
                }
          }
          transition={{
            duration: 9.8,
            times: [0, 0.28, 0.56, 0.82, 1],
            ease: "easeInOut",
            repeat: Infinity,
          }}
          style={{ transformOrigin: "75% 85%" }}
          className="absolute inset-x-0 bottom-[190px] sm:bottom-[215px] flex justify-end will-change-transform"
        >
          <div className="relative w-full max-w-[460px] aspect-[736/518]">
            {/* Light Mode: Ink on paper */}
            <Image
              src="/footer/thorfinn-light.webp"
              alt="Thorfinn sitting on a rock in quiet contemplation"
              fill
              priority={false}
              sizes="100vw"
              className="object-contain object-bottom opacity-90 dark:hidden pointer-events-none"
            />

            {/* Dark Mode: Monochrome highlights over night void */}
            <Image
              src="/footer/thorfinn-dark.webp"
              alt="Thorfinn sitting on a rock in quiet contemplation"
              fill
              priority={false}
              sizes="100vw"
              className="object-contain object-bottom opacity-95 hidden dark:block pointer-events-none"
            />
          </div>
        </motion.div>

        {/* Subtle gradient vignette at bottom for pristine text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/35 to-transparent pointer-events-none" />
      </motion.div>

      {/* Interactive Pixel Canvas — constrained strictly over footer */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-[1] overflow-hidden">
        <PixelCanvas
          colors={["#525252", "#737373", "#a3a3a3", "#d4d4d4"]}
          gap={6}
          speed={0.025}
          className="w-full h-full opacity-60 dark:opacity-75"
        />
      </div>

      {/* Top spacer to preserve breathing room for the hands */}
      <div className="w-full flex-1 pointer-events-none" />

      {/* Text on it in the same position: bottom-left Prabhath/tagline, bottom-right contact links */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
        className="w-full max-w-6xl mx-auto px-6 sm:px-10 lg:px-16 pb-8 sm:pb-12 pt-6 shrink-0 relative z-10 pointer-events-auto will-change-[transform,opacity]"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 sm:gap-8 pb-5 sm:pb-6 border-b border-border/40">
          {/* Bottom Left: Signature Name & Tagline */}
          <div className="space-y-1 sm:space-y-2">
            <h2 className="sr-only">Prabhath.</h2>
            <Signature
              text="Prabhath."
              fontSize={72}
              duration={1.5}
              inView={true}
              className="h-20 sm:h-24 md:h-28 lg:h-32 w-auto -ml-2 text-foreground"
            />
            <p className="font-mono text-xs sm:text-sm text-muted-foreground max-w-md leading-relaxed">
              {site.tagline}
            </p>
          </div>

          {/* Bottom Right: Contact Links */}
          <div className="group/spotlight flex flex-wrap sm:grid sm:grid-cols-2 gap-x-8 gap-y-3.5 shrink-0">
            {contactLinks.map((link) => {
              const isEmail = link.name === "Email";
              return (
                <a
                  key={link.name}
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  onClick={isEmail ? handleEmailClick : undefined}
                  data-cuelume-tap
                  className="group inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm text-foreground/80 hover:text-foreground transition-[color,opacity] duration-200 [@media(hover:hover)]:group-hover/spotlight:opacity-40 [@media(hover:hover)]:hover:!opacity-100 cursor-pointer select-none"
                  title={isEmail ? "Click to open email or copy address to clipboard" : undefined}
                >
                  <span>{isEmail && emailCopied ? "Copied!" : link.name}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-muted-foreground/60 group-hover:text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                  >
                    {isEmail && emailCopied ? "✓" : "↗"}
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Minimal Copyright & Back to Top Glide Button */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-muted-foreground/60 font-mono text-xs">
          <p>© 2026 {site.name}</p>
          <div className="flex items-center gap-5">
            <p className="text-[11px] text-muted-foreground/40 hidden sm:block">
              Collecting ideas, occasionally executing them.
            </p>
            <button
              type="button"
              onClick={handleBackToTop}
              className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer group/top"
              aria-label="Scroll back to top of page"
            >
              <span>Back to top</span>
              <Icon
                name="lucide:arrow-up"
                size={13}
                className="transition-transform duration-200 group-hover/top:-translate-y-0.5"
              />
            </button>
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
